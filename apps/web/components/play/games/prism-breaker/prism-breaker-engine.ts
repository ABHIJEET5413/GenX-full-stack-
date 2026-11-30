export interface PrismBrick { x: number; y: number; w: number; h: number; hp: number; maxHp: number; color: string; }
export interface PrismBall { x: number; y: number; vx: number; vy: number; r: number; pierce: number; trail: Array<{ x: number; y: number }>; }
export interface PrismCapsule { x: number; y: number; vy: number; kind: 'MULTI' | 'WIDE' | 'LASER' | 'PIERCE' | 'LIFE'; }
export interface PrismLaser { x: number; y: number; vy: number; }
export interface PrismShard { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number; }

export interface PrismState {
  w: number;
  h: number;
  padX: number;
  padW: number;
  padBaseW: number;
  wideTimer: number;
  laserTimer: number;
  laserCd: number;
  lives: number;
  stage: number;
  score: number;
  coins: number;
  combo: number;
  maxCombo: number;
  shake: number;
  elapsedMs: number;
  bricks: PrismBrick[];
  balls: PrismBall[];
  capsules: PrismCapsule[];
  lasers: PrismLaser[];
  shards: PrismShard[];
}

export interface PrismCallbacks {
  onHit?: (combo: number) => void;
  onPowerup?: () => void;
  onLaser?: () => void;
  onLifeLost?: () => void;
  onGameOver?: () => void;
}

const ROW_COLORS = ['#fb7185', '#f59e0b', '#facc15', '#34d399', '#38bdf8', '#a855f7'];

function buildStageBricks(w: number, stage: number): PrismBrick[] {
  const cols = 10;
  const marginX = Math.max(36, w * 0.1);
  const gap = 8;
  const bw = (w - marginX * 2 - gap * (cols - 1)) / cols;
  const bh = 24;
  const rows = 5 + Math.min(2, Math.floor((stage - 1) / 2));
  const list: PrismBrick[] = [];

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      // Hand-crafted geometric stage silhouettes
      const pat = (stage - 1) % 4;
      if (pat === 1 && Math.abs(c - 4.5) + Math.abs(r - 2.5) > 5.2) continue;
      if (pat === 2 && (c === 4 || c === 5) && r > 0 && r < rows - 1) continue;
      if (pat === 3 && (r + c) % 2 === 1 && r > 1) continue;

      const hp = r === 0 ? Math.min(3, 1 + Math.floor(stage / 2)) : r === 1 && stage >= 2 ? 2 : 1;
      list.push({
        x: marginX + c * (bw + gap),
        y: 94 + r * (bh + gap),
        w: bw,
        h: bh,
        hp,
        maxHp: hp,
        color: ROW_COLORS[r % ROW_COLORS.length]!,
      });
    }
  }
  return list;
}

function makeBall(x: number, y: number, vx: number, vy: number): PrismBall {
  return { x, y, vx, vy, r: 8.5, pierce: 0, trail: [] };
}

export function createPrismState(w: number, h: number): PrismState {
  const padBaseW = Math.min(156, Math.max(106, w * 0.14));
  return {
    w,
    h,
    padX: w / 2,
    padW: padBaseW,
    padBaseW,
    wideTimer: 0,
    laserTimer: 0,
    laserCd: 0,
    lives: 3,
    stage: 1,
    score: 0,
    coins: 0,
    combo: 0,
    maxCombo: 1,
    shake: 0,
    elapsedMs: 0,
    bricks: buildStageBricks(w, 1),
    balls: [makeBall(w / 2, h - 92, 240, -440)],
    capsules: [],
    lasers: [],
    shards: [],
  };
}

function shatterBrick(st: PrismState, b: PrismBrick, cb?: PrismCallbacks): void {
  st.combo += 1;
  st.maxCombo = Math.max(st.maxCombo, st.combo);
  st.score += (65 + b.maxHp * 35) * Math.min(8, 1 + Math.floor(st.combo / 4));
  st.coins += b.maxHp;
  for (let k = 0; k < 10; k += 1) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 60 + Math.random() * 190;
    st.shards.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0.45, color: b.color, size: 3 + Math.random() * 3.5 });
  }
  if (Math.random() < 0.22) {
    const kinds: PrismCapsule['kind'][] = ['MULTI', 'WIDE', 'LASER', 'PIERCE', 'LIFE'];
    st.capsules.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, vy: 195, kind: kinds[Math.floor(Math.random() * kinds.length)]! });
  }
  cb?.onHit?.(st.combo);
}

