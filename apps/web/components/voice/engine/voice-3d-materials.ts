'use client';

import * as THREE from 'three';

export type MaterialTextureSet = {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
};

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTex(canvas: HTMLCanvasElement, repeatX: number, repeatY: number, isColor: boolean): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** Veined obsidian basalt marble with subtle champagne-gold mineral veins */
export function createObsidianMarbleTextures(repeat = 5): MaterialTextureSet {
  const size = 512;
  const [cColor, ctx] = makeCanvas(size, size);
  const [cRough, rCtx] = makeCanvas(size, size);
  const [cBump, bCtx] = makeCanvas(size, size);

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#10131c');
  grad.addColorStop(0.5, '#151924');
  grad.addColorStop(1, '#0e1118');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#2d2d2d';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Mineral clouding
  for (let i = 0; i < 42; i += 1) {
    const x = (i * 137) % size;
    const y = (i * 223) % size;
    const rad = 40 + (i % 6) * 24;
    const g = ctx.createRadialGradient(x, y, 4, x, y, rad);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(42, 49, 68, 0.22)' : 'rgba(26, 22, 32, 0.25)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  // Flowing marble veins (champagne gold + alabaster silver)
  for (let v = 0; v < 14; v += 1) {
    const isGold = v % 3 === 0;
    ctx.strokeStyle = isGold ? 'rgba(229, 184, 105, 0.26)' : 'rgba(195, 208, 232, 0.14)';
    ctx.lineWidth = isGold ? 1.8 : 1.1;
    rCtx.strokeStyle = isGold ? '#555555' : '#404040';
    rCtx.lineWidth = 2.2;
    bCtx.strokeStyle = '#686868';
    bCtx.lineWidth = 1.6;

    let px = (v * 67) % size;
    let py = (v * 41) % size;
    ctx.beginPath();
    rCtx.beginPath();
    bCtx.beginPath();
    ctx.moveTo(px, py);
    rCtx.moveTo(px, py);
    bCtx.moveTo(px, py);
    for (let s = 0; s < 14; s += 1) {
      px += 26 + Math.sin(v * 2.1 + s * 0.9) * 18;
      py += 24 + Math.cos(v * 1.4 + s * 1.3) * 20;
      ctx.lineTo(px, py);
      rCtx.lineTo(px, py);
      bCtx.lineTo(px, py);
    }
    ctx.stroke();
    rCtx.stroke();
    bCtx.stroke();
  }

  // Subtle architectural tile seams
  ctx.strokeStyle = 'rgba(229, 184, 105, 0.1)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0, 0, size, size);
  ctx.beginPath();
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.stroke();

  bCtx.strokeStyle = '#404040';
  bCtx.lineWidth = 2;
  bCtx.strokeRect(0, 0, size, size);

  return {
    map: finalizeTex(cColor, repeat, repeat, true),
    roughnessMap: finalizeTex(cRough, repeat, repeat, false),
    bumpMap: finalizeTex(cBump, repeat, repeat, false),
  };
}

/** Warm travertine limestone for Leader Dais & central fire-table */
export function createTravertineTextures(repeat = 2): MaterialTextureSet {
  const size = 512;
  const [cColor, ctx] = makeCanvas(size, size);
  const [cRough, rCtx] = makeCanvas(size, size);
  const [cBump, bCtx] = makeCanvas(size, size);

  ctx.fillStyle = '#d7cab6';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#787878';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#828282';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    const wave = Math.sin(y * 0.06) * 14 + Math.cos(y * 0.17) * 6;
    ctx.fillStyle = wave > 0 ? 'rgba(182, 160, 132, 0.24)' : 'rgba(245, 238, 226, 0.22)';
    ctx.fillRect(0, y, size, 3);
    bCtx.fillStyle = wave > 0 ? '#747474' : '#8e8e8e';
    bCtx.fillRect(0, y, size, 3);
  }

  return {
    map: finalizeTex(cColor, repeat, repeat, true),
    roughnessMap: finalizeTex(cRough, repeat, repeat, false),
    bumpMap: finalizeTex(cBump, repeat, repeat, false),
  };
}

