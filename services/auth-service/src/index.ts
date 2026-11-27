import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import { startAnonymousCleanupScheduler } from './cleanup-job.js';
import { readConfig } from './config.js';
import { createVerificationEmailDelivery } from './email-delivery.js';
import { OAuthStarts, type OAuthProvider, type ProviderConfig } from './oauth.js';
import { PrismaAuthRepository } from './prisma-repository.js';
import { UnavailableAuthRepository } from './repository.js';
import { SessionService } from './session-service.js';
import { TokenService } from './tokens.js';
import { TotpService } from './totp.js';
import { CloudflareTurnstileVerifier } from './turnstile.js';
import { GoogleOAuth2IdTokenVerifier } from './google-id-token.js';
import { WebAuthnService } from './webauthn.js';

const config = readConfig(process.env);
const databaseUrl = config.AUTH_DATABASE_URL ?? config.DATABASE_URL;
const jwtSecret = config.AUTH_JWT_SECRET ?? config.JWT_SECRET;
const googleClientId = config.GOOGLE_OAUTH_CLIENT_ID ?? config.GOOGLE_CLIENT_ID;
const googleClientSecret = config.GOOGLE_OAUTH_CLIENT_SECRET ?? config.GOOGLE_CLIENT_SECRET;

const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const repository = prisma ? new PrismaAuthRepository(prisma) : new UnavailableAuthRepository();
const tokens = jwtSecret ? new TokenService(jwtSecret) : undefined;
const sessions = tokens ? new SessionService(repository, tokens) : undefined;
const totp = jwtSecret ? new TotpService(jwtSecret) : undefined;
const email = createVerificationEmailDelivery(config);
const turnstile = new CloudflareTurnstileVerifier(config.TURNSTILE_SECRET_KEY);
const googleVerifier = new GoogleOAuth2IdTokenVerifier(googleClientId);

const providers: Partial<Record<OAuthProvider, ProviderConfig>> = {};
if (googleClientId || config.ENABLE_MOCK_OAUTH) {
  providers.google = {
    clientId: googleClientId ?? 'mock-google-client',
    authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    redirectUri: `${config.AUTH_PUBLIC_URL}/oauth/callback?provider=google`,
    ...(googleClientSecret ? { clientSecret: googleClientSecret } : {})
  };
}
if (config.GITHUB_OAUTH_CLIENT_ID || config.ENABLE_MOCK_OAUTH) {
  providers.github = {
    clientId: config.GITHUB_OAUTH_CLIENT_ID ?? 'mock-github-client',
    authorizationEndpoint: 'https://github.com/login/oauth/authorize',
    redirectUri: `${config.AUTH_PUBLIC_URL}/oauth/callback?provider=github`,
    ...(config.GITHUB_OAUTH_CLIENT_SECRET ? { clientSecret: config.GITHUB_OAUTH_CLIENT_SECRET } : {})
  };
}
const oauth = new OAuthStarts(providers, { enableMockOAuth: config.ENABLE_MOCK_OAUTH === true });

const publicOrigin = new URL(config.AUTH_PUBLIC_URL);
const webauthn = config.ENABLE_WEBAUTHN === true
  ? new WebAuthnService({ rpId: publicOrigin.hostname, origin: publicOrigin.origin, enabled: true })
  : undefined;

const app = buildApp({
  repository,
  oauth,
  turnstile,
  googleVerifier,
  publicUrl: config.AUTH_PUBLIC_URL,
  secureCookies: config.NODE_ENV === 'production',
  ...(config.AUTH_COOKIE_SAMESITE ? { sameSite: config.AUTH_COOKIE_SAMESITE } : {}),
  ...(config.CRON_SECRET ? { cronSecret: config.CRON_SECRET } : {}),
  ...(sessions ? { sessions } : {}),
  ...(tokens ? { tokens } : {}),
  ...(totp ? { totp } : {}),
  ...(email ? { email } : {}),
  ...(webauthn ? { webauthn } : {})
});

const cleanupScheduler = prisma
  ? startAnonymousCleanupScheduler({
      repository,
      onResult: (deletedCount) => {
        app.log.info({ deletedCount }, 'Deleted expired anonymous accounts');
      },
      onError: (error) => {
        app.log.warn({ err: error }, 'Anonymous account cleanup failed');
      },
    })
  : undefined;

const stop = async () => { cleanupScheduler?.stop(); await app.close(); await prisma?.$disconnect(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
await app.listen({ port: config.PORT, host: '0.0.0.0' });
