import * as THREE from 'three';

export interface TrainPalette {
  body: string;
  stripe: string;
  roof: string;
  led: string;
  label: string;
  graffitiAccent: string;
}

export const TRAIN_PALETTES: TrainPalette[] = [
  { body: '#1e40af', stripe: '#38bdf8', roof: '#94a3b8', led: '#38bdf8', label: 'METRO 07', graffitiAccent: '#f43f5e' },
  { body: '#c2410c', stripe: '#facc15', roof: '#78716c', led: '#fde047', label: 'CARGO X', graffitiAccent: '#22d3ee' },
  { body: '#0f766e', stripe: '#34d399', roof: '#94a3b8', led: '#5eead4', label: 'EXPRESS 9', graffitiAccent: '#fbbf24' },
  { body: '#9f1239', stripe: '#fb7185', roof: '#cbd5e1', led: '#fda4af', label: 'HYPER 01', graffitiAccent: '#38bdf8' },
];

export interface RunnerTexturePack {
  ballast: THREE.CanvasTexture;
  trainSides: THREE.CanvasTexture[];
  trainFronts: THREE.CanvasTexture[];
  trainRoof: THREE.CanvasTexture;
  rampDeck: THREE.CanvasTexture;
  barrierLow: THREE.CanvasTexture;
  barrierHigh: THREE.CanvasTexture;
  shadowBlob: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  return [c, ctx];
}

function toTexture(c: HTMLCanvasElement, repeatX = 1, repeatY = 1, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createBallastTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#3f3d44';
  ctx.fillRect(0, 0, 512, 512);

  // Crushed stone gravel noise
  for (let i = 0; i < 4200; i += 1) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = 48 + Math.floor(Math.random() * 56);
    ctx.fillStyle = `rgb(${shade + 4},${shade},${shade + 2})`;
    ctx.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }

  // 3 parallel rail ballast beds with timber sleepers
  const laneCenters = [86, 256, 426];
  for (const cx of laneCenters) {
    const grad = ctx.createLinearGradient(cx - 72, 0, cx + 72, 0);
    grad.addColorStop(0, 'rgba(18,16,24,0.45)');
    grad.addColorStop(0.5, 'rgba(72,66,78,0.18)');
    grad.addColorStop(1, 'rgba(18,16,24,0.45)');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - 72, 0, 144, 512);

    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = '#2a221d';
      ctx.fillRect(cx - 56, y + 6, 112, 14);
      ctx.fillStyle = '#473a32';
      ctx.fillRect(cx - 54, y + 8, 108, 6);
    }
  }
  return toTexture(c, 1, 14);
}

function createTrainSideTexture(p: TrainPalette): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, p.roof);
  bg.addColorStop(0.14, p.body);
  bg.addColorStop(0.86, p.body);
  bg.addColorStop(1, '#0f172a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  // Corrugated steel ribbing lower half
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 148; y < 236; y += 10) {
    ctx.fillRect(0, y, 512, 3);
  }

  // Vivid racing livery stripe
  ctx.fillStyle = p.stripe;
  ctx.fillRect(0, 134, 512, 16);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillRect(0, 130, 512, 4);

  // Recessed tinted windows with warm interior light + reflection streak
  for (let i = 0; i < 6; i += 1) {
    const wx = 18 + i * 82;
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(wx - 3, 44, 66, 74);
    const wg = ctx.createLinearGradient(wx, 48, wx + 60, 114);
    wg.addColorStop(0, '#1e293b');
    wg.addColorStop(0.45, '#334155');
    wg.addColorStop(0.7, '#fde68a44');
    wg.addColorStop(1, '#0f172a');
    ctx.fillStyle = wg;
    ctx.fillRect(wx, 48, 60, 66);
    // Diagonal glass specular streak
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(wx + 8, 48);
    ctx.lineTo(wx + 24, 48);
    ctx.lineTo(wx + 6, 114);
    ctx.lineTo(wx, 114);
    ctx.closePath();
    ctx.fill();
  }

  // Stylized geometric street-art splash accent on side lower panel
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = p.graffitiAccent;
  ctx.beginPath();
  ctx.moveTo(70, 224);
  ctx.lineTo(135, 164);
  ctx.lineTo(220, 174);
  ctx.lineTo(185, 226);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.font = '900 32px sans-serif';
  ctx.fillText('GENX', 96, 210);
  ctx.restore();

  // Vertical door seam lines
  ctx.strokeStyle = 'rgba(15,23,42,0.75)';
  ctx.lineWidth = 4;
  for (const dx of [170, 342]) {
    ctx.beginPath();
    ctx.moveTo(dx, 32);
    ctx.lineTo(dx, 240);
    ctx.stroke();
  }
  return toTexture(c, 1, 1);
}