/** Fluted smoked walnut timber for penthouse walls & double doors */
export function createFlutedWalnutTextures(repeatX = 4, repeatY = 2): MaterialTextureSet {
  const size = 512;
  const [cColor, ctx] = makeCanvas(size, size);
  const [cRough, rCtx] = makeCanvas(size, size);
  const [cBump, bCtx] = makeCanvas(size, size);

  ctx.fillStyle = '#2d1c13';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#909090';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const slats = 16;
  const sw = size / slats;
  for (let i = 0; i < slats; i += 1) {
    const x = i * sw;
    const g = ctx.createLinearGradient(x, 0, x + sw, 0);
    g.addColorStop(0, '#180e09');
    g.addColorStop(0.22, '#3c261a');
    g.addColorStop(0.55, '#4b3021');
    g.addColorStop(0.88, '#2b1a11');
    g.addColorStop(1, '#140b07');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, sw, size);

    const bg = bCtx.createLinearGradient(x, 0, x + sw, 0);
    bg.addColorStop(0, '#2a2a2a');
    bg.addColorStop(0.5, '#d8d8d8');
    bg.addColorStop(1, '#2a2a2a');
    bCtx.fillStyle = bg;
    bCtx.fillRect(x, 0, sw, size);

    // Subtle wood grain lines
    ctx.strokeStyle = 'rgba(20, 10, 5, 0.25)';
    ctx.lineWidth = 1;
    for (let k = 0; k < 4; k += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 4 + k * 6, 0);
      ctx.bezierCurveTo(x + 6 + k * 6, size * 0.35, x + 2 + k * 6, size * 0.65, x + 5 + k * 6, size);
      ctx.stroke();
    }
  }

  return {
    map: finalizeTex(cColor, repeatX, repeatY, true),
    roughnessMap: finalizeTex(cRough, repeatX, repeatY, false),
    bumpMap: finalizeTex(cBump, repeatX, repeatY, false),
  };
}

/** Luxury woven lounge rug with champagne Art-Deco geometric border */
export function createWovenRugTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.fillStyle = '#1b1d28';
  ctx.fillRect(0, 0, size, size);

  // Fine woven weft
  for (let y = 0; y < size; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, y, size, 2);
  }
  for (let x = 0; x < size; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(229,184,105,0.03)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(x, 0, 2, size);
  }

  // Double champagne border frame
  ctx.strokeStyle = 'rgba(229, 184, 105, 0.55)';
  ctx.lineWidth = 6;
  ctx.strokeRect(22, 22, size - 44, size - 44);
  ctx.strokeStyle = 'rgba(229, 184, 105, 0.24)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, size - 72, size - 72);

  // Subtle geometric center diamond motif
  ctx.strokeStyle = 'rgba(229, 184, 105, 0.16)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(size / 2, 74);
  ctx.lineTo(size - 74, size / 2);
  ctx.lineTo(size / 2, size - 74);
  ctx.lineTo(74, size / 2);
  ctx.closePath();
  ctx.stroke();

  return finalizeTex(canvas, 1, 1, true);
}