export function stepPrismState(
  st: PrismState,
  dt: number,
  keys: { left: boolean; right: boolean },
  cb?: PrismCallbacks,
): void {
  const safeDt = Math.min(dt, 0.04);
  st.elapsedMs += safeDt * 1000;
  if (st.shake > 0) st.shake = Math.max(0, st.shake - safeDt * 2.5);
  if (st.wideTimer > 0) st.wideTimer = Math.max(0, st.wideTimer - safeDt);
  if (st.laserTimer > 0) st.laserTimer = Math.max(0, st.laserTimer - safeDt);
  st.padW = st.wideTimer > 0 ? st.padBaseW * 1.45 : st.padBaseW;

  const padSpeed = 680;
  if (keys.left) st.padX -= padSpeed * safeDt;
  if (keys.right) st.padX += padSpeed * safeDt;
  st.padX = Math.max(st.padW / 2 + 12, Math.min(st.w - st.padW / 2 - 12, st.padX));
  const padY = st.h - 54;

  // Auto-fire paddle lasers while LASER power-up is active
  if (st.laserTimer > 0) {
    st.laserCd -= safeDt;
    if (st.laserCd <= 0) {
      st.laserCd = 0.28;
      st.lasers.push({ x: st.padX - st.padW * 0.36, y: padY - 12, vy: -760 });
      st.lasers.push({ x: st.padX + st.padW * 0.36, y: padY - 12, vy: -760 });
      cb?.onLaser?.();
    }
  }

  for (let i = st.lasers.length - 1; i >= 0; i -= 1) {
    const l = st.lasers[i]!;
    l.y += l.vy * safeDt;
    if (l.y < 0) { st.lasers.splice(i, 1); continue; }
    for (let j = st.bricks.length - 1; j >= 0; j -= 1) {
      const b = st.bricks[j]!;
      if (l.x >= b.x && l.x <= b.x + b.w && l.y >= b.y && l.y <= b.y + b.h) {
        b.hp -= 1;
        if (b.hp <= 0) { shatterBrick(st, b, cb); st.bricks.splice(j, 1); }
        st.lasers.splice(i, 1);
        break;
      }
    }
  }

  // Update balls
  for (let i = st.balls.length - 1; i >= 0; i -= 1) {
    const ball = st.balls[i]!;
    if (ball.pierce > 0) ball.pierce = Math.max(0, ball.pierce - safeDt);
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 10) ball.trail.shift();

    ball.x += ball.vx * safeDt;
    ball.y += ball.vy * safeDt;
    if (ball.x - ball.r < 10) { ball.x = 10 + ball.r; ball.vx = Math.abs(ball.vx); }
    if (ball.x + ball.r > st.w - 10) { ball.x = st.w - 10 - ball.r; ball.vx = -Math.abs(ball.vx); }
    if (ball.y - ball.r < 56) { ball.y = 56 + ball.r; ball.vy = Math.abs(ball.vy); }

    // Paddle bounce with spin angle
    if (ball.vy > 0 && ball.y + ball.r >= padY && ball.y - ball.r <= padY + 16 && Math.abs(ball.x - st.padX) <= st.padW / 2 + ball.r) {
      const rel = Math.max(-1, Math.min(1, (ball.x - st.padX) / (st.padW / 2)));
      const spd = Math.min(720, Math.hypot(ball.vx, ball.vy) * 1.015);
      const ang = rel * 1.12;
      ball.vx = Math.sin(ang) * spd;
      ball.vy = -Math.cos(ang) * spd;
      ball.y = padY - ball.r - 1;
      st.combo = 0;
      cb?.onHit?.(0);
    }

    // Brick collisions
    for (let j = st.bricks.length - 1; j >= 0; j -= 1) {
      const b = st.bricks[j]!;
      const cx = Math.max(b.x, Math.min(ball.x, b.x + b.w));
      const cy = Math.max(b.y, Math.min(ball.y, b.y + b.h));
      const dx = ball.x - cx;
      const dy = ball.y - cy;
      if (dx * dx + dy * dy <= ball.r * ball.r) {
        if (ball.pierce <= 0) {
          if (Math.abs(dx) > Math.abs(dy)) ball.vx *= -1;
          else ball.vy *= -1;
        }
        b.hp -= ball.pierce > 0 ? 3 : 1;
        if (b.hp <= 0) {
          shatterBrick(st, b, cb);
          st.bricks.splice(j, 1);
        } else {
          cb?.onHit?.(st.combo);
        }
        st.shake = 0.2;
        break;
      }
    }

    if (ball.y > st.h + 24) st.balls.splice(i, 1);
  }

  // Handle ball lost
  if (st.balls.length === 0) {
    st.lives -= 1;
    st.combo = 0;
    st.shake = 0.55;
    cb?.onLifeLost?.();
    if (st.lives <= 0) {
      cb?.onGameOver?.();
      return;
    }
    st.balls.push(makeBall(st.padX, padY - 18, 220 * (Math.random() < 0.5 ? -1 : 1), -450));
  }

  // Capsules
  for (let i = st.capsules.length - 1; i >= 0; i -= 1) {
    const cap = st.capsules[i]!;
    cap.y += cap.vy * safeDt;
    if (cap.y >= padY - 12 && cap.y <= padY + 22 && Math.abs(cap.x - st.padX) <= st.padW / 2 + 16) {
      if (cap.kind === 'WIDE') st.wideTimer = 12;
      else if (cap.kind === 'LASER') st.laserTimer = 9;
      else if (cap.kind === 'LIFE') st.lives = Math.min(5, st.lives + 1);
      else if (cap.kind === 'PIERCE') st.balls.forEach((b) => { b.pierce = 8; });
      else if (cap.kind === 'MULTI' && st.balls.length < 9) {
        const src = st.balls[0];
        if (src) {
          st.balls.push(makeBall(src.x, src.y, src.vx * 0.8 + 160, -Math.abs(src.vy)));
          st.balls.push(makeBall(src.x, src.y, src.vx * 0.8 - 160, -Math.abs(src.vy)));
        }
      }
      st.score += 125;
      cb?.onPowerup?.();
      st.capsules.splice(i, 1);
      continue;
    }
    if (cap.y > st.h + 24) st.capsules.splice(i, 1);
  }

  // Stage Clear!
  if (st.bricks.length === 0) {
    st.stage += 1;
    st.score += 600 * st.stage;
    st.coins += 10;
    st.bricks = buildStageBricks(st.w, st.stage);
    st.balls = [makeBall(st.padX, padY - 18, 250, -(460 + Math.min(180, st.stage * 28)))];
    cb?.onPowerup?.();
  }

  for (let i = st.shards.length - 1; i >= 0; i -= 1) {
    const sh = st.shards[i]!;
    sh.life -= safeDt;
    sh.x += sh.vx * safeDt;
    sh.y += sh.vy * safeDt;
    sh.vy += 320 * safeDt;
    if (sh.life <= 0) st.shards.splice(i, 1);
  }
}

