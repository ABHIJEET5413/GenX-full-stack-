/**
 * Primary / unified backend runner.
 * Runs the enabled microservices and API gateway in-process (one Node.js
 * process instead of 8–14 separate child processes) so the entire primary
 * backend stays comfortably under Render Free Tier's 512 MB RAM limit.
 */
import path from 'node:path';
import { pathToFileURL } from 'node:url';

type ServiceSpec = { name: string; dir: string; port: string };

const SERVICES: ServiceSpec[] = [
  { name: 'auth-service', dir: 'services/auth-service', port: '3001' },
  { name: 'user-service', dir: 'services/user-service', port: '3002' },
  { name: 'content-service', dir: 'services/content-service', port: '3003' },
  { name: 'messaging-service', dir: 'services/messaging-service', port: '3004' },
  { name: 'search-service', dir: 'services/search-service', port: '3005' },
  { name: 'call-service', dir: 'services/call-service', port: '3006' },
  { name: 'live-service', dir: 'services/live-service', port: '3007' },
  { name: 'watch-service', dir: 'services/watch-service', port: '3008' },
  { name: 'game-service', dir: 'services/game-service', port: '3009' },
  { name: 'matchmaking-service', dir: 'services/matchmaking-service', port: '3010' },
  { name: 'community-service', dir: 'services/community-service', port: '3011' },
  { name: 'recommendation-service', dir: 'services/recommendation-service', port: '3012' },
  { name: 'trust-admin-service', dir: 'services/trust-admin-service', port: '3013' },
  { name: 'voice-service', dir: 'services/voice-service', port: '3014' },
];

const CORE_ONLY = new Set([
  'auth-service',
  'user-service',
  'content-service',
  'messaging-service',
  'search-service',
]);

const PRIMARY = new Set([
  'auth-service',
  'user-service',
  'content-service',
  'messaging-service',
  'search-service',
  'call-service',
  'community-service',
]);

const mode = (process.env.GENX_SERVICE_PROFILE ?? 'all').toLowerCase();
const enabled =
  mode === 'core'
    ? SERVICES.filter((s) => CORE_ONLY.has(s.name))
    : mode === 'primary'
      ? SERVICES.filter((s) => PRIMARY.has(s.name))
      : SERVICES;

// Multiple services register SIGINT/SIGTERM listeners in the shared process.
process.setMaxListeners(30);

const rootDir = process.cwd();
const gatewayPort = process.env.PORT ?? '4000';

const boot = async (): Promise<void> => {
  for (const svc of enabled) {
    process.env.PORT = svc.port;
    const entry = pathToFileURL(path.join(rootDir, svc.dir, 'src/index.ts')).href;
    await import(entry);
  }

  process.env.PORT = gatewayPort;
  await import(pathToFileURL(path.join(rootDir, 'apps/api-gateway/src/index.ts')).href);

  const rssMb = Math.round(process.memoryUsage().rss / 1048576);
  console.log(`[genx-primary] profile=${mode} services=${enabled.length} gatewayPort=${gatewayPort} rss=${rssMb}MB`);
};

boot().catch((err: unknown) => {
  console.error('[genx-primary] fatal startup error:', err);
  process.exit(1);
});