/** Micro-sheen velvet/boucle bump + roughness for sofas and couture clothing (<1ms ImageData) */
export function createVelvetMicroTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size, size);
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let i = 0; i < size * size; i += 1) {
    const v = 108 + (((i * 2654435761) >>> 24) % 44);
    const o = i * 4;
    d[o] = v;
    d[o + 1] = v;
    d[o + 2] = v;
    d[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return finalizeTex(canvas, 6, 6, false);
}

/** Panoramic twilight luxury skyline outside the penthouse windows */
export function createSkylinePanoramaTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const [canvas, ctx] = makeCanvas(w, h);

  // Twilight sapphire -> warm amber horizon gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#070b18');
  sky.addColorStop(0.36, '#121c36');
  sky.addColorStop(0.64, '#2a243d');
  sky.addColorStop(0.8, '#6e4232');
  sky.addColorStop(0.92, '#c88246');
  sky.addColorStop(1, '#12131c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Subtle stars in upper sky
  for (let i = 0; i < 120; i += 1) {
    const sx = (i * 97 + 13) % w;
    const sy = (i * 53 + 7) % (h * 0.45);
    const alpha = 0.25 + ((i * 17) % 60) / 100;
    ctx.fillStyle = `rgba(245, 239, 230, ${alpha.toFixed(2)})`;
    ctx.fillRect(sx, sy, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
  }

  // Soft golden crescent/glow moon
  const moonG = ctx.createRadialGradient(w * 0.72, h * 0.24, 6, w * 0.72, h * 0.24, 78);
  moonG.addColorStop(0, 'rgba(255, 241, 205, 0.95)');
  moonG.addColorStop(0.24, 'rgba(229, 184, 105, 0.35)');
  moonG.addColorStop(1, 'rgba(229, 184, 105, 0)');
  ctx.fillStyle = moonG;
  ctx.fillRect(w * 0.6, h * 0.06, 200, 200);

  // Layered distant & mid skyscrapers with lit golden windows
  const drawLayer = (count: number, minH: number, maxH: number, fill: string, litChance: number) => {
    for (let i = 0; i < count; i += 1) {
      const bw = 22 + ((i * 19) % 38);
      const bh = minH + ((i * 61) % (maxH - minH));
      const bx = (i * (w / count) + ((i * 13) % 18)) % w;
      const by = h - bh;
      ctx.fillStyle = fill;
      ctx.fillRect(bx, by, bw, bh);

      // Spire on tall towers
      if (bh > maxH * 0.76) {
        ctx.fillRect(bx + bw * 0.46, by - 26, 2, 26);
        ctx.fillStyle = 'rgba(255, 110, 88, 0.85)';
        ctx.fillRect(bx + bw * 0.45, by - 28, 3, 3);
      }

      // Warm window grid
      for (let wy = by + 8; wy < h - 18; wy += 9) {
        for (let wx = bx + 4; wx < bx + bw - 5; wx += 7) {
          const hash = (wx * 31 + wy * 17 + i * 13) % 100;
          if (hash < litChance) {
            ctx.fillStyle = hash % 3 === 0 ? 'rgba(255, 224, 165, 0.78)' : 'rgba(229, 184, 105, 0.46)';
            ctx.fillRect(wx, wy, 3, 4);
          }
        }
      }
    }
  };

  drawLayer(34, 80, 205, '#12182b', 22);
  drawLayer(22, 65, 255, '#0b0e18', 34);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Synthesizes a warm penthouse studio IBL environment map using PMREMGenerator */
export function createPenthouseEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#0c101b');

  // Warm overhead architectural light strip
  const topLight = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffdfb0').multiplyScalar(2.4), side: THREE.DoubleSide }),
  );
  topLight.position.set(0, 6, 0);
  topLight.rotation.x = Math.PI / 2;
  envScene.add(topLight);

  // Twilight window cool sapphire fill
  const winFill = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 7),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#3b5a96').multiplyScalar(1.6), side: THREE.DoubleSide }),
  );
  winFill.position.set(0, 1.5, -8);
  envScene.add(winFill);

  // Warm golden fireplace accent bounce
  const warmSide = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 5),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#e89c52').multiplyScalar(1.8), side: THREE.DoubleSide }),
  );
  warmSide.position.set(8, 1.2, 1);
  warmSide.rotation.y = -Math.PI / 2;
  envScene.add(warmSide);

  const warmSideL = warmSide.clone();
  warmSideL.position.set(-8, 1.2, 2);
  warmSideL.rotation.y = Math.PI / 2;
  envScene.add(warmSideL);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

/** Soft circular radial-bokeh glow sprite for stardust rain, embers & gift trails */
export function createSoftParticleTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(32, 32);
  const g = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
  g.addColorStop(0, 'rgba(255, 250, 232, 1)');
  g.addColorStop(0.38, 'rgba(246, 209, 134, 0.85)');
  g.addColorStop(0.72, 'rgba(229, 184, 105, 0.25)');
  g.addColorStop(1, 'rgba(229, 184, 105, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}
