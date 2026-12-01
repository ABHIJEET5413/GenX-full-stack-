'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createHumanAvatarRig,
  triggerAvatarEmote,
  updateHumanAvatarRig,
  type HumanAvatarRig,
} from './voice-3d-avatar';
import {
  createObsidianMarbleTextures,
  createPenthouseEnvMap,
  createSoftParticleTexture,
  createVelvetMicroTexture,
} from './voice-3d-materials';
import { isSoftwareWebGLContext, type VoiceAvatarConfig } from './voice-3d-types';

type Props = {
  config: VoiceAvatarConfig;
  className?: string;
  height?: number;
  label?: string;
};

/**
 * Interactive 3D Avatar Preview Studio (Solaris Penthouse turntable).
 * Supports 360° pointer drag rotation, Full Body / Face Close-Up camera framing,
 * and instant live hot-swapping of Hair, Outfit, Shoes, Glasses, and Skin Tone.
 */
export function VoiceAvatarStudio({ config, className, height = 460, label }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<HumanAvatarRig | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const velvetRef = useRef<THREE.Texture | null>(null);
  const yawRef = useRef<number>(0.18);
  const targetYawRef = useRef<number>(0.18);
  const dragRef = useRef<{ active: boolean; lastX: number; userRotated: boolean }>({ active: false, lastX: 0, userRotated: false });
  const cameraModeRef = useRef<'FULL' | 'FACE'>('FULL');
  const dirtyRef = useRef(true);
  const [cameraMode, setCameraMode] = useState<'FULL' | 'FACE'>('FULL');
  const [webglError, setWebglError] = useState(false);
  const [studioReady, setStudioReady] = useState(0);

  useEffect(() => {
    cameraModeRef.current = cameraMode;
    dirtyRef.current = true;
  }, [cameraMode]);

  // Mount WebGL studio on next animation frame so React UI paints instantaneously first
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    let cancelled = false;
    let cleanup: (() => void) | null = null;
    const bootRaf = requestAnimationFrame(() => {
      if (cancelled) return;
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      } catch {
        setWebglError(true);
        return;
      }

      const isSoft = isSoftwareWebGLContext(renderer.getContext());
      renderer.setPixelRatio(isSoft ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(el.clientWidth || 420, el.clientHeight || height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = isSoft ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#0b0d14');
      scene.fog = new THREE.FogExp2('#0b0d14', 0.09);
      sceneRef.current = scene;

      const envMap = createPenthouseEnvMap(renderer);
      scene.environment = envMap;

      const camera = new THREE.PerspectiveCamera(34, (el.clientWidth || 420) / (el.clientHeight || height), 0.1, 30);
      camera.position.set(0, 1.32, 3.45);
      camera.lookAt(0, 1.0, 0);

      // 3-Point Luxury Studio Lighting
      const hemi = new THREE.HemisphereLight('#fff3df', '#17233d', 0.85);
      scene.add(hemi);

      const key = new THREE.SpotLight('#ffdfb0', 5.2, 16, Math.PI * 0.34, 0.55, 1.2);
      key.position.set(2.4, 4.2, 3.2);
      key.castShadow = true;
      key.shadow.mapSize.set(isSoft ? 512 : 1024, isSoft ? 512 : 1024);
      key.shadow.bias = -0.0005;
      scene.add(key);

      const rim = new THREE.DirectionalLight('#6b9bff', 1.65);
      rim.position.set(-2.6, 2.5, -2.8);
      scene.add(rim);

      const goldFill = new THREE.PointLight('#e5b869', 1.5, 8);
      goldFill.position.set(-1.8, 1.4, 2.2);
      scene.add(goldFill);

      // Sculpted Obsidian Marble Pedestal with Brushed Champagne Brass Ring
      const marble = createObsidianMarbleTextures(2);
      const velvet = createVelvetMicroTexture();
      velvetRef.current = velvet;

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 1.06, 0.16, 48),
        new THREE.MeshStandardMaterial({
          map: marble.map,
          roughnessMap: marble.roughnessMap,
          bumpMap: marble.bumpMap,
          bumpScale: 0.004,
          roughness: 0.22,
          metalness: 0.18,
        }),
      );
      pedestal.position.y = -0.08;
      pedestal.receiveShadow = true;
      scene.add(pedestal);

      const brassTrim = new THREE.Mesh(
        new THREE.TorusGeometry(0.96, 0.016, 12, 64),
        new THREE.MeshStandardMaterial({ color: '#e5b869', metalness: 0.9, roughness: 0.2 }),
      );
      brassTrim.rotation.x = Math.PI / 2;
      brassTrim.position.y = 0.002;
      scene.add(brassTrim);

      // Architectural backdrop fluted walnut arc
      const arc = new THREE.Mesh(
        new THREE.CylinderGeometry(3.8, 3.8, 4.5, 36, 1, true, Math.PI * 0.72, Math.PI * 0.56),
        new THREE.MeshStandardMaterial({ color: '#141724', roughness: 0.78, metalness: 0.1, side: THREE.BackSide }),
      );
      arc.position.set(0, 1.9, -0.4);
      scene.add(arc);

      // Subtle floating gold dust motes
      const dustPos = new Float32Array(45 * 3);
      for (let i = 0; i < 45; i += 1) {
        dustPos[i * 3] = (Math.random() - 0.5) * 3.8;
        dustPos[i * 3 + 1] = 0.2 + Math.random() * 2.5;
        dustPos[i * 3 + 2] = (Math.random() - 0.5) * 2.4 - 0.6;
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      const glowTex = createSoftParticleTexture();
      const dust = new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({ color: '#f6d38b', map: glowTex, size: 0.065, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false }),
      );
      scene.add(dust);

      const resize = () => {
        if (!el) return;
        const w = Math.max(240, el.clientWidth);
        const h = Math.max(240, el.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        dirtyRef.current = true;
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      let rafId = 0;
      let lastMs = performance.now();
      let lastRenderMs = 0;
      const lookTarget = new THREE.Vector3(0, 1.0, 0);
      const camGoal = new THREE.Vector3(0, 1.32, 3.45);
      const lookGoal = new THREE.Vector3(0, 1.0, 0);

      const tick = (nowMs: number) => {
        rafId = requestAnimationFrame(tick);
        if (document.visibilityState !== 'visible') return;
        const minGap = isSoft ? 140 : 0;
        if (minGap > 0 && !dirtyRef.current && nowMs - lastRenderMs < minGap) return;
        dirtyRef.current = false;
        lastRenderMs = nowMs;

        const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
        lastMs = nowMs;
        const elapsed = nowMs / 1000;

        if (!dragRef.current.active && !dragRef.current.userRotated) {
          targetYawRef.current = Math.sin(elapsed * 0.45) * 0.3;
        }
        yawRef.current += (targetYawRef.current - yawRef.current) * (1 - Math.exp(-dt * 9));

        const rig = rigRef.current;
        if (rig) {
          rig.root.rotation.y = yawRef.current;
          updateHumanAvatarRig(rig, {
            dt, elapsed, moveSpeed: 0, turnRate: 0, seated: false, speaking: false, hasPartnerBond: false,
          });
        }

        if (cameraModeRef.current === 'FACE') {
          camGoal.set(0, 1.56, 1.38);
          lookGoal.set(0, 1.50, 0);
        } else {
          camGoal.set(0, 1.24, 3.35);
          lookGoal.set(0, 0.96, 0);
        }
        camera.position.lerp(camGoal, 1 - Math.exp(-dt * 6));
        lookTarget.lerp(lookGoal, 1 - Math.exp(-dt * 6));
        camera.lookAt(lookTarget);

        dust.rotation.y = elapsed * 0.05;
        renderer.render(scene, camera);
      };
      setStudioReady((n) => n + 1);
      rafId = requestAnimationFrame(tick);

      cleanup = () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        if (rigRef.current) {
          scene.remove(rigRef.current.root);
          rigRef.current.dispose();
          rigRef.current = null;
        }
        marble.map.dispose();
        marble.roughnessMap.dispose();
        marble.bumpMap.dispose();
        velvet.dispose();
        glowTex.dispose();
        dustGeo.dispose();
        envMap.dispose();
        renderer.dispose();
        sceneRef.current = null;
        velvetRef.current = null;
      };
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(bootRaf);
      cleanup?.();
    };
  }, [height]);

  // Hot-swap 3D avatar whenever config changes or studio initializes
  useEffect(() => {
    const scene = sceneRef.current;
    const velvet = velvetRef.current;
    if (!scene || !velvet) return;

    if (rigRef.current) {
      scene.remove(rigRef.current.root);
      rigRef.current.dispose();
    }
    const nextRig = createHumanAvatarRig(config, velvet);
    nextRig.root.rotation.y = yawRef.current;
    scene.add(nextRig.root);
    rigRef.current = nextRig;
    dirtyRef.current = true;
  }, [config, studioReady]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, lastX: e.clientX, userRotated: true };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    dragRef.current.lastX = e.clientX;
    targetYawRef.current += dx * 0.012;
    dirtyRef.current = true;
  };
  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height,
        borderRadius: 20,
        overflow: 'hidden',
        border: '1px solid rgba(229, 184, 105, 0.25)',
        background: 'radial-gradient(circle at 50% 20%, #1b2236, #090a0f)',
        userSelect: 'none',
        cursor: 'grab',
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      data-testid="voice-avatar-studio"
    >
      <div ref={hostRef} style={{ width: '100%', height: '100%' }} />

      {webglError && (
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#f5efe6', fontSize: 13, textAlign: 'center', padding: 20 }}>
          WebGL2 preview unavailable in this browser window. Your 3D avatar customization is still saved.
        </div>
      )}

      <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 999, background: 'rgba(9, 10, 15, 0.72)', border: '1px solid rgba(229, 184, 105, 0.28)', backdropFilter: 'blur(10px)', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#e5b869', pointerEvents: 'none' }}>
        <span>{label ?? `${config.base === 'FEMALE' ? 'Female' : 'Male'} 3D Studio`}</span>
      </div>

      <div style={{ position: 'absolute', bottom: 12, left: 12, right: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, pointerEvents: 'auto' }} onPointerDown={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', gap: 6 }}>
          {(['FULL', 'FACE'] as const).map((mode) => (
            <button key={mode} type="button" onClick={() => setCameraMode(mode)} style={{ padding: '6px 12px', borderRadius: 999, border: `1px solid ${cameraMode === mode ? '#e5b869' : 'rgba(245,239,230,0.18)'}`, background: cameraMode === mode ? 'rgba(229,184,105,0.22)' : 'rgba(9,10,15,0.7)', color: cameraMode === mode ? '#f5efe6' : 'rgba(245,239,230,0.72)', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
              {mode === 'FULL' ? 'Full Look' : 'Face & Hair'}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button type="button" onClick={() => { if (rigRef.current) { triggerAvatarEmote(rigRef.current, 'WAVE'); dirtyRef.current = true; } }} style={{ padding: '6px 11px', borderRadius: 999, border: '1px solid rgba(229,184,105,0.28)', background: 'rgba(9,10,15,0.7)', color: '#e5b869', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
            Test Wave
          </button>
          <span style={{ fontSize: 11, color: 'rgba(245,239,230,0.58)', background: 'rgba(9,10,15,0.58)', padding: '5px 10px', borderRadius: 999, pointerEvents: 'none' }}>
            Drag to rotate
          </span>
        </div>
      </div>
    </div>
  );
}
