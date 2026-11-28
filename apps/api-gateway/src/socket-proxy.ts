import http from 'node:http';
import https from 'node:https';
import type { Socket } from 'node:net';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

const buildTargetUrl = (baseUrl: string): URL => {
  try {
    return new URL(baseUrl);
  } catch {
    return new URL('http://127.0.0.1:3004');
  }
};

const extractCorsHeaders = (reply: FastifyReply): Record<string, string> => {
  const extra: Record<string, string> = {};
  for (const key of [
    'access-control-allow-origin',
    'access-control-allow-credentials',
    'access-control-expose-headers',
    'vary',
  ]) {
    const val = reply.getHeader(key);
    if (typeof val === 'string' && val.length > 0) extra[key] = val;
  }
  return extra;
};

const forwardSocketHttp = (
  request: FastifyRequest,
  reply: FastifyReply,
  targetUrl: URL,
): void => {
  reply.hijack();
  const requester = targetUrl.protocol === 'https:' ? https : http;
  const headers: Record<string, string | string[]> = {};
  for (const [k, v] of Object.entries(request.headers)) {
    if (v !== undefined && k.toLowerCase() !== 'host') headers[k] = v;
  }
  headers.host = targetUrl.host;
  const cors = extractCorsHeaders(reply);

  const proxyReq = requester.request(
    {
      hostname: targetUrl.hostname,
      port: targetUrl.port || (targetUrl.protocol === 'https:' ? 443 : 80),
      path: request.raw.url ?? '/socket.io/',
      method: request.method,
      headers,
    },
    (proxyRes) => {
      const mergedHeaders: http.IncomingHttpHeaders = { ...proxyRes.headers };
      for (const [k, v] of Object.entries(cors)) {
        if (!mergedHeaders[k]) mergedHeaders[k] = v;
      }
      reply.raw.writeHead(proxyRes.statusCode ?? 502, mergedHeaders);
      proxyRes.pipe(reply.raw);
    },
  );

  proxyReq.on('error', () => {
    if (!reply.raw.headersSent) {
      reply.raw.writeHead(503, { 'content-type': 'application/json', ...cors });
    }
    reply.raw.end(JSON.stringify({ code: 'MESSAGING_SERVICE_UNAVAILABLE' }));
  });

  request.raw.pipe(proxyReq);
};

export const registerSocketIoProxy = (app: FastifyInstance, messagingServiceUrl: string): void => {
  const targetUrl = buildTargetUrl(messagingServiceUrl);
  const port = targetUrl.port || (targetUrl.protocol === 'https:' ? 443 : 80);

  void app.register(async (scope) => {
    scope.removeAllContentTypeParsers();
    scope.addContentTypeParser('*', (_req, _payload, done) => done(null));
    scope.route({
      method: ['GET', 'POST'],
      url: '/socket.io',
      handler: (request, reply) => forwardSocketHttp(request, reply, targetUrl),
    });
    scope.route({
      method: ['GET', 'POST'],
      url: '/socket.io/*',
      handler: (request, reply) => forwardSocketHttp(request, reply, targetUrl),
    });
  });

  const handleUpgrade = (req: http.IncomingMessage, socket: Socket, head: Buffer): void => {
    if (!req.url || !req.url.startsWith('/socket.io')) return;
    const requester = targetUrl.protocol === 'https:' ? https : http;
    const headers: Record<string, string | string[]> = {};
    for (const [k, v] of Object.entries(req.headers)) {
      if (v !== undefined && k.toLowerCase() !== 'host') headers[k] = v;
    }
    headers.host = targetUrl.host;

    const proxyReq = requester.request({
      hostname: targetUrl.hostname,
      port,
      path: req.url,
      method: req.method ?? 'GET',
      headers,
    });

    proxyReq.on('upgrade', (proxyRes, proxySocket, proxyHead) => {
      const status = proxyRes.statusCode ?? 101;
      const lines = [`HTTP/1.1 ${status} ${proxyRes.statusMessage ?? 'Switching Protocols'}`];
      for (let i = 0; i < proxyRes.rawHeaders.length; i += 2) {
        const key = proxyRes.rawHeaders[i];
        const value = proxyRes.rawHeaders[i + 1];
        if (key && value !== undefined) lines.push(`${key}: ${value}`);
      }
      lines.push('', '');
      socket.write(lines.join('\r\n'));
      if (proxyHead.length > 0) socket.write(proxyHead);
      proxySocket.pipe(socket);
      socket.pipe(proxySocket);
      proxySocket.on('error', () => socket.destroy());
      socket.on('error', () => proxySocket.destroy());
      socket.on('close', () => proxySocket.destroy());
      proxySocket.on('close', () => socket.destroy());
    });

    proxyReq.on('response', (proxyRes) => {
      socket.write(`HTTP/1.1 ${proxyRes.statusCode ?? 502} ${proxyRes.statusMessage ?? 'Bad Gateway'}\r\nConnection: close\r\n\r\n`);
      socket.destroy();
    });
    proxyReq.on('error', () => socket.destroy());
    if (head.length > 0) proxyReq.write(head);
    proxyReq.end();
  };

  app.server.on('upgrade', handleUpgrade);
};
