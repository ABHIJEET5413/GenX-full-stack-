import { spawn, type ChildProcess } from 'node:child_process';
import path from 'node:path';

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
];

const CORE_ONLY = new Set(['auth-service', 'user-service', 'content-service', 'messaging-service', 'search-service']);
const mode = (process.env.GENX_SERVICE_PROFILE ?? 'all').toLowerCase();
const enabled = mode === 'core' ? SERVICES.filter((s) => CORE_ONLY.has(s.name)) : SERVICES;

const rootDir = process.cwd();
const children: ChildProcess[] = [];

const startProcess = (label: string, cwd: string, port: string) => {
  const child = spawn(process.execPath, ['--max-old-space-size=96', '--import', 'tsx', 'src/index.ts'], {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, PORT: port },
  });
  child.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.error(`[genx-runner] ${label} exited with code ${code}`);
    }
  });
  children.push(child);
};

for (const svc of enabled) {
  startProcess(svc.name, path.join(rootDir, svc.dir), svc.port);
}

const gatewayPort = process.env.PORT ?? '4000';
startProcess('api-gateway', path.join(rootDir, 'apps/api-gateway'), gatewayPort);

const shutdown = () => {
  for (const child of children) child.kill('SIGTERM');
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
