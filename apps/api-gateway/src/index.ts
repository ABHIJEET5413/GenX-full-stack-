import { buildGateway } from './app.js';
import { HttpAuthServiceClient } from './auth-client.js';
import { AccessVerifier } from './access-verifier.js';
import { HttpUserServiceClient } from './user-client.js';
import { HttpContentServiceClient } from './content-client.js';
import { HttpMessagingServiceClient } from './messaging-client.js';

const authServiceUrl = process.env.AUTH_SERVICE_URL ?? 'http://localhost:3001';
const port = Number(process.env.PORT ?? 3000);
const userServiceUrl = process.env.USER_SERVICE_URL ?? 'http://localhost:3002';
const contentServiceUrl = process.env.CONTENT_SERVICE_URL ?? 'http://localhost:3003';
const messagingServiceUrl = process.env.MESSAGING_SERVICE_URL ?? 'http://localhost:3004';
const secret = process.env.AUTH_JWT_SECRET;
const app = buildGateway({ authClient: new HttpAuthServiceClient(authServiceUrl), userClient: new HttpUserServiceClient(userServiceUrl), contentClient: new HttpContentServiceClient(contentServiceUrl), messagingClient: new HttpMessagingServiceClient(messagingServiceUrl), ...(secret ? { accessVerifier: new AccessVerifier(secret) } : {}) });
const stop = async () => { await app.close(); process.exit(0); };
process.on('SIGINT', stop); process.on('SIGTERM', stop);
await app.listen({ port, host: '0.0.0.0' });
