import ws from 'k6/ws';
import { check } from 'k6';

export const options = {
  vus: 50,
  duration: '30s',
  thresholds: {
    checks: ['rate>0.99'],
  },
};

const WS_URL = __ENV.MESSAGING_WS_URL || 'ws://localhost:3004/socket.io/?EIO=4&transport=websocket';

export default function () {
  const res = ws.connect(WS_URL, {}, (socket) => {
    socket.on('open', () => {
      socket.send('2');
      socket.setTimeout(() => socket.close(), 1000);
    });
  });
  check(res, { 'ws handshake 101': (r) => r && r.status === 101 });
}
