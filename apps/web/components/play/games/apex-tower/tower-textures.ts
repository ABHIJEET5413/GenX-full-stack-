import * as THREE from 'three';
import type { BlockSkinId } from './tower-types';

interface FacadePalette {
  wallBase: string;
  wallAccent: string;
  trim: string;
  frame: string;
  glassDark: string;
  glassWarm: string;
  glassCool: string;
  cornice: string;
  columns: number;
  rows: number;
  arched?: boolean;
  terrace?: boolean;
}

export const FACADE_PALETTES: Record<BlockSkinId, FacadePalette> = {
  LOBBY: {
    wallBase: '#4b3f39',
    wallAccent: '#382f2a',
    trim: '#d4a359',
    frame: '#26201d',
    glassDark: '#2c3d55',
    glassWarm: '#ffd27d',
    glassCool: '#9ec5e6',
    cornice: '#c9b8a3',
    columns: 3,
    rows: 1,
    arched: true,
  },
  TERRACOTTA: {
    wallBase: '#c96b4b',
    wallAccent: '#b5593c',
    trim: '#efe3cf',
    frame: '#323a46',
    glassDark: '#26384d',
    glassWarm: '#ffe09b',
    glassCool: '#8ec5e8',
    cornice: '#e8dcc8',
    columns: 3,
    rows: 2,
  },
  HARBOR: {
    wallBase: '#456a8c',
    wallAccent: '#395a78',
    trim: '#e4ebf2',
    frame: '#1f2c3a',
    glassDark: '#1f3347',
    glassWarm: '#ffd68a',
    glassCool: '#a7dcf2',
    cornice: '#d9e2ec',
    columns: 4,
    rows: 2,
  },
  SANDSTONE: {
    wallBase: '#d6ae7a',
    wallAccent: '#c49a66',
    trim: '#f7efe1',
    frame: '#42362c',
    glassDark: '#2e3e52',
    glassWarm: '#ffe6a8',
    glassCool: '#9cd0eb',
    cornice: '#f2e8d5',
    columns: 3,
    rows: 2,
  },
  SAGE: {
    wallBase: '#698f80',
    wallAccent: '#587c6e',
    trim: '#edf2ec',
    frame: '#293732',
    glassDark: '#25393b',
    glassWarm: '#ffdf96',
    glassCool: '#a4d9d1',
    cornice: '#dfe8e2',
    columns: 3,
    rows: 2,
  },
  BRASS: {
    wallBase: '#574c66',
    wallAccent: '#473d54',
    trim: '#dfb46a',
    frame: '#221d2b',
    glassDark: '#242d47',
    glassWarm: '#ffda85',
    glassCool: '#9fb8e8',
    cornice: '#d6c6b2',
    columns: 4,
    rows: 2,
  },
  TERRACE: {
    wallBase: '#2c3d52',
    wallAccent: '#223142',
    trim: '#f0be65',
    frame: '#182330',
    glassDark: '#1b3852',
    glassWarm: '#ffe299',
    glassCool: '#7ed3f2',
    cornice: '#f0e6d2',
    columns: 5,
    rows: 1,
    terrace: true,
  },
};

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

