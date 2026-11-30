import { LANE_WIDTH } from './runner-types';

export interface Proj {
  x: number;
  y: number;
  s: number;
}

export type ProjectorFn = (wx: number, wy: number, wz: number) => Proj | null;

export function makeRunnerProjector(
  w: number,
  h: number,
  camX: number,
  camY: number,
  shakeX: number,
  shakeY: number,
): ProjectorFn {
  const horizonY = h * 0.34 + shakeY;
  const focal = Math.min(w, h) * 0.92;
  const camZ = 9.5;
  return (wx: number, wy: number, wz: number): Proj | null => {
    const depth = wz + camZ;
    if (depth <= 0.6) return null;
    const s = focal / depth;
    return {
      x: w * 0.5 + (wx - camX) * s + shakeX,
      y: horizonY + (camY - wy) * s,
      s,
    };
  };
}

export function drawRunnerSkyAndCity(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.42);
  sky.addColorStop(0, '#09071a');
  sky.addColorStop(0.55, '#1e1042');
  sky.addColorStop(1, '#581c5c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.42);

  const sunX = w * 0.5;
  const sunY = h * 0.3;
  const sunR = Math.min(w, h) * 0.13;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.15, sunX, sunY, sunR * 2.2);
  sunGrad.addColorStop(0, 'rgba(255, 190, 60, 0.92)');
  sunGrad.addColorStop(0.35, 'rgba(255, 46, 147, 0.52)');
  sunGrad.addColorStop(1, 'rgba(255, 46, 147, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0e0b24';
  const bCount = 18;
  const bw = w / bCount;
  for (let i = 0; i < bCount; i += 1) {
    const seed = Math.sin(i * 12.7 + 1.3) * 0.5 + 0.5;
    const bh = h * (0.07 + seed * 0.14);
    const bx = i * bw;
    const by = h * 0.36 - bh;
    ctx.fillRect(bx - 1, by, bw + 2, bh + 12);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(0, 229, 255, 0.36)' : 'rgba(255, 46, 147, 0.3)';
    for (let wy = by + 8; wy < h * 0.34; wy += 12) {
      if ((i + Math.floor(wy + t * 0.001)) % 2 === 0) {
        ctx.fillRect(bx + 5, wy, Math.max(4, bw * 0.25), 4);
      }
    }
    ctx.fillStyle = '#0e0b24';
  }

  const ground = ctx.createLinearGradient(0, h * 0.34, 0, h);
  ground.addColorStop(0, '#140c29');
  ground.addColorStop(1, '#090914');
  ctx.fillStyle = ground;
  ctx.fillRect(0, h * 0.34, w, h * 0.66);
}

export function drawRunnerTracks(ctx: CanvasRenderingContext2D, proj: ProjectorFn, trackOffset: number): void {
  const maxZ = 145;
  const nearZ = -4;
  const halfRoad = LANE_WIDTH * 1.65;

  const fl = proj(-halfRoad, 0, maxZ);
  const fr = proj(halfRoad, 0, maxZ);
  const nl = proj(-halfRoad, 0, nearZ);
  const nr = proj(halfRoad, 0, nearZ);
  if (fl && fr && nl && nr) {
    ctx.fillStyle = '#19172e';
    ctx.beginPath();
    ctx.moveTo(fl.x, fl.y);
    ctx.lineTo(fr.x, fr.y);
    ctx.lineTo(nr.x, nr.y);
    ctx.lineTo(nl.x, nl.y);
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(139, 92, 246, 0.28)';
  for (let z = maxZ - trackOffset; z > -2; z -= 6) {
    for (const lane of [-1, 0, 1]) {
      const a = proj(lane * LANE_WIDTH - 0.85, 0, z);
      const b = proj(lane * LANE_WIDTH + 0.85, 0, z);
      if (a && b) {
        ctx.lineWidth = Math.max(1, a.s * 0.09);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  for (const lane of [-1, 0, 1]) {
    for (const offset of [-0.62, 0.62]) {
      const far = proj(lane * LANE_WIDTH + offset, 0, maxZ);
      const near = proj(lane * LANE_WIDTH + offset, 0, nearZ);
      if (far && near) {
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(far.x, far.y);
        ctx.lineTo(near.x, near.y);
        ctx.stroke();
      }
    }
  }

  for (const edge of [-halfRoad, halfRoad]) {
    const far = proj(edge, 0.15, maxZ);
    const near = proj(edge, 0.15, nearZ);
    if (far && near) {
      ctx.strokeStyle = '#ff2e93';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(far.x, far.y);
      ctx.lineTo(near.x, near.y);
      ctx.stroke();
    }
  }
}
