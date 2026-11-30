import { drawRunnerSkyAndCity, drawRunnerTracks, makeRunnerProjector, type ProjectorFn } from './runner-backdrop';
import { LANE_WIDTH, type PowerupKind, type RunnerObstacle, type RunnerState } from './runner-types';

const POWERUP_META: Record<PowerupKind, { color: string; glyph: string }> = {
  JETPACK: { color: '#ff5e1a', glyph: '🚀' },
  MAGNET: { color: '#38bdf8', glyph: '🧲' },
  SNEAKERS: { color: '#22f090', glyph: '⚡' },
  MULTIPLIER: { color: '#facc15', glyph: '2×' },
  HOVERBOARD: { color: '#c084fc', glyph: '🛡' },
};

function drawObstacle(ctx: CanvasRenderingContext2D, proj: ProjectorFn, obs: RunnerObstacle): void {
  const cx = obs.lane * LANE_WIDTH;
  const hw = obs.kind.startsWith('TRAIN') ? 1.02 : 0.96;
  const zNear = Math.max(-3.5, obs.z);
  const zFar = obs.z + obs.length;
  if (zFar < -2 || zNear > 145) return;

  if (obs.kind === 'BARRIER_LOW' || obs.kind === 'BARRIER_HIGH') {
    const bottomY = obs.kind === 'BARRIER_HIGH' ? 1.15 : 0;
    const topY = obs.height;
    const bl = proj(cx - hw, bottomY, zNear);
    const br = proj(cx + hw, bottomY, zNear);
    const tl = proj(cx - hw, topY, zNear);
    const tr = proj(cx + hw, topY, zNear);
    if (!bl || !br || !tl || !tr) return;

    // Legs for high barrier
    if (obs.kind === 'BARRIER_HIGH') {
      const gl = proj(cx - hw, 0, zNear);
      const gr = proj(cx + hw, 0, zNear);
      if (gl && gr) {
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = Math.max(2, bl.s * 0.1);
        ctx.beginPath();
        ctx.moveTo(gl.x, gl.y);
        ctx.lineTo(tl.x, tl.y);
        ctx.moveTo(gr.x, gr.y);
        ctx.lineTo(tr.x, tr.y);
        ctx.stroke();
      }
    }

    ctx.fillStyle = obs.color;
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = obs.accent;
    ctx.lineWidth = Math.max(1.5, bl.s * 0.08);
    ctx.stroke();
    return;
  }

  // 3D Extruded Train (roof + front face + optional ramp)
  const nbl = proj(cx - hw, 0, zNear);
  const nbr = proj(cx + hw, 0, zNear);
  const ntl = proj(cx - hw, obs.height, zNear);
  const ntr = proj(cx + hw, obs.height, zNear);
  const ftl = proj(cx - hw, obs.height, zFar);
  const ftr = proj(cx + hw, obs.height, zFar);
  if (!nbl || !nbr || !ntl || !ntr || !ftl || !ftr) return;

  // Roof deck
  ctx.fillStyle = obs.accent;
  ctx.beginPath();
  ctx.moveTo(ftl.x, ftl.y);
  ctx.lineTo(ftr.x, ftr.y);
  ctx.lineTo(ntr.x, ntr.y);
  ctx.lineTo(ntl.x, ntl.y);
  ctx.closePath();
  ctx.fill();

  // Front train face (or yellow climbable ramp!)
  if (obs.kind === 'TRAIN_RAMP') {
    const rbl = proj(cx - hw, 0, Math.max(-3.5, zNear - 3.6));
    const rbr = proj(cx + hw, 0, Math.max(-3.5, zNear - 3.6));
    if (rbl && rbr) {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(ntl.x, ntl.y);
      ctx.lineTo(ntr.x, ntr.y);
      ctx.lineTo(rbr.x, rbr.y);
      ctx.lineTo(rbl.x, rbl.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = obs.color;
    ctx.beginPath();
    ctx.moveTo(ntl.x, ntl.y);
    ctx.lineTo(ntr.x, ntr.y);
    ctx.lineTo(nbr.x, nbr.y);
    ctx.lineTo(nbl.x, nbl.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Windshield
    const wW = (ntr.x - ntl.x) * 0.72;
    const wH = (nbl.y - ntl.y) * 0.32;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(ntl.x + (ntr.x - ntl.x - wW) * 0.5, ntl.y + wH * 0.35, wW, wH);

    // Dual glowing headlights (brighter on moving trains!)
    const lightR = Math.max(2, (ntr.x - ntl.x) * 0.09);
    const lightY = nbl.y - (nbl.y - ntl.y) * 0.24;
    ctx.fillStyle = obs.kind === 'TRAIN_MOVING' ? '#fef08a' : '#e0f2fe';
    ctx.beginPath();
    ctx.arc(ntl.x + (ntr.x - ntl.x) * 0.24, lightY, lightR, 0, Math.PI * 2);
    ctx.arc(ntl.x + (ntr.x - ntl.x) * 0.76, lightY, lightR, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlayerAndMonster(ctx: CanvasRenderingContext2D, proj: ProjectorFn, state: RunnerState, t: number): void {
  // Shadow on ground
  const sh = proj(state.x * LANE_WIDTH, 0.02, 0);
  if (sh) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.ellipse(sh.x, sh.y, Math.max(10, sh.s * 0.45), Math.max(4, sh.s * 0.14), 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const p = proj(state.x * LANE_WIDTH, state.y, 0);
  if (p) {
    const unit = p.s * 0.48;
    const crouch = state.rollTimer > 0 ? 0.55 : 1;
    const stride = Math.sin(t * 0.018) * unit * 0.32;

    // Hoverboard deck underfoot
    if (state.powerups.hoverboard > 0) {
      ctx.fillStyle = '#00e5ff';
      ctx.shadowColor = '#00e5ff';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 2, unit * 1.15, unit * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Magnet pulsing aura
    if (state.powerups.magnet > 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y - unit * 1.3, unit * (1.45 + Math.sin(t * 0.01) * 0.18), 0, Math.PI * 2);
      ctx.stroke();
    }

    // Jetpack flames
    if (state.powerups.jetpack > 0) {
      ctx.fillStyle = '#ffbe0b';
      ctx.beginPath();
      ctx.moveTo(p.x - unit * 0.42, p.y - unit * 0.9);
      ctx.lineTo(p.x - unit * 0.22, p.y + unit * (0.4 + Math.random() * 0.4));
      ctx.lineTo(p.x - unit * 0.06, p.y - unit * 0.9);
      ctx.moveTo(p.x + unit * 0.06, p.y - unit * 0.9);
      ctx.lineTo(p.x + unit * 0.22, p.y + unit * (0.4 + Math.random() * 0.4));
      ctx.lineTo(p.x + unit * 0.42, p.y - unit * 0.9);
      ctx.fill();
    }

    // Legs
    ctx.strokeStyle = state.powerups.sneakers > 0 ? '#22f090' : '#e2e8f0';
    ctx.lineWidth = Math.max(4, unit * 0.28);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x - unit * 0.22, p.y - unit * 0.9 * crouch);
    ctx.lineTo(p.x - unit * 0.26, p.y - Math.max(0, stride));
    ctx.moveTo(p.x + unit * 0.22, p.y - unit * 0.9 * crouch);
    ctx.lineTo(p.x + unit * 0.26, p.y - Math.max(0, -stride));
    ctx.stroke();

    // Torso hoodie (vibrant GenX magenta-violet jacket)
    const jacketGrad = ctx.createLinearGradient(p.x - unit, p.y - unit * 2, p.x + unit, p.y - unit * 0.8);
    jacketGrad.addColorStop(0, '#ff2e93');
    jacketGrad.addColorStop(1, '#8b5cf6');
    ctx.fillStyle = state.invulnTimer > 0 && Math.floor(t / 70) % 2 === 0 ? '#ffffff' : jacketGrad;
    ctx.beginPath();
    ctx.roundRect(p.x - unit * 0.48, p.y - unit * 1.95 * crouch, unit * 0.96, unit * 1.15 * crouch, 8);
    ctx.fill();

    // Head + neon cap
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(p.x, p.y - unit * 2.35 * crouch, unit * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.arc(p.x, p.y - unit * 2.48 * crouch, unit * 0.39, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  // Chasing Monster right behind player when close!
  if (state.monsterDist < 4.5) {
    const m = proj(state.x * LANE_WIDTH * 0.92, 0, -Math.max(0.9, state.monsterDist * 1.25));
    if (m) {
      const mu = m.s * 0.62;
      const bob = Math.abs(Math.sin(t * 0.015)) * mu * 0.22;
      ctx.fillStyle = '#1a061f';
      ctx.strokeStyle = '#ff2e93';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(m.x, m.y - mu * 1.35 - bob, mu * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glowing crimson monster eyes
      ctx.fillStyle = '#ff2e63';
      ctx.shadowColor = '#ff2e63';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(m.x - mu * 0.28, m.y - mu * 1.5 - bob, Math.max(3, mu * 0.14), 0, Math.PI * 2);
      ctx.arc(m.x + mu * 0.28, m.y - mu * 1.5 - bob, Math.max(3, mu * 0.14), 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
}

export function renderRunnerFrame(ctx: CanvasRenderingContext2D, w: number, h: number, state: RunnerState, nowMs: number): void {
  const shakeX = state.shakeTimer > 0 ? (Math.random() - 0.5) * 14 : 0;
  const shakeY = state.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;
  const camX = state.x * LANE_WIDTH * 0.55;
  const camY = 4.6 + state.y * 0.62;
  const proj = makeRunnerProjector(w, h, camX, camY, shakeX, shakeY);

  drawRunnerSkyAndCity(ctx, w, h, nowMs);
  drawRunnerTracks(ctx, proj, state.trackOffset);

  // Back-to-front painter's sort for obstacles
  const sortedObs = [...state.obstacles].sort((a, b) => b.z + b.length - (a.z + a.length));
  for (const obs of sortedObs) {
    drawObstacle(ctx, proj, obs);
  }

  // Spinning 3D gold coins
  const spin = Math.abs(Math.cos(nowMs * 0.008));
  for (const c of state.coinsList) {
    if (c.collected || c.z < -2 || c.z > 135) continue;
    const p = proj(c.x * LANE_WIDTH, c.y, c.z);
    if (!p) continue;
    const r = Math.max(3, p.s * 0.28);
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = Math.max(1, r * 0.16);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, Math.max(2, r * Math.max(0.32, spin)), r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Power-ups
  for (const item of state.powerupItems) {
    if (item.collected || item.z < -2 || item.z > 135) continue;
    const hoverY = item.y + Math.sin(nowMs * 0.006 + item.id) * 0.25;
    const p = proj(item.lane * LANE_WIDTH, hoverY, item.z);
    if (!p) continue;
    const meta = POWERUP_META[item.kind];
    const r = Math.max(8, p.s * 0.44);
    ctx.fillStyle = meta.color;
    ctx.shadowColor = meta.color;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.max(10, Math.round(r * 0.95))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(meta.glyph, p.x, p.y + 1);
  }

  // Player + Chasing Monster
  drawPlayerAndMonster(ctx, proj, state, nowMs);

  // Particles
  for (const pt of state.particles) {
    const p = proj(pt.x * LANE_WIDTH, pt.y, pt.z);
    if (!p) continue;
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Monster danger red vignette when close
  if (state.monsterWarning && state.phase === 'RUNNING') {
    const pulse = 0.16 + Math.sin(nowMs * 0.012) * 0.08;
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.28, w * 0.5, h * 0.5, h * 0.72);
    vig.addColorStop(0, 'rgba(255, 30, 86, 0)');
    vig.addColorStop(1, `rgba(255, 30, 86, ${pulse.toFixed(2)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}