function createFacadeTexture(skin: BlockSkinId): THREE.CanvasTexture {
  const p = FACADE_PALETTES[skin];
  const [canvas, ctx] = makeCanvas(512, 320);

  // Base architectural wall gradient (slightly darker near top cornice shadow)
  const bg = ctx.createLinearGradient(0, 0, 0, 320);
  bg.addColorStop(0, p.wallAccent);
  bg.addColorStop(0.18, p.wallBase);
  bg.addColorStop(0.88, p.wallBase);
  bg.addColorStop(1, p.wallAccent);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 320);

  // Subtle horizontal stone / masonry courses
  ctx.strokeStyle = 'rgba(18, 22, 30, 0.11)';
  ctx.lineWidth = 2;
  for (let y = 24; y < 320; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Top & bottom architectural trim bands
  ctx.fillStyle = p.trim;
  ctx.fillRect(0, 0, 512, 16);
  ctx.fillRect(0, 304, 512, 16);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(0, 16, 512, 8);

  // Vertical side pilasters
  ctx.fillStyle = p.wallAccent;
  ctx.fillRect(0, 16, 26, 288);
  ctx.fillRect(486, 16, 26, 288);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(26, 16, 4, 288);
  ctx.fillRect(482, 16, 4, 288);

  // Window bays
  const padX = 44;
  const padY = p.terrace ? 40 : 38;
  const areaW = 512 - padX * 2;
  const areaH = 320 - padY * 2;
  const gapX = p.terrace ? 12 : 22;
  const gapY = 24;
  const winW = (areaW - gapX * (p.columns - 1)) / p.columns;
  const winH = (areaH - gapY * (p.rows - 1)) / p.rows;

  let seed = skin.charCodeAt(0) * 19 + skin.charCodeAt(1) * 7;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let r = 0; r < p.rows; r += 1) {
    for (let c = 0; c < p.columns; c += 1) {
      const x = padX + c * (winW + gapX);
      const y = padY + r * (winH + gapY);

      // Recessed outer frame + top shadow
      ctx.fillStyle = p.frame;
      if (p.arched) {
        ctx.beginPath();
        ctx.roundRect(x - 5, y - 5, winW + 10, winH + 10, [winW * 0.45, winW * 0.45, 4, 4]);
        ctx.fill();
      } else {
        ctx.fillRect(x - 5, y - 5, winW + 10, winH + 10);
      }

      // Window interior glass fill (warm lit vs reflective cool panes)
      const roll = nextRand();
      const glassGrad = ctx.createLinearGradient(x, y, x, y + winH);
      if (p.terrace || p.arched || roll > 0.36) {
        glassGrad.addColorStop(0, p.glassWarm);
        glassGrad.addColorStop(0.55, '#f4b860');
        glassGrad.addColorStop(1, '#c97e38');
      } else if (roll > 0.14) {
        glassGrad.addColorStop(0, p.glassCool);
        glassGrad.addColorStop(1, p.glassDark);
      } else {
        glassGrad.addColorStop(0, p.glassDark);
        glassGrad.addColorStop(1, '#141d2b');
      }

      ctx.save();
      ctx.beginPath();
      if (p.arched) {
        ctx.roundRect(x, y, winW, winH, [winW * 0.42, winW * 0.42, 2, 2]);
      } else {
        ctx.rect(x, y, winW, winH);
      }
      ctx.clip();
      ctx.fillStyle = glassGrad;
      ctx.fillRect(x, y, winW, winH);

      // Diagonal crisp glass sky specular reflection
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.beginPath();
      ctx.moveTo(x + winW * 0.12, y);
      ctx.lineTo(x + winW * 0.46, y);
      ctx.lineTo(x + winW * 0.14, y + winH);
      ctx.lineTo(x - winW * 0.12, y + winH);
      ctx.closePath();
      ctx.fill();

      // Interior blinds / transom mullions
      ctx.fillStyle = p.frame;
      ctx.fillRect(x + winW * 0.5 - 2, y, 4, winH);
      ctx.fillRect(x, y + winH * 0.42, winW, 4);
      ctx.restore();

      // Projecting bright sill bar beneath each window
      ctx.fillStyle = p.trim;
      ctx.fillRect(x - 8, y + winH + 3, winW + 16, 8);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(x - 6, y + winH + 11, winW + 12, 4);
    }
  }

  return finalizeTexture(canvas);
}

function createConcreteTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#ddd4c6';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 650; i += 1) {
    const x = (i * 97) % 256;
    const y = (i * 53) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(60,50,40,0.08)';
    ctx.fillRect(x, y, 3, 3);
  }
  ctx.strokeStyle = 'rgba(65, 55, 45, 0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 236, 236);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, 228, 228);

  return finalizeTexture(canvas);
}

function createHazardTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 64);
  ctx.fillStyle = '#f5b324';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#1f252e';
  for (let x = -64; x < 320; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 24, 0);
    ctx.lineTo(x - 8, 64);
    ctx.lineTo(x - 32, 64);
    ctx.closePath();
    ctx.fill();
  }
  return finalizeTexture(canvas, 2, 1);
}

function createDustParticleTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, 'rgba(255, 248, 235, 1)');
  g.addColorStop(0.5, 'rgba(240, 224, 200, 0.65)');
  g.addColorStop(1, 'rgba(240, 224, 200, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return finalizeTexture(canvas);
}

export interface TowerTextureBank {
  facades: Record<BlockSkinId, THREE.CanvasTexture>;
  concrete: THREE.CanvasTexture;
  hazard: THREE.CanvasTexture;
  dust: THREE.CanvasTexture;
  dispose: () => void;
}

export function createTowerTextureBank(): TowerTextureBank {
  const skins: BlockSkinId[] = ['LOBBY', 'TERRACOTTA', 'HARBOR', 'SANDSTONE', 'SAGE', 'BRASS', 'TERRACE'];
  const facades = {} as Record<BlockSkinId, THREE.CanvasTexture>;
  for (const skin of skins) {
    facades[skin] = createFacadeTexture(skin);
  }
  const concrete = createConcreteTexture();
  const hazard = createHazardTexture();
  const dust = createDustParticleTexture();

  return {
    facades,
    concrete,
    hazard,
    dust,
    dispose: () => {
      for (const skin of skins) facades[skin].dispose();
      concrete.dispose();
      hazard.dispose();
      dust.dispose();
    },
  };
}
