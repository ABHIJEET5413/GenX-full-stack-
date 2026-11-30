export interface StarDot { x: number; y: number; speed: number; size: number; alpha: number; }
export interface LaserBolt { x: number; y: number; vx: number; vy: number; enemy: boolean; dmg: number; color: string; }
export interface SpaceEnemy {
  id: number;
  kind: 'DRONE' | 'INTERCEPTOR' | 'BOSS';
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  radius: number;
  fireCd: number;
  phase: number;
}
export interface SpacePickup { x: number; y: number; vy: number; kind: 'WEAPON' | 'SHIELD' | 'COIN'; }
export interface SpaceSpark { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number; }

export interface VoidState {
  w: number;
  h: number;
  px: number;
  py: number;
  targetX: number | null;
  targetY: number | null;
  tilt: number;
  hp: number;
  maxHp: number;
  weaponLvl: number;
  novaCharges: number;
  invuln: number;
  shake: number;
  score: number;
  coins: number;
  wave: number;
  kills: number;
  fireCd: number;
  spawnTimer: number;
  bossActive: boolean;
  stars: StarDot[];
  bolts: LaserBolt[];
  enemies: SpaceEnemy[];
  pickups: SpacePickup[];
  sparks: SpaceSpark[];
  nextId: number;
  elapsedMs: number;
}

export interface VoidCallbacks {
  onLaser?: () => void;
  onExplosion?: () => void;
  onPickup?: () => void;
  onHit?: () => void;
  onGameOver?: () => void;
}

export function createVoidState(w: number, h: number): VoidState {
  const stars: StarDot[] = [];
  for (let i = 0; i < 95; i += 1) {
    stars.push({
      x: Math.random() * w,
      y: Math.random() * h,
      speed: 28 + Math.random() * 140,
      size: 0.9 + Math.random() * 2.1,
      alpha: 0.35 + Math.random() * 0.65,
    });
  }
  return {
    w,
    h,
    px: w / 2,
    py: h * 0.82,
    targetX: null,
    targetY: null,
    tilt: 0,
    hp: 4,
    maxHp: 4,
    weaponLvl: 1,
    novaCharges: 1,
    invuln: 0,
    shake: 0,
    score: 0,
    coins: 0,
    wave: 1,
    kills: 0,
    fireCd: 0,
    spawnTimer: 0.5,
    bossActive: false,
    stars,
    bolts: [],
    enemies: [
      { id: 1, kind: 'DRONE', x: w * 0.28, y: 120, vx: 35, vy: 55, hp: 2, maxHp: 2, radius: 18, fireCd: 1.8, phase: 0 },
      { id: 2, kind: 'INTERCEPTOR', x: w * 0.5, y: 95, vx: -25, vy: 48, hp: 3, maxHp: 3, radius: 24, fireCd: 1.5, phase: 1.2 },
      { id: 3, kind: 'DRONE', x: w * 0.72, y: 120, vx: -35, vy: 55, hp: 2, maxHp: 2, radius: 18, fireCd: 2.0, phase: 2.4 },
    ],
    pickups: [],
    sparks: [],
    nextId: 10,
    elapsedMs: 0,
  };
}

function addSparks(st: VoidState, x: number, y: number, color: string, count: number): void {
  for (let i = 0; i < count; i += 1) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 45 + Math.random() * 220;
    st.sparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0.45, maxLife: 0.45, color, size: 2 + Math.random() * 3 });
  }
  if (st.sparks.length > 260) st.sparks.splice(0, st.sparks.length - 260);
}

export function triggerNovaBomb(st: VoidState, cb?: VoidCallbacks): boolean {
  if (st.novaCharges <= 0) return false;
  st.novaCharges -= 1;
  st.shake = 0.5;
  st.bolts = st.bolts.filter((b) => !b.enemy);
  addSparks(st, st.px, st.py, '#38bdf8', 42);
  for (const e of st.enemies) {
    e.hp -= e.kind === 'BOSS' ? 14 : 99;
    addSparks(st, e.x, e.y, '#f472b6', 14);
  }
  cb?.onExplosion?.();
  return true;
}

