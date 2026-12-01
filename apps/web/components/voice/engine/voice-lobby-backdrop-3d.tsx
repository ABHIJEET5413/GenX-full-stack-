'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { loadImageTexture, loadPbrTextureSet } from './voice-3d-assets';
import { createSoftParticleTexture } from './voice-3d-materials';
import { isSoftwareWebGLContext } from './voice-3d-types';

/**
 * Photorealistic Twilight Sky-Penthouse 3D Lobby Backdrop:
 * Panoramic twilight waterfront skyline behind architectural glass mullions,
 * CC0 dark polished marble floor reflections & subtle floating champagne bokeh.
 */
export function VoiceLobbyBackdrop3D() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'default' });
    } catch {
      return;
    }

    const isSoft = isSoftwareWebGLContext(renderer.getContext());
    const w = Math.max(640, el.clientWidth);
    const h = Math.max(400, el.clientHeight);
    renderer.setPixelRatio(isSoft ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.04;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c1220');
    scene.fog = new THREE.FogExp2('#0c1220', 0.014);

    const skylineTex = loadImageTexture('/voice-3d/textures/skyline-waterfront.jpg', 1, 1, true);
    const floorPbr = loadPbrTextureSet('marble_tiles', 6, 6);
    const walnutPbr = loadPbrTextureSet('american_walnut_veneer', 2, 2);

    const skyline = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 24, 15, 56, 1, true, Math.PI * 0.56, Math.PI * 0.88),
      new THREE.MeshBasicMaterial({ map: skylineTex, side: THREE.BackSide }),
    );
    skyline.position.set(0, 2.7, 7.2);
    scene.add(skyline);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshStandardMaterial({
        map: floorPbr.map, normalMap: floorPbr.normalMap, roughnessMap: floorPbr.roughnessMap,
        color: '#636875', roughness: 0.28, metalness: 0.2,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Architectural steel window mullions & warm walnut side columns framing the twilight harbor
    const steelMat = new THREE.MeshStandardMaterial({ color: '#171b24', metalness: 0.72, roughness: 0.34 });
    const walnutMat = new THREE.MeshStandardMaterial({
      map: walnutPbr.map, normalMap: walnutPbr.normalMap, roughnessMap: walnutPbr.roughnessMap,
      color: '#9b7960', roughness: 0.54,
    });
    for (let mx = -9; mx <= 9; mx += 3.0) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.11, 8, 0.14), steelMat);
      mullion.position.set(mx, 3.6, -7.2);
      scene.add(mullion);
    }
    for (const sx of [-9.4, 9.4]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.75, 8.2, 0.8), walnutMat);
      col.position.set(sx, 3.6, -6.8);
      scene.add(col);
    }

    const coveStrip = new THREE.Mesh(
      new THREE.BoxGeometry(18, 0.08, 0.18),
      new THREE.MeshBasicMaterial({ color: '#ffdfae' }),
    );
    coveStrip.position.set(0, 5.4, -5.8);
    scene.add(coveStrip);

    // Soft floating champagne light bokeh
    const motePos = new Float32Array(70 * 3);
    for (let i = 0; i < 70; i += 1) {
      motePos[i * 3] = (Math.random() - 0.5) * 14;
      motePos[i * 3 + 1] = 0.5 + Math.random() * 4.4;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const glowTex = createSoftParticleTexture();
    const motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({ color: '#f6d38b', map: glowTex, size: 0.12, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    scene.add(motes);

    scene.add(new THREE.HemisphereLight('#d6e2f5', '#1b2030', 0.95));
    const warmGlow = new THREE.PointLight('#ffca88', 4.8, 18);
    warmGlow.position.set(0, 2.2, -1.8);
    scene.add(warmGlow);

    const camera = new THREE.PerspectiveCamera(46, w / h, 0.2, 70);
    const ro = new ResizeObserver(() => {
      if (!el) return;
      const rw = Math.max(320, el.clientWidth);
      const rh = Math.max(240, el.clientHeight);
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
    });
    ro.observe(el);

    let rafId = 0;
    let lastRender = 0;
    const startMs = performance.now();
    const frameGap = isSoft ? 160 : 40;
    const tick = (nowMs: number) => {
      rafId = requestAnimationFrame(tick);
      if (document.visibilityState !== 'visible' || (lastRender > 0 && nowMs - lastRender < frameGap)) return;
      lastRender = nowMs;
      const t = (nowMs - startMs) / 1000;
      camera.position.set(Math.sin(t * 0.12) * 3.4, 2.15 + Math.sin(t * 0.2) * 0.12, 4.2 + Math.cos(t * 0.12) * 0.9);
      camera.lookAt(0, 1.45, -6.0);
      motes.rotation.y = t * 0.02;
      warmGlow.intensity = 4.6 + Math.sin(t * 2.2) * 0.35;
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      glowTex.dispose();
      moteGeo.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else o.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.84 }}
    />
  );
}
