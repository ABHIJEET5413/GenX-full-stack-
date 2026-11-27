import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import argon2 from 'argon2';
import {
  authAnonymousSchema,
  authCompleteAccountSchema,
  authGoogleOnboardingSchema,
  authGoogleSchema,
  authLoginV2Schema,
  authResendOtpSchema,
  authSignupSchema,
  authVerifyEmailOtpSchema,
} from '@genx/shared-types';
import { createHash, timingSafeEqual } from 'node:crypto';
import type { VerificationEmailDelivery } from './email-delivery.js';
import { GoogleAuthError, type GoogleIdTokenVerifier } from './google-id-token.js';
import { generateOtpCode, hashOtpCode, OTP_TTL_MS } from './otp.js';
import type { RateLimiter } from './rate-limit.js';
import {
  AccountNotAnonymousError,
  AnonymousExpiredError,
  DobRequiredError,
  DuplicateAccountError,
  InvalidOtpError,
  OtpExpiredError,
  OtpMaxAttemptsError,
  OtpResendCooldownError,
  type AuthRepository,
  type AuthUserDto,
} from './repository.js';
import type { SessionPair, SessionService } from './session-service.js';
import {
  clearRefreshCookie,
  clearSessionCookie,
  readRefreshCookie,
  readSessionCookie,
  serializeRefreshCookie,
  serializeSessionCookie,
  type CookieSameSite,
  type TokenService,
} from './tokens.js';
import type { TotpService } from './totp.js';
import type { TurnstileVerifier } from './turnstile.js';

export type V2AuthDeps = {
  repository: AuthRepository;
  sessions?: SessionService;
  tokens?: TokenService;
  totp?: TotpService;
  email?: VerificationEmailDelivery;
  turnstile?: TurnstileVerifier;
  googleVerifier?: GoogleIdTokenVerifier;
  rateLimiter: RateLimiter;
  secureCookies: boolean;
  sameSite: CookieSameSite;
  cronSecret?: string;
};

const ANONYMOUS_LIFETIME_MS = 24 * 60 * 60 * 1_000;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const errBody = (code: string, message: string, requestId: string) => ({ code, message, requestId });

const clientIpFrom = (request: FastifyRequest): string => {
  const forwarded = request.headers['x-forwarded-for'];
  const first = typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : undefined;
  return first || request.ip || 'unknown';
};

const hashPasswordArgon2 = async (password: string): Promise<string> =>
  argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });

const sessionAuthCookies = (pair: SessionPair, secure: boolean, sameSite: CookieSameSite): string[] => {
  if (pair.accountType === 'ANONYMOUS') {
    const remainingSec = pair.expiresAt ? Math.max(0, Math.floor((pair.expiresAt.getTime() - Date.now()) / 1000)) : 86_400;
    return [serializeSessionCookie(pair.accessToken, secure, remainingSec, sameSite), clearRefreshCookie(secure, sameSite)];
  }
  return [
    serializeSessionCookie(pair.accessToken, secure, 15 * 60, sameSite),
    serializeRefreshCookie(pair.refreshToken.value, secure, sameSite),
  ];
};

const clearedCookies = (secure: boolean, sameSite: CookieSameSite): string[] => [
  clearSessionCookie(secure, sameSite),
  clearRefreshCookie(secure, sameSite),
];

const resolveCaller = async (
  request: FastifyRequest,
  tokens: TokenService | undefined
): Promise<{ userId: string; sessionId?: string } | { expired: true } | null> => {
  const headerUser = request.headers['x-genx-user-id'];
  if (typeof headerUser === 'string' && UUID_PATTERN.test(headerUser)) {
    return { userId: headerUser };
  }
  const authHeader = request.headers.authorization;
  const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
  const token = bearer || readSessionCookie(request.headers.cookie);
  if (!token || !tokens) return null;
  try {
    const claims = await tokens.verifySessionAccessToken(token);
    return { userId: claims.subject, sessionId: claims.sessionId };
  } catch (error: unknown) {
    if (error instanceof Error && (error.message.includes('expired') || error.name === 'JWTExpired')) {
      return { expired: true };
    }
    return null;
  }
};

const toSessionAuthUser = (user: AuthUserDto) => ({
  id: user.id,
  email: user.email ?? '',
  username: user.username,
  isTeen: user.isTeen,
  accountType: user.accountType,
  expiresAt: user.expiresAt,
});

