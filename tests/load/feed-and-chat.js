import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 50 },
    { duration: '1m', target: 200 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<250'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = __ENV.GATEWAY_URL || 'http://localhost:4000';
const TOKEN = __ENV.AUTH_TOKEN || '';

export default function () {
  const headers = TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {};
  const live = http.get(`${BASE_URL}/health/live`);
  check(live, { 'gateway live 200': (r) => r.status === 200 });

  if (TOKEN) {
    const feed = http.get(`${BASE_URL}/v1/feed?limit=20`, { headers });
    check(feed, { 'feed 200': (r) => r.status === 200 });

    const convs = http.get(`${BASE_URL}/v1/conversations?limit=20`, { headers });
    check(convs, { 'conversations 200': (r) => r.status === 200 });
  }
  sleep(0.5);
}