export function drawPrismScene(ctx: CanvasRenderingContext2D, st: PrismState): void {
  ctx.save();
  if (st.shake > 0.01) ctx.translate((Math.random() - 0.5) * st.shake * 14, (Math.random() - 0.5) * st.shake * 14);
  const bg = ctx.createLinearGradient(0, 0, st.w, st.h);
  bg.addColorStop(0, '#04121f');
  bg.addColorStop(0.55, '#0b1029');
  bg.addColorStop(1, '#1d0a2a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, st.w, st.h);

  // Subtle neon grid lines
  ctx.strokeStyle = 'rgba(56,189,248,0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x < st.w; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, st.h); ctx.stroke(); }
  for (let y = 0; y < st.h; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(st.w, y); ctx.stroke(); }

  // Bricks with crystalline top bevel highlight
  for (const b of st.bricks) {
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(b.x + 3, b.y + 3, b.w - 6, 6);
    if (b.hp > 1) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  for (const cap of st.capsules) {
    ctx.fillStyle = cap.kind === 'MULTI' ? '#38bdf8' : cap.kind === 'LASER' ? '#f43f5e' : cap.kind === 'PIERCE' ? '#f59e0b' : '#34d399';
    ctx.beginPath();
    ctx.roundRect(cap.x - 24, cap.y - 10, 48, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.font = '900 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(cap.kind, cap.x, cap.y + 3.5);
  }

  for (const l of st.lasers) {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(l.x - 2, l.y - 12, 4, 20);
  }

  // Paddle
  const padY = st.h - 54;
  const pGrad = ctx.createLinearGradient(st.padX - st.padW / 2, padY, st.padX + st.padW / 2, padY);
  pGrad.addColorStop(0, '#0ea5e9');
  pGrad.addColorStop(0.5, '#e0f2fe');
  pGrad.addColorStop(1, '#8b5cf6');
  ctx.fillStyle = pGrad;
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.roundRect(st.padX - st.padW / 2, padY, st.padW, 15, 8);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Balls + glowing motion trails
  for (const ball of st.balls) {
    ball.trail.forEach((pt, idx) => {
      ctx.fillStyle = ball.pierce > 0 ? `rgba(250,204,21,${(idx / 10) * 0.45})` : `rgba(56,189,248,${(idx / 10) * 0.45})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, ball.r * (idx / 10), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = ball.pierce > 0 ? '#fde047' : '#ffffff';
    ctx.shadowColor = ball.pierce > 0 ? '#f59e0b' : '#38bdf8';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  for (const sh of st.shards) {
    ctx.globalAlpha = Math.max(0, sh.life / 0.45);
    ctx.fillStyle = sh.color;
    ctx.fillRect(sh.x, sh.y, sh.size, sh.size);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}
