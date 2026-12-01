/**
 * Secondary backend runner — hosts the 6 extra GenX services in-process
 * and routes incoming HTTP requests on $PORT to the matching local service.
 */
import { createServer, request as httpRequest, type IncomingHttpHeaders } from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

type SecondaryService = { name: string; dir: string; port: number; prefixes: string[] };

const SECONDARY_SERVICES: SecondaryService[] = [
  { name: 'live-service', dir: 'services/live-service', port: 3007, prefixes: ['/v1/live'] },
  { name: 'watch-service', dir: 'services/watch-service', port: 3008, prefixes: ['/v1/watch'] },
  { name: 'game-service', dir: 'services/game-service', port: 3009, prefixes: ['/v1/games', '/v1/play'] },
  { name: 'matchmaking-service', dir: 'services/matchmaking-service', port: 3010, prefixes: ['/v1/matchmaking'] },
  {
    name: 'recommendation-service',
    dir: 'services/recommendation-service',
    port: 3012,
    prefixes: ['/v1/recommendations', '/v1/creator'],
  },
  {
    name: 'trust-admin-service',
    dir: 'services/trust-admin-service',
    port: 3013,
    prefixes: ['/v1/trust', '/v1/privacy', '/v1/admin'],
  },
  {
    name: 'voice-service',
    dir: 'services/voice-service',
    port: 3014,
    prefixes: ['/v1/voice'],
  },
];

const resolveTargetPort = (pathname: string): number | undefined => {
  for (const svc of SECONDARY_SERVICES) {
    if (svc.prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
      return svc.port;
    }
  }
  return undefined;
};

const forwardHeaders = (headers: IncomingHttpHeaders, targetPort: number): IncomingHttpHeaders => {
  const next: IncomingHttpHeaders = { ...headers, host: `127.0.0.1:${targetPort}` };
  delete next.connection;
  return next;
};

process.setMaxListeners(30);

const rootDir = process.cwd();
const externalPort = Number(process.env.PORT ?? '4001');

const boot = async (): Promise<void> => {
  for (const svc of SECONDARY_SERVICES) {
    process.env.PORT = String(svc.port);
    const entry = pathToFileURL(path.join(rootDir, svc.dir, 'src/index.ts')).href;
    await import(entry);
  }

  const server = createServer(async (req, res) => {
    const rawUrl = req.url ?? '/';
    const parsed = new URL(rawUrl, 'http://localhost');

    if (parsed.pathname === '/health/live') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          status: 'ok',
          profile: 'secondary',
          services: SECONDARY_SERVICES.map((s) => s.name),
        }),
      );
      return;
    }

    if (parsed.pathname === '/health/ready') {
      const checks = await Promise.all(
        SECONDARY_SERVICES.map(async (svc) => {
          try {
            const response = await fetch(`http://127.0.0.1:${svc.port}/health/ready`, {
              signal: AbortSignal.timeout(3_000),
            });
            return [svc.name, response.ok ? 'ready' : 'degraded'] as const;
          } catch {
            return [svc.name, 'down'] as const;
          }
        }),
      );
      const statusMap = Object.fromEntries(checks);
      const allReady = checks.every(([, status]) => status === 'ready');
      res.writeHead(allReady ? 200 : 503, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ status: allReady ? 'ok' : 'degraded', services: statusMap }));
      return;
    }

    const targetPort = resolveTargetPort(parsed.pathname);
    if (!targetPort) {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ code: 'NOT_FOUND', path: parsed.pathname }));
      return;
    }

    const upstream = httpRequest(
      {
        host: '127.0.0.1',
        port: targetPort,
        method: req.method ?? 'GET',
        path: rawUrl,
        headers: forwardHeaders(req.headers, targetPort),
      },
      (upRes) => {
        res.writeHead(upRes.statusCode ?? 502, upRes.headers);
        upRes.pipe(res);
      },
    );

    upstream.setTimeout(30_000, () => {
      upstream.destroy(new Error('UPSTREAM_TIMEOUT'));
    });

    upstream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(503, { 'content-type': 'application/json' });
      }
      if (!res.writableEnded) {
        res.end(JSON.stringify({ code: 'SECONDARY_UPSTREAM_UNAVAILABLE' }));
      }
    });

    req.pipe(upstream);
  });

  await new Promise<void>((resolve) => {
    server.listen(externalPort, '0.0.0.0', () => resolve());
  });

  const rssMb = Math.round(process.memoryUsage().rss / 1048576);
  console.log(`[genx-secondary] router listening on :${externalPort} services=${SECONDARY_SERVICES.length} rss=${rssMb}MB`);

  const shutdown = () => {
    server.close();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

boot().catch((err: unknown) => {
  console.error('[genx-secondary] fatal startup error:', err);
  process.exit(1);
});
