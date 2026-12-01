'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { loadImageTexture, loadLoungeHdrEnv, loadPbrTextureSet } from './voice-3d-assets';
import {
  createHumanAvatarRig,
  triggerAvatarEmote,
  updateHumanAvatarRig,
  type HumanAvatarRig,
} from './voice-3d-avatar';
import { createPenthouseEnvMap, createSoftParticleTexture, createVelvetMicroTexture } from './voice-3d-materials';
import { isSoftwareWebGLContext, type VoiceAvatarConfig } from './voice-3d-types';

type Props = {
  config: VoiceAvatarConfig;
  className?: string;
  height?: number;
  label?: string;
};

/**
 * Photorealistic 3D Avatar Preview Studio (Twilight Sky-Penthouse Turntable).
 * Renders real Microsoft Rocketbox rigged humans under Poly Haven HDRI + AgX tone mapping,
 * with 360° pointer drag rotation, Full Look / Face & Hair camera glides, and live style swaps.
 */
export function VoiceAvatarStudio({ config, className, height = 460, label }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<HumanAvatarRig | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const velvetRef = useRef<THREE.Texture | null>(null);
  const yawRef = useRef<number>(0.16);
  const targetYawRef = useRef<number>(0.16);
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
      renderer.toneMapping = THREE.AgXToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = isSoft ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
      el.innerHTML = '';
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#0c1220');
      scene.fog = new THREE.FogExp2('#0c1220', 0.055);
      sceneRef.current = scene;

      let activeEnv: THREE.Texture = createPenthouseEnvMap(renderer);
      scene.environment = activeEnv;
      scene.environmentIntensity = 0.82;
      void loadLoungeHdrEnv(renderer).then((hdr) => {
        if (!hdr || cancelled) { hdr?.dispose(); return; }
        const old = activeEnv;
        activeEnv = hdr;
        scene.environment = hdr;
        old.dispose();
        dirtyRef.current = true;
      });

      const camera = new THREE.PerspectiveCamera(34, (el.clientWidth || 420) / (el.clientHeight || height), 0.1, 30);
      camera.position.set(0, 1.18, 3.35);
      camera.lookAt(0, 0.94, 0);

      // Editorial 3-Point Twilight Portrait Lighting
      scene.add(new THREE.HemisphereLight('#f2ece4', '#1d273c', 0.92));

      const key = new THREE.SpotLight('#ffebd1', 4.4, 16, Math.PI * 0.36, 0.65, 1.15);
      key.position.set(2.3, 3.8, 3.1);
      key.castShadow = true;
      key.shadow.mapSize.set(isSoft ? 512 : 1024, isSoft ? 512 : 1024);
      key.shadow.bias = -0.0004;
      scene.add(key);

      const twilightRim = new THREE.DirectionalLight('#7ea8df', 1.45);
      twilightRim.position.set(-2.4, 2.4, -2.8);
      scene.add(twilightRim);

      const warmBounce = new THREE.PointLight('#f0c888', 1.25, 7);
      warmBounce.position.set(-1.6, 1.2, 2.1);
      scene.add(warmBounce);

      // Real Poly Haven CC0 Veined Marble Pedestal + Brushed Champagne Brass Trim
      const pedestalPbr = loadPbrTextureSet('marble_01', 1, 1);
      const walnutPbr = loadPbrTextureSet('american_walnut_veneer', 1, 2);
      const skylineTex = loadImageTexture('/voice-3d/textures/skyline-waterfront.jpg', 1, 1, true);
      const velvet = createVelvetMicroTexture();
      velvetRef.current = velvet;

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.96, 1.08, 0.16, 48),
        new THREE.MeshStandardMaterial({
          map: pedestalPbr.map, normalMap: pedestalPbr.normalMap, roughnessMap: pedestalPbr.roughnessMap,
          color: '#1e222c', roughness: 0.24, metalness: 0.18, envMapIntensity: 0.9,
        }),
      );
      pedestal.position.y = -0.08;
      pedestal.receiveShadow = true;
      scene.add(pedestal);

      const brassTrim = new THREE.Mesh(
        new THREE.TorusGeometry(0.97, 0.015, 12, 64),
        new THREE.MeshStandardMaterial({ color: '#d7af64', metalness: 0.88, roughness: 0.22 }),
      );
      brassTrim.rotation.x = Math.PI / 2;
      brassTrim.position.y = 0.002;
      scene.add(brassTrim);

      // Curved twilight waterfront penthouse glass backdrop & flanking walnut columns
      const backdrop = new THREE.Mesh(
        new THREE.CylinderGeometry(4.4, 4.4, 4.6, 48, 1, true, Math.PI * 0.68, Math.PI * 0.64),
        new THREE.MeshBasicMaterial({ map: skylineTex, side: THREE.BackSide, color: '#bcc5d6' }),
      );
      backdrop.position.set(0, 1.75, 0.1);
      scene.add(backdrop);

      const walnutMat = new THREE.MeshStandardMaterial({
        map: walnutPbr.map, normalMap: walnutPbr.normalMap, roughnessMap: walnutPbr.roughnessMap,
        color: '#8f6e55', roughness: 0.54,
      });
      for (const sx of [-1.85, 1.85]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.4, 0.36), walnutMat);
        col.position.set(sx, 1.8, -2.55);
        scene.add(col);
      }

      const dustPos = new Float32Array(36 * 3);
      for (let i = 0; i < 36; i += 1) {
        dustPos[i * 3] = (Math.random() - 0.5) * 3.6;
        dustPos[i * 3 + 1] = 0.25 + Math.random() * 2.3;
        dustPos[i * 3 + 2] = (Math.random() - 0.5) * 2.2 - 0.6;
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      const glowTex = createSoftParticleTexture();
      const dust = new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({ color: '#f6d38b', map: glowTex, size: 0.055, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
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
      const lookTarget = new THREE.Vector3(0, 0.94, 0);
      const camGoal = new THREE.Vector3(0, 1.18, 3.35);
      const lookGoal = new THREE.Vector3(0, 0.94, 0);

      const tick = (nowMs: number) => {
        rafId = requestAnimationFrame(tick);
        if (document.visibilityState !== 'visible') return;
        const minGap = isSoft ? 120 : 0;
        if (minGap > 0 && !dirtyRef.current && nowMs - lastRenderMs < minGap) return;
        dirtyRef.current = false;
        lastRenderMs = nowMs;

        const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
        lastMs = nowMs;
        const elapsed = nowMs / 1000;

        if (!dragRef.current.active && !dragRef.current.userRotated) {
          targetYawRef.current = Math.sin(elapsed * 0.42) * 0.28;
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
          camGoal.set(0, 1.54, 1.15);
          lookGoal.set(0, 1.48, 0);
        } else {
          camGoal.set(0, 1.18, 3.35);
          lookGoal.set(0, 0.94, 0);
        }
        camera.position.lerp(camGoal, 1 - Math.exp(-dt * 6));
        lookTarget.lerp(lookGoal, 1 - Math.exp(-dt * 6));
        camera.lookAt(lookTarget);

        dust.rotation.y = elapsed * 0.04;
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
        velvet.dispose();
        glowTex.dispose();
        dustGeo.dispose();
        activeEnv.dispose();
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
  const onPointerUp = () => { dragRef.current.active = false; };

  return (
    <div
      className={className}
      style={{
        position: 'relative', width: '100%', height, borderRadius: 20, overflow: 'hidden',
        border: '1px solid rgba(229, 184, 105, 0.25)',
        background: 'radial-gradient(circle at 50% 20%, #1b2236, #090a0f)',
        userSelect: 'none', cursor: 'grab',
      }}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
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
          <button type="button" onClick={() => { if (rigRef.current) { triggerAvatarEmote(rigRef.current, 'CHEER'); dirtyRef.current = true; } }} style={{ padding: '6px 11px', borderRadius: 999, border: '1px solid rgba(229,184,105,0.28)', background: 'rgba(9,10,15,0.7)', color: '#e5b869', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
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
