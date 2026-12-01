'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createSkylinePanoramaTexture, createSoftParticleTexture } from './voice-3d-materials';
import { isSoftwareWebGLContext } from './voice-3d-types';

/**
 * Lightweight, ultra-fast (<25ms boot) 3D Solaris Penthouse skyline & fire-table atmosphere
 * gliding gently behind the Game-Style Public Room Lobby.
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
    renderer.setPixelRatio(isSoft ? 1 : Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090a0f');
    scene.fog = new THREE.FogExp2('#090a0f', 0.025);

    const skylineTex = createSkylinePanoramaTexture();
    const skyline = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 24, 15, 40, 1, true, Math.PI * 0.62, Math.PI * 0.76),
      new THREE.MeshBasicMaterial({ map: skylineTex, side: THREE.BackSide }),
    );
    skyline.position.set(0, 2.8, 7.5);
    scene.add(skyline);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshStandardMaterial({ color: '#111420', roughness: 0.3, metalness: 0.28 }),
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const brass = new THREE.MeshStandardMaterial({ color: '#e5b869', metalness: 0.85, roughness: 0.25 });
    const chandelier = new THREE.Group();
    chandelier.position.set(0, 4.4, -1.5);
    for (const [r, y] of [[2.2, 0], [1.4, -0.32], [0.7, -0.58]] as const) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 10, 48), brass);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.y = y;
      chandelier.add(hoop);
    }
    scene.add(chandelier);

    // Central glowing fire-table focal point
    const fireRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.035, 10, 40), brass);
    fireRing.rotation.x = Math.PI / 2;
    fireRing.position.set(0, 0.42, -1.2);
    const embers = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 0.08, 24),
      new THREE.MeshBasicMaterial({ color: '#ff9645' }),
    );
    embers.position.set(0, 0.4, -1.2);
    scene.add(fireRing, embers);

    // Floating warm golden dust motes
    const motePos = new Float32Array(90 * 3);
    for (let i = 0; i < 90; i += 1) {
      motePos[i * 3] = (Math.random() - 0.5) * 14;
      motePos[i * 3 + 1] = 0.4 + Math.random() * 4.5;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const glowTex = createSoftParticleTexture();
    const motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({ color: '#f6d38b', map: glowTex, size: 0.14, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    scene.add(motes);

    scene.add(new THREE.HemisphereLight('#ffe7c7', '#131d36', 1.05));
    const fireLight = new THREE.PointLight('#ff9b48', 6.5, 16);
    fireLight.position.set(0, 1.35, -1.2);
    scene.add(fireLight);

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
    const frameGap = isSoft ? 180 : 48;
    const tick = (nowMs: number) => {
      rafId = requestAnimationFrame(tick);
      if (document.visibilityState !== 'visible' || (lastRender > 0 && nowMs - lastRender < frameGap)) return;
      lastRender = nowMs;
      const t = (nowMs - startMs) / 1000;
      camera.position.set(Math.sin(t * 0.14) * 4.2, 2.3 + Math.sin(t * 0.22) * 0.16, 4.4 + Math.cos(t * 0.14) * 1.1);
      camera.lookAt(0, 1.25, -4.5);
      motes.rotation.y = t * 0.025;
      fireLight.intensity = 4.2 + Math.sin(t * 5.2) * 0.45;
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      skylineTex.dispose();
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
      style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.78 }}
    />
  );
}
