import Fastify, { type FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import {
  authErrorSchema,
  loginRequestSchema,
  oauthCallbackQuerySchema,
  passkeyLoginFinishSchema,
  passkeyLoginStartSchema,
  passkeyRegisterFinishSchema,
  registerRequestSchema,
  sessionParamsSchema,
  totpVerifySchema,
  verifyEmailRequestSchema
} from '@genx/shared-types';
import {
  DuplicateAccountError,
  DuplicatePasskeyError,
  InvalidPasskeyChallengeError,
  type AuthRepository
} from './repository.js';
import { SessionService, type SessionPair } from './session-service.js';
import { clearRefreshCookie, readRefreshCookie, serializeRefreshCookie, TokenService } from './tokens.js';
import { TotpService } from './totp.js';
import type { VerificationEmailDelivery } from './email-delivery.js';
import { OAuthError, type OAuthStarts } from './oauth.js';
import { WebAuthnError, type WebAuthnService } from './webauthn.js';
import { CloudflareTurnstileVerifier, type TurnstileVerifier } from './turnstile.js';
import { GoogleOAuth2IdTokenVerifier, type GoogleIdTokenVerifier } from './google-id-token.js';
import { InMemoryRateLimiter, type RateLimiter } from './rate-limit.js';
import { registerV2AuthRoutes } from './routes-v2.js';

type Dependencies = {
  repository: AuthRepository;
  sessions?: SessionService;
  tokens?: TokenService;
  totp?: TotpService;
  email?: VerificationEmailDelivery;
  oauth?: OAuthStarts;
  webauthn?: WebAuthnService;
  turnstile?: TurnstileVerifier;
  googleVerifier?: GoogleIdTokenVerifier;
  rateLimiter?: RateLimiter;
  publicUrl?: string;
  secureCookies?: boolean;
  sameSite?: 'lax' | 'strict' | 'none';
  cronSecret?: string;
};

const CHALLENGE_TTL_MS = 5 * 60_000;
const failure = (code: string, message: string, requestId: string) => ({ code, message, requestId });
const caller = (userId: string | string[] | undefined): string | undefined =>
  typeof userId === 'string' && /^[0-9a-f-]{36}$/i.test(userId) ? userId : undefined;
const readUserAgent = (header: string | string[] | undefined): string | undefined => {
  if (typeof header !== 'string') return undefined;
  const trimmed = header.trim();
  return trimmed.length > 0 ? trimmed.slice(0, 256) : undefined;
};
const emitLoginAlert = async (
  repository: AuthRepository,
  pair: SessionPair,
  method: 'PASSWORD' | 'OAUTH' | 'PASSKEY',
  userAgentHeader: string | string[] | undefined
): Promise<void> => {
  const userAgent = readUserAgent(userAgentHeader);
  await repository.recordLoginAlert?.({
    userId: pair.userId,
    sessionId: pair.sessionId,
    method,
    ...(userAgent ? { userAgent } : {})
  });
};

export const buildApp = ({
  repository,
  sessions,
  tokens,
  totp,
  email,
  oauth,
  webauthn,
  turnstile,
  googleVerifier,
  rateLimiter,
  publicUrl = 'http://localhost:3000',
  secureCookies = false,
  sameSite,
  cronSecret,
}: Dependencies): FastifyInstance => {
  const effectiveSameSite = sameSite ?? (secureCookies ? 'none' : 'lax');
  const effectiveLimiter = rateLimiter ?? new InMemoryRateLimiter();
  const effectiveTurnstile = turnstile ?? new CloudflareTurnstileVerifier(process.env.TURNSTILE_SECRET_KEY);
  const effectiveGoogle = googleVerifier ?? new GoogleOAuth2IdTokenVerifier(process.env.GOOGLE_CLIENT_ID ?? process.env.GOOGLE_OAUTH_CLIENT_ID);
  const effectiveCronSecret = cronSecret ?? process.env.CRON_SECRET;
  const app = Fastify({ logger: true, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get('/health/live', { schema: { response: { 200: authErrorSchema } } }, async (request) =>
    failure('LIVE', 'auth service is running', request.id)
  );
  app.get('/health/ready', async (request, reply) => {
    if (await repository.isReady()) return failure('READY', 'auth persistence is ready', request.id);
    return reply.code(503).send(failure('NOT_READY', 'auth persistence is unavailable', request.id));
  });

  app.get('/v1/auth/oauth/:provider/start', async (request, reply) => {
    if (!oauth || !tokens) return reply.code(503).send(failure('OAUTH_UNAVAILABLE', 'OAuth is not configured', request.id));
    const provider = (request.params as { provider: string }).provider;
    const state = await tokens.issueOAuthStateToken(provider);
    const url = oauth.authorizationUrl(provider, state);
    return url ? reply.redirect(url) : reply.code(503).send(failure('OAUTH_UNAVAILABLE', 'OAuth provider is not configured', request.id));
  });

  app.get('/v1/auth/oauth/:provider/callback', { schema: { querystring: oauthCallbackQuerySchema } }, async (request, reply) => {
    if (!oauth || !tokens || !sessions) return reply.code(503).send(failure('OAUTH_UNAVAILABLE', 'OAuth is not configured', request.id));
    const provider = (request.params as { provider: string }).provider;
    if (provider !== 'google' && provider !== 'github') {
      return reply.code(400).send(failure('OAUTH_PROVIDER_UNSUPPORTED', 'OAuth provider is not supported', request.id));
    }
    const query = oauthCallbackQuerySchema.parse(request.query);
    try { await tokens.verifyOAuthStateToken(query.state, provider); }
    catch { return reply.code(400).send(failure('OAUTH_STATE_INVALID', 'OAuth state token is invalid or expired', request.id)); }

    let profile;
    try { profile = await oauth.exchangeCode(provider, query.code); }
    catch (error: unknown) {
      if (error instanceof OAuthError && error.code === 'OAUTH_NOT_CONFIGURED') {
        return reply.code(503).send(failure('OAUTH_UNAVAILABLE', error.message, request.id));
      }
      return reply.code(401).send(failure('OAUTH_EXCHANGE_FAILED', 'OAuth authorization code exchange failed', request.id));
    }

    if (!repository.findOrCreateOAuthUser) {
      return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'OAuth persistence is unavailable', request.id));
    }
    try {
      const user = await repository.findOrCreateOAuthUser({
        provider: profile.provider,
        providerAccountId: profile.providerAccountId,
        email: profile.email
      });
      const pair = await sessions.issueForUser(user);
      await emitLoginAlert(repository, pair, 'OAUTH', request.headers['user-agent']);
      reply.header('set-cookie', serializeRefreshCookie(pair.refreshToken.value, secureCookies));
      return reply.code(200).send({ accessToken: pair.accessToken, user });
    } catch {
      return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'OAuth sign-in is temporarily unavailable', request.id));
    }
  });

  app.post('/v1/auth/register', { schema: { body: registerRequestSchema } }, async (request, reply) => {
    let user;
    try {
      user = await repository.register(registerRequestSchema.parse(request.body));
    } catch (error: unknown) {
      if (error instanceof DuplicateAccountError) return reply.code(409).send(failure('ACCOUNT_EXISTS', error.message, request.id));
      return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Registration is temporarily unavailable', request.id));
    }
    if (email && tokens) {
      try {
        const token = await tokens.issueEmailVerificationToken(user.id);
        await email.send({ to: user.email, verificationUrl: `${publicUrl}/verify-email?token=${encodeURIComponent(token)}` });
      } catch (emailError: unknown) {
        request.log.warn({ err: emailError, userId: user.id }, 'Verification email delivery failed');
      }
    }
    return reply.code(201).send(user);
  });

  app.post('/v1/auth/login', { schema: { body: loginRequestSchema } }, async (request, reply) => {
    if (!sessions) return reply.code(503).send(failure('AUTH_SESSIONS_UNAVAILABLE', 'Sessions are temporarily unavailable', request.id));
    const input = loginRequestSchema.parse(request.body);
    let pair: SessionPair | null;
    try {
      pair = await sessions.login(input.email, input.password, async (user) => {
        const credential = await repository.getTotpSecret(user.id);
        return !credential?.verified || (!!input.totpCode && totp?.verify(credential.encryptedSecret, input.totpCode) === true);
      });
    } catch {
      return reply.code(401).send(failure('SECOND_FACTOR_REQUIRED', 'A valid authenticator code is required', request.id));
    }
    if (!pair) return reply.code(401).send(failure('INVALID_CREDENTIALS', 'Invalid email or password', request.id));
    try { await emitLoginAlert(repository, pair, 'PASSWORD', request.headers['user-agent']); }
    catch { return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Login audit persistence is unavailable', request.id)); }
    reply.header('set-cookie', serializeRefreshCookie(pair.refreshToken.value, secureCookies));
    return reply.code(200).send({ accessToken: pair.accessToken });
  });

  app.post('/v1/auth/refresh', async (request, reply) => {
    if (!sessions) return reply.code(503).send(failure('AUTH_SESSIONS_UNAVAILABLE', 'Sessions are temporarily unavailable', request.id));
    const refresh = readRefreshCookie(request.headers.cookie);
    if (!refresh) return reply.code(401).send(failure('REFRESH_TOKEN_REQUIRED', 'Refresh token is required', request.id));
    try {
      const pair = await sessions.refresh(decodeURIComponent(refresh));
      reply.header('set-cookie', serializeRefreshCookie(pair.refreshToken.value, secureCookies));
      return reply.code(200).send({ accessToken: pair.accessToken });
    } catch {
      reply.header('set-cookie', clearRefreshCookie(secureCookies));
      return reply.code(401).send(failure('REFRESH_TOKEN_INVALID', 'Refresh token is invalid or reused', request.id));
    }
  });

  app.post('/v1/auth/verify-email', { schema: { body: verifyEmailRequestSchema } }, async (request, reply) => {
    if (!tokens) return reply.code(503).send(failure('AUTH_VERIFICATION_UNAVAILABLE', 'Email verification is temporarily unavailable', request.id));
    try {
      await repository.verifyEmail(await tokens.verifyEmailVerificationToken(verifyEmailRequestSchema.parse(request.body).token));
      return reply.code(204).send();
    } catch { return reply.code(400).send(failure('VERIFICATION_TOKEN_INVALID', 'Verification token is invalid or expired', request.id)); }
  });

  app.post('/v1/auth/totp/enroll', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send(failure('UNAUTHENTICATED', 'Authentication is required', request.id));
    if (!totp) return reply.code(503).send(failure('TOTP_UNAVAILABLE', 'Authenticator setup is temporarily unavailable', request.id));
    try {
      const secret = totp.createSecret();
      await repository.saveTotpSecret(userId, totp.encrypt(secret));
      return { secret, otpauthUrl: `otpauth://totp/GenX:${userId}?secret=${secret}&issuer=GenX&algorithm=SHA1&digits=6&period=30` };
    } catch { return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Authenticator setup is temporarily unavailable', request.id)); }
  });

  app.post('/v1/auth/totp/verify', { schema: { body: totpVerifySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send(failure('UNAUTHENTICATED', 'Authentication is required', request.id));
    if (!totp) return reply.code(503).send(failure('TOTP_UNAVAILABLE', 'Authenticator verification is temporarily unavailable', request.id));
    try {
      const credential = await repository.getTotpSecret(userId);
      if (!credential || !totp.verify(credential.encryptedSecret, totpVerifySchema.parse(request.body).code)) {
        return reply.code(400).send(failure('TOTP_CODE_INVALID', 'Authenticator code is invalid', request.id));
      }
      await repository.verifyTotp(userId);
      return reply.code(204).send();
    } catch { return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Authenticator verification is temporarily unavailable', request.id)); }
  });

  app.post('/v1/auth/passkeys/register/start', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send(failure('UNAUTHENTICATED', 'Authentication is required', request.id));
    if (!webauthn?.enabled) return reply.code(503).send(failure('WEBAUTHN_UNAVAILABLE', 'Passkey authentication is not enabled', request.id));
    if (!repository.createPasskeyChallenge) return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Passkey challenge storage is unavailable', request.id));
    const challenge = webauthn.generateChallenge();
    try {
      await repository.createPasskeyChallenge({ userId, challenge, type: 'REGISTER', expiresAt: new Date(Date.now() + CHALLENGE_TTL_MS) });
      return reply.code(200).send(webauthn.createRegistrationOptions(userId, challenge));
    } catch { return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Passkey registration is temporarily unavailable', request.id)); }
  });

  app.post('/v1/auth/passkeys/register/finish', { schema: { body: passkeyRegisterFinishSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send(failure('UNAUTHENTICATED', 'Authentication is required', request.id));
    if (!webauthn?.enabled) return reply.code(503).send(failure('WEBAUTHN_UNAVAILABLE', 'Passkey authentication is not enabled', request.id));
    if (!repository.registerPasskeyCredential) return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Passkey storage is unavailable', request.id));
    const input = passkeyRegisterFinishSchema.parse(request.body);
    let verified: { credentialId: string; publicKey: string; deviceName?: string };
    try { verified = webauthn.verifyRegistration(input); }
    catch (error: unknown) {
      const code = error instanceof WebAuthnError ? error.code : 'PASSKEY_REGISTRATION_INVALID';
      return reply.code(400).send(failure(code, 'Passkey registration payload is invalid', request.id));
    }
    try {
      const saved = await repository.registerPasskeyCredential({ userId, ...verified });
      return reply.code(201).send({ id: saved.id, credentialId: saved.credentialId, deviceName: saved.deviceName });
    } catch (error: unknown) {
      if (error instanceof InvalidPasskeyChallengeError) return reply.code(400).send(failure('PASSKEY_CHALLENGE_INVALID', error.message, request.id));
      if (error instanceof DuplicatePasskeyError) return reply.code(409).send(failure('PASSKEY_EXISTS', error.message, request.id));
      return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Passkey registration is temporarily unavailable', request.id));
    }
  });

  app.post('/v1/auth/passkeys/login/start', { schema: { body: passkeyLoginStartSchema.optional() } }, async (request, reply) => {
    if (!webauthn?.enabled) return reply.code(503).send(failure('WEBAUTHN_UNAVAILABLE', 'Passkey authentication is not enabled', request.id));
    if (!repository.createPasskeyChallenge) return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Passkey challenge storage is unavailable', request.id));
    const input = passkeyLoginStartSchema.parse(request.body ?? {});
    const challenge = webauthn.generateChallenge();
    try {
      const lookup = input.email && repository.listPasskeyCredentialsByEmail ? await repository.listPasskeyCredentialsByEmail(input.email) : null;
      await repository.createPasskeyChallenge({
        ...(lookup ? { userId: lookup.userId } : {}),
        challenge,
        type: 'LOGIN',
        expiresAt: new Date(Date.now() + CHALLENGE_TTL_MS)
      });
      return reply.code(200).send(webauthn.createAuthenticationOptions(challenge, lookup?.credentialIds ?? []));
    } catch { return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Passkey login is temporarily unavailable', request.id)); }
  });

  app.post('/v1/auth/passkeys/login/finish', { schema: { body: passkeyLoginFinishSchema } }, async (request, reply) => {
    if (!webauthn?.enabled) return reply.code(503).send(failure('WEBAUTHN_UNAVAILABLE', 'Passkey authentication is not enabled', request.id));
    if (!sessions || !repository.getPasskeyCredential || !repository.completePasskeyLogin) {
      return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Passkey authentication is temporarily unavailable', request.id));
    }
    const input = passkeyLoginFinishSchema.parse(request.body);
    let found;
    try { found = await repository.getPasskeyCredential(input.credentialId); }
    catch { return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Passkey authentication is temporarily unavailable', request.id)); }
    if (!found) return reply.code(401).send(failure('PASSKEY_INVALID', 'Passkey credential was not recognized', request.id));

    let verified: { verified: true; newCounter: number };
    try {
      verified = webauthn.verifyAssertion({
        ...input,
        publicKey: found.credential.publicKey,
        storedCounter: found.credential.counter
      });
    } catch (error: unknown) {
      const code = error instanceof WebAuthnError ? error.code : 'PASSKEY_ASSERTION_INVALID';
      return reply.code(401).send(failure(code, 'Passkey assertion verification failed', request.id));
    }

    try {
      const completed = await repository.completePasskeyLogin({
        challenge: input.challenge,
        credentialId: input.credentialId,
        userId: found.user.id,
        previousCounter: found.credential.counter,
        nextCounter: verified.newCounter
      });
      if (!completed) return reply.code(401).send(failure('PASSKEY_CHALLENGE_INVALID', 'Passkey challenge is invalid or expired', request.id));
      const pair = await sessions.issueForUser(found.user);
      await emitLoginAlert(repository, pair, 'PASSKEY', request.headers['user-agent']);
      reply.header('set-cookie', serializeRefreshCookie(pair.refreshToken.value, secureCookies));
      return reply.code(200).send({ accessToken: pair.accessToken });
    } catch { return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Passkey authentication is temporarily unavailable', request.id)); }
  });

  app.get('/v1/auth/sessions', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send(failure('UNAUTHENTICATED', 'Authentication is required', request.id));
    try { return { items: await repository.listSessions(userId) }; }
    catch { return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Sessions are temporarily unavailable', request.id)); }
  });

  app.post('/v1/auth/sessions/:sessionId/revoke', { schema: { params: sessionParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send(failure('UNAUTHENTICATED', 'Authentication is required', request.id));
    try {
      return await repository.revokeSession(userId, sessionParamsSchema.parse(request.params).sessionId)
        ? reply.code(204).send()
        : reply.code(404).send(failure('SESSION_NOT_FOUND', 'Session was not found', request.id));
    } catch { return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Sessions are temporarily unavailable', request.id)); }
  });

  registerV2AuthRoutes(app, {
    repository,
    rateLimiter: effectiveLimiter,
    turnstile: effectiveTurnstile,
    googleVerifier: effectiveGoogle,
    secureCookies,
    sameSite: effectiveSameSite,
    ...(sessions ? { sessions } : {}),
    ...(tokens ? { tokens } : {}),
    ...(totp ? { totp } : {}),
    ...(email ? { email } : {}),
    ...(effectiveCronSecret ? { cronSecret: effectiveCronSecret } : {}),
  });

  return app;
};