function createTrainFrontTexture(p: TrainPalette): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, p.roof);
  bg.addColorStop(0.16, p.body);
  bg.addColorStop(0.84, p.body);
  bg.addColorStop(1, '#111827');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // LED destination header board
  ctx.fillStyle = '#050816';
  ctx.fillRect(38, 22, 180, 30);
  ctx.fillStyle = p.led;
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(p.label, 128, 43);

  // Panoramic tinted cockpit windshield
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(24, 62, 208, 76);
  const wg = ctx.createLinearGradient(24, 62, 232, 138);
  wg.addColorStop(0, '#38bdf855');
  wg.addColorStop(0.5, '#0f172a');
  wg.addColorStop(1, '#1e293b');
  ctx.fillStyle = wg;
  ctx.fillRect(28, 66, 200, 68);
  // Center windshield mullion & reflection
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(125, 62, 6, 76);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(38, 72, 34, 54);

  // Livery V-chevron stripe
  ctx.fillStyle = p.stripe;
  ctx.fillRect(0, 152, 256, 16);

  // Steel grille & warning bumper
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(88, 180, 80, 36);
  ctx.fillStyle = '#facc15';
  for (let x = 20; x < 236; x += 28) {
    ctx.fillRect(x, 228, 16, 16);
  }
  return toTexture(c, 1, 1);
}

function createTrainRoofTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 512);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = '#475569';
  for (let x = 24; x < 232; x += 24) ctx.fillRect(x, 0, 8, 512);
  // Non-slip rooftop runner center track
  ctx.fillStyle = '#334155';
  ctx.fillRect(72, 0, 112, 512);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  ctx.strokeRect(74, 0, 108, 512);
  return toTexture(c, 1, 2);
}

function createRampTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 256);
  // Glowing yellow-amber climb chevrons pointing UP
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  for (let y = 36; y <= 240; y += 64) {
    ctx.beginPath();
    ctx.moveTo(42, y + 28);
    ctx.lineTo(128, y - 16);
    ctx.lineTo(214, y + 28);
    ctx.stroke();
  }
  // Safety yellow side rails
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, 18, 256);
  ctx.fillRect(238, 0, 18, 256);
  return toTexture(c, 1, 1);
}

function createBarrierTexture(isHigh: boolean): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = isHigh ? '#0f172a' : '#dc2626';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = isHigh ? '#facc15' : '#f8fafc';
  for (let x = -128; x < 384; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 24, 0);
    ctx.lineTo(x - 16, 128);
    ctx.lineTo(x - 40, 128);
    ctx.closePath();
    ctx.fill();
  }
  if (isHigh) {
    ctx.fillStyle = '#020617';
    ctx.fillRect(58, 32, 140, 64);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '900 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ROLL', 128, 76);
  }
  return toTexture(c, 1, 1);
}

function createRadialTexture(inner: string, outer: string): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  g.addColorStop(0, inner);
  g.addColorStop(0.5, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return toTexture(c, 1, 1, true);
}

export function createRunnerTextures(): RunnerTexturePack {
  const ballast = createBallastTexture();
  const trainSides = TRAIN_PALETTES.map(createTrainSideTexture);
  const trainFronts = TRAIN_PALETTES.map(createTrainFrontTexture);
  const trainRoof = createTrainRoofTexture();
  const rampDeck = createRampTexture();
  const barrierLow = createBarrierTexture(false);
  const barrierHigh = createBarrierTexture(true);
  const shadowBlob = createRadialTexture('rgba(0,0,0,0.58)', 'rgba(0,0,0,0)');
  const glowSprite = createRadialTexture('rgba(255,255,255,0.95)', 'rgba(255,255,255,0)');

  return {
    ballast,
    trainSides,
    trainFronts,
    trainRoof,
    rampDeck,
    barrierLow,
    barrierHigh,
    shadowBlob,
    glowSprite,
    dispose() {
      ballast.dispose();
      trainSides.forEach((t) => t.dispose());
      trainFronts.forEach((t) => t.dispose());
      trainRoof.dispose();
      rampDeck.dispose();
      barrierLow.dispose();
      barrierHigh.dispose();
      shadowBlob.dispose();
      glowSprite.dispose();
    },
  };
}