export function stepVoidState(
  st: VoidState,
  dt: number,
  keys: { left: boolean; right: boolean; up: boolean; down: boolean },
  cb?: VoidCallbacks,
): boolean {
  const safeDt = Math.min(dt, 0.05);
  st.elapsedMs += safeDt * 1000;
  if (st.invuln > 0) st.invuln = Math.max(0, st.invuln - safeDt);
  if (st.shake > 0) st.shake = Math.max(0, st.shake - safeDt * 2.2);

  // Scroll parallax starfield
  for (const s of st.stars) {
    s.y += s.speed * safeDt;
    if (s.y > st.h) { s.y = -4; s.x = Math.random() * st.w; }
  }

  // Player movement (keyboard or smooth pointer tracking)
  const prevX = st.px;
  const moveSpd = 460;
  if (keys.left) { st.px -= moveSpd * safeDt; st.targetX = null; }
  if (keys.right) { st.px += moveSpd * safeDt; st.targetX = null; }
  if (keys.up) { st.py -= moveSpd * safeDt; st.targetY = null; }
  if (keys.down) { st.py += moveSpd * safeDt; st.targetY = null; }
  if (st.targetX !== null && st.targetY !== null) {
    st.px += (st.targetX - st.px) * Math.min(1, safeDt * 14);
    st.py += (st.targetY - st.py) * Math.min(1, safeDt * 14);
  }
  st.px = Math.max(30, Math.min(st.w - 30, st.px));
  st.py = Math.max(st.h * 0.25, Math.min(st.h - 42, st.py));
  st.tilt += (Math.max(-0.4, Math.min(0.4, (st.px - prevX) * 0.05)) - st.tilt) * Math.min(1, safeDt * 12);

  // Auto plasma fire
  st.fireCd -= safeDt;
  if (st.fireCd <= 0) {
    st.fireCd = st.weaponLvl >= 3 ? 0.13 : 0.17;
    if (st.weaponLvl === 1) {
      st.bolts.push({ x: st.px - 10, y: st.py - 18, vx: 0, vy: -760, enemy: false, dmg: 1, color: '#22d3ee' });
      st.bolts.push({ x: st.px + 10, y: st.py - 18, vx: 0, vy: -760, enemy: false, dmg: 1, color: '#22d3ee' });
    } else if (st.weaponLvl === 2) {
      st.bolts.push({ x: st.px, y: st.py - 22, vx: 0, vy: -820, enemy: false, dmg: 1.3, color: '#38bdf8' });
      st.bolts.push({ x: st.px - 14, y: st.py - 12, vx: -95, vy: -760, enemy: false, dmg: 1, color: '#a855f7' });
      st.bolts.push({ x: st.px + 14, y: st.py - 12, vx: 95, vy: -760, enemy: false, dmg: 1, color: '#a855f7' });
    } else {
      for (const vx of [-170, -65, 65, 170]) {
        st.bolts.push({ x: st.px, y: st.py - 20, vx, vy: -840, enemy: false, dmg: 1.4, color: '#f472b6' });
      }
    }
    cb?.onLaser?.();
  }

  // Wave & Boss Spawning
  st.wave = 1 + Math.floor(st.kills / 12);
  const hasBoss = st.enemies.some((e) => e.kind === 'BOSS');
  st.bossActive = hasBoss;
  st.spawnTimer -= safeDt;
  if (st.spawnTimer <= 0 && !hasBoss) {
    if (st.wave % 3 === 0 && st.kills > 0 && st.kills % 12 === 0 && st.enemies.length < 3) {
      const hp = 28 + st.wave * 8;
      st.enemies.push({
        id: st.nextId++,
        kind: 'BOSS',
        x: st.w / 2,
        y: -70,
        vx: 110,
        vy: 65,
        hp,
        maxHp: hp,
        radius: 52,
        fireCd: 1.1,
        phase: 0,
      });
      st.spawnTimer = 2.5;
    } else {
      const isHeavy = Math.random() < 0.25 + st.wave * 0.04;
      const hp = isHeavy ? 3 + Math.floor(st.wave / 2) : 1 + Math.floor(st.wave / 4);
      st.enemies.push({
        id: st.nextId++,
        kind: isHeavy ? 'INTERCEPTOR' : 'DRONE',
        x: 48 + Math.random() * (st.w - 96),
        y: -36,
        vx: (Math.random() - 0.5) * 90,
        vy: isHeavy ? 95 + st.wave * 6 : 145 + st.wave * 9,
        hp,
        maxHp: hp,
        radius: isHeavy ? 24 : 17,
        fireCd: isHeavy ? 1.4 : 2.1,
        phase: Math.random() * 6.28,
      });
      st.spawnTimer = Math.max(0.32, 0.92 - st.wave * 0.05);
    }
  }

  // Update bolts
  for (let i = st.bolts.length - 1; i >= 0; i -= 1) {
    const b = st.bolts[i]!;
    b.x += b.vx * safeDt;
    b.y += b.vy * safeDt;
    if (b.y < -30 || b.y > st.h + 30 || b.x < -30 || b.x > st.w + 30) {
      st.bolts.splice(i, 1);
      continue;
    }
    if (b.enemy) {
      if (st.invuln <= 0 && Math.hypot(b.x - st.px, b.y - st.py) < 22) {
        st.bolts.splice(i, 1);
        st.hp -= 1;
        st.invuln = 1.3;
        st.shake = 0.55;
        addSparks(st, st.px, st.py, '#fb7185', 22);
        cb?.onHit?.();
        if (st.hp <= 0) { cb?.onGameOver?.(); return true; }
      }
    } else {
      for (const e of st.enemies) {
        if (Math.hypot(b.x - e.x, b.y - e.y) < e.radius + 6) {
          e.hp -= b.dmg;
          addSparks(st, b.x, b.y, b.color, 4);
          st.bolts.splice(i, 1);
          break;
        }
      }
    }
  }

  // Update enemies
  for (let i = st.enemies.length - 1; i >= 0; i -= 1) {
    const e = st.enemies[i]!;
    e.phase += safeDt * 3;
    if (e.kind === 'BOSS') {
      if (e.y < st.h * 0.2) e.y += e.vy * safeDt;
      else {
        e.x += e.vx * safeDt;
        if (e.x < 85 || e.x > st.w - 85) e.vx *= -1;
      }
      e.fireCd -= safeDt;
      if (e.fireCd <= 0) {
        e.fireCd = 0.95;
        for (const a of [-0.55, -0.25, 0, 0.25, 0.55]) {
          st.bolts.push({ x: e.x, y: e.y + 34, vx: Math.sin(a) * 280, vy: Math.cos(a) * 290, enemy: true, dmg: 1, color: '#fb7185' });
        }
      }
    } else {
      e.x += (e.vx + Math.sin(e.phase) * 55) * safeDt;
      e.x = Math.max(28, Math.min(st.w - 28, e.x));
      e.y += e.vy * safeDt;
      e.fireCd -= safeDt;
      if (e.fireCd <= 0 && e.y > 40 && e.y < st.h * 0.65) {
        e.fireCd = e.kind === 'INTERCEPTOR' ? 1.55 : 2.3;
        const dx = st.px - e.x;
        const dy = st.py - e.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        st.bolts.push({ x: e.x, y: e.y + 14, vx: (dx / len) * 260, vy: (dy / len) * 260, enemy: true, dmg: 1, color: '#f97316' });
      }
    }

    if (e.hp <= 0) {
      st.kills += 1;
      st.score += e.kind === 'BOSS' ? 1500 : e.kind === 'INTERCEPTOR' ? 220 : 100;
      addSparks(st, e.x, e.y, e.kind === 'BOSS' ? '#fde047' : '#f43f5e', e.kind === 'BOSS' ? 44 : 16);
      if (e.kind === 'BOSS') {
        st.shake = 0.7;
        st.novaCharges = Math.min(3, st.novaCharges + 1);
        st.pickups.push({ x: e.x - 24, y: e.y, vy: 90, kind: 'WEAPON' });
        st.pickups.push({ x: e.x + 24, y: e.y, vy: 90, kind: 'SHIELD' });
      } else if (Math.random() < 0.28) {
        const r = Math.random();
        st.pickups.push({ x: e.x, y: e.y, vy: 110, kind: r < 0.22 ? 'WEAPON' : r < 0.4 ? 'SHIELD' : 'COIN' });
      }
      cb?.onExplosion?.();
      st.enemies.splice(i, 1);
      continue;
    }

    if (st.invuln <= 0 && Math.hypot(e.x - st.px, e.y - st.py) < e.radius + 18) {
      st.hp -= 1;
      st.invuln = 1.3;
      st.shake = 0.6;
      addSparks(st, st.px, st.py, '#fb7185', 22);
      if (e.kind !== 'BOSS') st.enemies.splice(i, 1);
      cb?.onHit?.();
      if (st.hp <= 0) { cb?.onGameOver?.(); return true; }
      continue;
    }

    if (e.y > st.h + 60) st.enemies.splice(i, 1);
  }

  // Pickups
  for (let i = st.pickups.length - 1; i >= 0; i -= 1) {
    const p = st.pickups[i]!;
    p.y += p.vy * safeDt;
    if (Math.hypot(p.x - st.px, p.y - st.py) < 34) {
      if (p.kind === 'COIN') { st.coins += 3; st.score += 75; }
      else if (p.kind === 'SHIELD') { st.hp = Math.min(st.maxHp, st.hp + 1); st.score += 120; }
      else { st.weaponLvl = Math.min(3, st.weaponLvl + 1); st.score += 200; }
      addSparks(st, p.x, p.y, '#fde047', 12);
      cb?.onPickup?.();
      st.pickups.splice(i, 1);
      continue;
    }
    if (p.y > st.h + 30) st.pickups.splice(i, 1);
  }

  for (let i = st.sparks.length - 1; i >= 0; i -= 1) {
    const sp = st.sparks[i]!;
    sp.life -= safeDt;
    sp.x += sp.vx * safeDt;
    sp.y += sp.vy * safeDt;
    if (sp.life <= 0) st.sparks.splice(i, 1);
  }

  return false;
}