const safeConstantCompare = (expected: string, actual: string): boolean => {
  const a = createHash('sha256').update(expected).digest();
  const b = createHash('sha256').update(actual).digest();
  return timingSafeEqual(a, b);
};

export const registerV2AuthRoutes = (app: FastifyInstance, deps: V2AuthDeps): void => {
  const {
    repository,
    sessions,
    tokens,
    totp,
    email,
    turnstile,
    googleVerifier,
    rateLimiter,
    secureCookies,
    sameSite,
    cronSecret,
  } = deps;

  const setSessionHeaders = (reply: FastifyReply, pair: SessionPair) => {
    reply.header('set-cookie', sessionAuthCookies(pair, secureCookies, sameSite));
  };

  const setClearHeaders = (reply: FastifyReply) => {
    reply.header('set-cookie', clearedCookies(secureCookies, sameSite));
  };

  const handleSignup = async (request: FastifyRequest, reply: FastifyReply) => {
    const ip = clientIpFrom(request);
    const limit = await rateLimiter.consume(`signup:ip:${ip}`, 10, 15 * 60_000);
    if (!limit.allowed) {
      return reply.code(429).header('retry-after', String(limit.retryAfterSeconds))
        .send(errBody('RATE_LIMITED', 'Too many signup attempts. Try again later.', request.id));
    }

    const input = authSignupSchema.parse(request.body);
    if (turnstile) {
      const captcha = await turnstile.verify(input.turnstileToken, ip);
      if (!captcha.ok) {
        return reply.code(captcha.code === 'CAPTCHA_REQUIRED' ? 400 : 403)
          .send(errBody(captcha.code ?? 'CAPTCHA_FAILED', 'CAPTCHA verification failed', request.id));
      }
    }

    if (!repository.signupNormal) {
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Signup is temporarily unavailable', request.id));
    }

    const code = generateOtpCode();
    const [passwordHash, otpCodeHash] = await Promise.all([
      hashPasswordArgon2(input.password),
      hashOtpCode(code),
    ]);

    try {
      const user = await repository.signupNormal({
        name: input.name,
        username: input.username,
        dob: input.dob,
        email: input.email,
        passwordHash,
        otpCodeHash,
        otpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
      });

      if (email?.sendOtp && user.email) {
        try {
          await email.sendOtp({ to: user.email, code, expiresMinutes: 10 });
        } catch (emailErr: unknown) {
          request.log.warn({ err: emailErr, userId: user.id }, 'OTP email delivery failed');
        }
      }

      return reply.code(201).send({ user, requiresEmailVerification: true });
    } catch (error: unknown) {
      if (error instanceof DuplicateAccountError) {
        return reply.code(409).send(errBody('ACCOUNT_EXISTS', error.message, request.id));
      }
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Signup is temporarily unavailable', request.id));
    }
  };

  const handleVerifyOtp = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!repository.verifyEmailOtp || !sessions) {
      return reply.code(503).send(errBody('AUTH_VERIFICATION_UNAVAILABLE', 'Verification is unavailable', request.id));
    }
    const input = authVerifyEmailOtpSchema.parse(request.body);
    try {
      const user = await repository.verifyEmailOtp({
        ...(input.email ? { email: input.email } : {}),
        ...(input.userId ? { userId: input.userId } : {}),
        code: input.code,
      });
      const pair = await sessions.issueForUser(toSessionAuthUser(user));
      setSessionHeaders(reply, pair);
      return reply.code(200).send({ accessToken: pair.accessToken, user });
    } catch (error: unknown) {
      if (error instanceof OtpMaxAttemptsError) {
        return reply.code(429).send(errBody('OTP_MAX_ATTEMPTS', error.message, request.id));
      }
      if (error instanceof OtpExpiredError) {
        return reply.code(400).send(errBody('OTP_EXPIRED', error.message, request.id));
      }
      if (error instanceof InvalidOtpError) {
        return reply.code(400).send(errBody('OTP_INVALID', error.message, request.id));
      }
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Verification failed', request.id));
    }
  };

  const handleResendOtp = async (request: FastifyRequest, reply: FastifyReply) => {
    const ip = clientIpFrom(request);
    const limit = await rateLimiter.consume(`resend-otp:ip:${ip}`, 10, 15 * 60_000);
    if (!limit.allowed) {
      return reply.code(429).header('retry-after', String(limit.retryAfterSeconds))
        .send(errBody('RATE_LIMITED', 'Too many OTP requests. Try again later.', request.id));
    }
    if (!repository.resendEmailOtp) {
      return reply.code(503).send(errBody('AUTH_VERIFICATION_UNAVAILABLE', 'OTP resend is unavailable', request.id));
    }
    const input = authResendOtpSchema.parse(request.body ?? {});
    const caller = await resolveCaller(request, tokens);
    if (caller && 'expired' in caller) {
      setClearHeaders(reply);
      return reply.code(401).send(errBody('ANONYMOUS_SESSION_EXPIRED', 'Guest session expired', request.id));
    }

    const code = generateOtpCode();
    const isAnonUpgrade = Boolean(caller?.userId && input.email);
    const otpCodeHash = await hashOtpCode(code, isAnonUpgrade ? input.email : undefined);

    try {
      const target = await repository.resendEmailOtp({
        ...(input.email ? { email: input.email } : {}),
        ...(isAnonUpgrade && caller ? { userId: caller.userId } : {}),
        otpCodeHash,
        otpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
      });
      if (target && email?.sendOtp) {
        await email.sendOtp({ to: target.email, code, expiresMinutes: 10 }).catch((err: unknown) => {
          request.log.warn({ err }, 'OTP resend delivery failed');
        });
      }
      return reply.code(200).send({ ok: true, message: 'If eligible, a verification code has been sent.' });
    } catch (error: unknown) {
      if (error instanceof OtpResendCooldownError) {
        return reply.code(429).header('retry-after', String(error.retryAfterSeconds))
          .send(errBody('OTP_RESEND_COOLDOWN', error.message, request.id));
      }
      if (error instanceof AnonymousExpiredError) {
        setClearHeaders(reply);
        return reply.code(401).send(errBody('ANONYMOUS_SESSION_EXPIRED', error.message, request.id));
      }
      if (error instanceof DuplicateAccountError) {
        return reply.code(409).send(errBody('ACCOUNT_EXISTS', error.message, request.id));
      }
      if (error instanceof AccountNotAnonymousError) {
        return reply.code(400).send(errBody('ACCOUNT_ALREADY_NORMAL', error.message, request.id));
      }
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Could not resend verification code', request.id));
    }
  };

  const handleAnonymous = async (request: FastifyRequest, reply: FastifyReply) => {
    const ip = clientIpFrom(request);
    const limit = await rateLimiter.consume(`anon:ip:${ip}`, 10, 15 * 60_000);
    if (!limit.allowed) {
      return reply.code(429).header('retry-after', String(limit.retryAfterSeconds))
        .send(errBody('RATE_LIMITED', 'Too many guest sessions created. Try again later.', request.id));
    }
    const input = authAnonymousSchema.parse(request.body);
    if (turnstile) {
      const captcha = await turnstile.verify(input.turnstileToken, ip);
      if (!captcha.ok) {
        return reply.code(captcha.code === 'CAPTCHA_REQUIRED' ? 400 : 403)
          .send(errBody(captcha.code ?? 'CAPTCHA_FAILED', 'CAPTCHA verification failed', request.id));
      }
    }
    if (!repository.createAnonymousUser || !sessions) {
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Guest signup is unavailable', request.id));
    }
    const expiresAt = new Date(Date.now() + ANONYMOUS_LIFETIME_MS);
    try {
      const user = await repository.createAnonymousUser({ username: input.username, expiresAt });
      const pair = await sessions.issueForUser(toSessionAuthUser(user));
      setSessionHeaders(reply, pair);
      return reply.code(201).send({ accessToken: pair.accessToken, user });
    } catch (error: unknown) {
      if (error instanceof DuplicateAccountError) {
        return reply.code(409).send(errBody('ACCOUNT_EXISTS', error.message, request.id));
      }
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Guest signup failed', request.id));
    }
  };

  const handleLoginV2 = async (request: FastifyRequest, reply: FastifyReply) => {
    const ip = clientIpFrom(request);
    const input = authLoginV2Schema.parse(request.body);
    const normalizedIdentifier = input.identifier.trim().toLowerCase();

    const [ipLimit, idLimit] = await Promise.all([
      rateLimiter.consume(`login:ip:${ip}`, 20, 15 * 60_000),
      rateLimiter.consume(`login:id:${normalizedIdentifier}`, 10, 15 * 60_000),
    ]);
    if (!ipLimit.allowed || !idLimit.allowed) {
      const retry = Math.max(ipLimit.retryAfterSeconds, idLimit.retryAfterSeconds);
      return reply.code(429).header('retry-after', String(retry))
        .send(errBody('RATE_LIMITED', 'Too many login attempts. Try again later.', request.id));
    }
    if (!repository.authenticateIdentifier || !sessions) {
      return reply.code(503).send(errBody('AUTH_SESSIONS_UNAVAILABLE', 'Sign-in is temporarily unavailable', request.id));
    }

    const auth = await repository.authenticateIdentifier(input.identifier, input.password);
    if (auth.status === 'INVALID') {
      return reply.code(401).send(errBody('INVALID_CREDENTIALS', 'Invalid credentials', request.id));
    }
    if (auth.status === 'EMAIL_NOT_VERIFIED') {
      return reply.code(403).send({
        code: 'EMAIL_NOT_VERIFIED',
        message: 'Verify your email with the 6-digit code before signing in.',
        email: auth.email,
        requestId: request.id,
      });
    }

    const credential = await repository.getTotpSecret(auth.user.id);
    if (credential?.verified && (!input.totpCode || totp?.verify(credential.encryptedSecret, input.totpCode) !== true)) {
      return reply.code(401).send(errBody('SECOND_FACTOR_REQUIRED', 'A valid authenticator code is required', request.id));
    }

    const pair = await sessions.issueForUser(toSessionAuthUser(auth.user));
    await repository.recordLoginAlert?.({
      userId: pair.userId,
      sessionId: pair.sessionId,
      method: 'PASSWORD',
      ...(typeof request.headers['user-agent'] === 'string' ? { userAgent: request.headers['user-agent'].slice(0, 256) } : {}),
    });
    setSessionHeaders(reply, pair);
    return reply.code(200).send({ accessToken: pair.accessToken, user: auth.user });
  };

  const handleGoogle = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!googleVerifier || !repository.verifyAndUpgradeGoogle || !sessions) {
      return reply.code(503).send(errBody('GOOGLE_AUTH_UNAVAILABLE', 'Google sign-in is unavailable', request.id));
    }
    const input = authGoogleSchema.parse(request.body);
    let identity;
    try {
      identity = await googleVerifier.verifyIdToken(input.idToken);
    } catch (error: unknown) {
      if (error instanceof GoogleAuthError) {
        const status = error.code === 'GOOGLE_NOT_CONFIGURED' ? 503 : 401;
        return reply.code(status).send(errBody(error.code, error.message, request.id));
      }
      return reply.code(401).send(errBody('GOOGLE_TOKEN_INVALID', 'Invalid Google token', request.id));
    }

    const caller = await resolveCaller(request, tokens);
    if (caller && 'expired' in caller) {
      setClearHeaders(reply);
      return reply.code(401).send(errBody('ANONYMOUS_SESSION_EXPIRED', 'Guest session has expired', request.id));
    }

    try {
      const result = await repository.verifyAndUpgradeGoogle({
        googleId: identity.googleId,
        email: identity.email,
        emailVerified: identity.emailVerified,
        ...(input.name ? { name: input.name } : identity.name ? { name: identity.name } : {}),
        ...(caller ? { currentUserId: caller.userId } : {}),
        ...(input.dob ? { dob: input.dob } : {}),
      });
      const pair = await sessions.issueForUser(toSessionAuthUser(result.user));
      await repository.recordLoginAlert?.({
        userId: pair.userId,
        sessionId: pair.sessionId,
        method: 'OAUTH',
        ...(typeof request.headers['user-agent'] === 'string' ? { userAgent: request.headers['user-agent'].slice(0, 256) } : {}),
      });
      setSessionHeaders(reply, pair);
      return reply.code(200).send({
        accessToken: pair.accessToken,
        user: result.user,
        upgraded: result.upgraded,
        needsOnboarding: result.needsOnboarding,
      });
    } catch (error: unknown) {
      if (error instanceof DobRequiredError) {
        return reply.code(400).send({
          code: 'DOB_REQUIRED',
          message: error.message,
          suggestedName: error.suggestedName ?? identity.name ?? null,
          email: identity.email,
          requestId: request.id,
        });
      }
      if (error instanceof AnonymousExpiredError) {
        setClearHeaders(reply);
        return reply.code(401).send(errBody('ANONYMOUS_SESSION_EXPIRED', error.message, request.id));
      }
      if (error instanceof DuplicateAccountError) {
        return reply.code(409).send(errBody('ACCOUNT_EXISTS', error.message, request.id));
      }
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Google sign-in failed', request.id));
    }
  };

  const handleGoogleOnboarding = async (request: FastifyRequest, reply: FastifyReply) => {
    const caller = await resolveCaller(request, tokens);
    if (!caller || 'expired' in caller) {
      setClearHeaders(reply);
      return reply.code(401).send(errBody('UNAUTHENTICATED', 'Authentication is required', request.id));
    }
    if (!repository.completeGoogleOnboarding || !sessions) {
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Onboarding is unavailable', request.id));
    }
    const input = authGoogleOnboardingSchema.parse(request.body);
    try {
      const user = await repository.completeGoogleOnboarding({
        userId: caller.userId,
        username: input.username,
        dob: input.dob,
        ...(input.name ? { name: input.name } : {}),
      });
      const pair = await sessions.issueForUser(toSessionAuthUser(user));
      setSessionHeaders(reply, pair);
      return reply.code(200).send({ accessToken: pair.accessToken, user });
    } catch (error: unknown) {
      if (error instanceof DuplicateAccountError) {
        return reply.code(409).send(errBody('ACCOUNT_EXISTS', error.message, request.id));
      }
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Onboarding update failed', request.id));
    }
  };

  const handleCompleteAccount = async (request: FastifyRequest, reply: FastifyReply) => {
    const caller = await resolveCaller(request, tokens);
    if (!caller || 'expired' in caller) {
      setClearHeaders(reply);
      return reply.code(401).send(errBody('UNAUTHENTICATED', 'Authentication is required', request.id));
    }
    if (!repository.issueCompleteAccountOtp || !repository.completeAnonymousAccount || !sessions) {
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Account upgrade is unavailable', request.id));
    }
    const input = authCompleteAccountSchema.parse(request.body);

    if (!input.otpCode) {
      const code = generateOtpCode();
      const otpCodeHash = await hashOtpCode(code, input.email);
      try {
        await repository.issueCompleteAccountOtp({
          userId: caller.userId,
          email: input.email,
          otpCodeHash,
          otpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
        });
        if (email?.sendOtp) {
          await email.sendOtp({ to: input.email, code, expiresMinutes: 10 }).catch((err: unknown) => {
            request.log.warn({ err, userId: caller.userId }, 'Complete-account OTP delivery failed');
          });
        }
        return reply.code(202).send({ requiresOtp: true, email: input.email });
      } catch (error: unknown) {
        if (error instanceof AnonymousExpiredError) {
          setClearHeaders(reply);
          return reply.code(401).send(errBody('ANONYMOUS_SESSION_EXPIRED', error.message, request.id));
        }
        if (error instanceof DuplicateAccountError) {
          return reply.code(409).send(errBody('ACCOUNT_EXISTS', error.message, request.id));
        }
        if (error instanceof OtpResendCooldownError) {
          return reply.code(429).header('retry-after', String(error.retryAfterSeconds))
            .send(errBody('OTP_RESEND_COOLDOWN', error.message, request.id));
        }
        if (error instanceof AccountNotAnonymousError) {
          return reply.code(400).send(errBody('ACCOUNT_ALREADY_NORMAL', error.message, request.id));
        }
        return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Could not send verification code', request.id));
      }
    }

    const passwordHash = await hashPasswordArgon2(input.password);
    try {
      const user = await repository.completeAnonymousAccount({
        userId: caller.userId,
        name: input.name,
        dob: input.dob,
        email: input.email,
        passwordHash,
        otpCode: input.otpCode,
      });
      const pair = await sessions.issueForUser(toSessionAuthUser(user));
      setSessionHeaders(reply, pair);
      return reply.code(200).send({ accessToken: pair.accessToken, user });
    } catch (error: unknown) {
      if (error instanceof AnonymousExpiredError) {
        setClearHeaders(reply);
        return reply.code(401).send(errBody('ANONYMOUS_SESSION_EXPIRED', error.message, request.id));
      }
      if (error instanceof OtpMaxAttemptsError) {
        return reply.code(429).send(errBody('OTP_MAX_ATTEMPTS', error.message, request.id));
      }
      if (error instanceof OtpExpiredError) {
        return reply.code(400).send(errBody('OTP_EXPIRED', error.message, request.id));
      }
      if (error instanceof InvalidOtpError) {
        return reply.code(400).send(errBody('OTP_INVALID', error.message, request.id));
      }
      if (error instanceof DuplicateAccountError) {
        return reply.code(409).send(errBody('ACCOUNT_EXISTS', error.message, request.id));
      }
      if (error instanceof AccountNotAnonymousError) {
        return reply.code(400).send(errBody('ACCOUNT_ALREADY_NORMAL', error.message, request.id));
      }
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Account upgrade failed', request.id));
    }
  };

  const handleLogout = async (request: FastifyRequest, reply: FastifyReply) => {
    const refresh = readRefreshCookie(request.headers.cookie);
    if (refresh && tokens && repository.revokeSessionByRefreshHash) {
      await repository.revokeSessionByRefreshHash(tokens.digestRefreshToken(decodeURIComponent(refresh))).catch(() => undefined);
    }
    const caller = await resolveCaller(request, tokens);
    if (caller && !('expired' in caller) && caller.sessionId) {
      await repository.revokeSession(caller.userId, caller.sessionId).catch(() => undefined);
    }
    setClearHeaders(reply);
    return reply.code(200).send({ ok: true });
  };

  const handleMe = async (request: FastifyRequest, reply: FastifyReply) => {
    const caller = await resolveCaller(request, tokens);
    if (!caller || 'expired' in caller) {
      setClearHeaders(reply);
      const code = caller && 'expired' in caller ? 'ANONYMOUS_SESSION_EXPIRED' : 'UNAUTHENTICATED';
      return reply.code(401).send(errBody(code, 'Authentication is required', request.id));
    }
    if (!repository.findUserById) {
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Profile lookup is unavailable', request.id));
    }
    const user = await repository.findUserById(caller.userId);
    if (!user) {
      setClearHeaders(reply);
      return reply.code(401).send(errBody('UNAUTHENTICATED', 'Session is no longer valid', request.id));
    }
    if (user.accountType === 'ANONYMOUS' && user.expiresAt && user.expiresAt <= new Date()) {
      setClearHeaders(reply);
      return reply.code(401).send(errBody('ANONYMOUS_SESSION_EXPIRED', 'Guest account has expired', request.id));
    }
    return reply.code(200).send({ user });
  };

  const handleCronCleanup = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!cronSecret) {
      return reply.code(503).send(errBody('CRON_NOT_CONFIGURED', 'CRON_SECRET is not configured', request.id));
    }
    const headerSecret = request.headers['x-cron-secret'] ??
      (typeof request.headers.authorization === 'string' && request.headers.authorization.startsWith('Bearer ')
        ? request.headers.authorization.slice(7).trim()
        : undefined);
    if (typeof headerSecret !== 'string' || !safeConstantCompare(cronSecret, headerSecret)) {
      return reply.code(401).send(errBody('UNAUTHORIZED', 'Invalid cron secret', request.id));
    }
    if (!repository.deleteExpiredAnonymousUsers) {
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Cleanup is unavailable', request.id));
    }
    const result = await repository.deleteExpiredAnonymousUsers(new Date());
    return reply.code(200).send({ deletedCount: result.deletedCount });
  };

  for (const prefix of ['/auth', '/v1/auth']) {
    app.post(`${prefix}/signup`, { schema: { body: authSignupSchema } }, handleSignup);
    app.post(`${prefix}/resend-otp`, { schema: { body: authResendOtpSchema.optional() } }, handleResendOtp);
    app.post(`${prefix}/anonymous`, { schema: { body: authAnonymousSchema } }, handleAnonymous);
    app.post(`${prefix}/google`, { schema: { body: authGoogleSchema } }, handleGoogle);
    app.post(`${prefix}/google/onboarding`, { schema: { body: authGoogleOnboardingSchema } }, handleGoogleOnboarding);
    app.post(`${prefix}/complete-account`, { schema: { body: authCompleteAccountSchema } }, handleCompleteAccount);
    app.post(`${prefix}/logout`, handleLogout);
    app.get(`${prefix}/me`, handleMe);
    app.post(`${prefix}/cron/cleanup-anonymous`, handleCronCleanup);
  }

  app.post('/auth/verify-email', { schema: { body: authVerifyEmailOtpSchema } }, handleVerifyOtp);
  app.post('/v1/auth/verify-email-otp', { schema: { body: authVerifyEmailOtpSchema } }, handleVerifyOtp);
  app.post('/auth/login', { schema: { body: authLoginV2Schema } }, handleLoginV2);
};
