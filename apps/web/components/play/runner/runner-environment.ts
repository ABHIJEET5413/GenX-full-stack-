import * as THREE from 'three';
import { LANE_WIDTH, type RunnerState, type RunnerThemeId } from './runner-types';

export interface ThemePalette3D {
  skyTop: THREE.Color;
  skyHorizon: THREE.Color;
  fog: THREE.Color;
  fogDensity: number;
  sunColor: THREE.Color;
  sunIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
}

export const THEME_PALETTES: Record<RunnerThemeId, ThemePalette3D> = {
  SUNSET_YARD: {
    skyTop: new THREE.Color('#2563eb'),
    skyHorizon: new THREE.Color('#fdba74'),
    fog: new THREE.Color('#c08497'),
    fogDensity: 0.0058,
    sunColor: new THREE.Color('#fff1d0'),
    sunIntensity: 3.1,
    hemiSky: new THREE.Color('#bae6fd'),
    hemiGround: new THREE.Color('#6b4c5e'),
  },
  NEON_SUBWAY: {
    skyTop: new THREE.Color('#091334'),
    skyHorizon: new THREE.Color('#1d4ed8'),
    fog: new THREE.Color('#102048'),
    fogDensity: 0.009,
    sunColor: new THREE.Color('#7dd3fc'),
    sunIntensity: 2.35,
    hemiSky: new THREE.Color('#93c5fd'),
    hemiGround: new THREE.Color('#1e1b4b'),
  },
  SKYLINE_OVERPASS: {
    skyTop: new THREE.Color('#2e1065'),
    skyHorizon: new THREE.Color('#f43f5e'),
    fog: new THREE.Color('#6b2158'),
    fogDensity: 0.0068,
    sunColor: new THREE.Color('#ffe4e6'),
    sunIntensity: 2.7,
    hemiSky: new THREE.Color('#67e8f9'),
    hemiGround: new THREE.Color('#3b174f'),
  },
};

export function createSkyDomeMaterial(initial: ThemePalette3D): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: initial.skyTop.clone() },
      uHorizon: { value: initial.skyHorizon.clone() },
    },
    vertexShader: `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uTop; uniform vec3 uHorizon; varying vec3 vPos; void main(){ float h = clamp((normalize(vPos).y + 0.05) * 1.4, 0.0, 1.0); gl_FragColor = vec4(mix(uHorizon, uTop, pow(h, 0.58)), 1.0); }`,
  });
}

export function buildRailCorridor(scene: THREE.Scene, ballastTex: THREE.CanvasTexture): THREE.Mesh {
  const trackWidth = LANE_WIDTH * 3 + 2.4;
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(trackWidth, 240),
    new THREE.MeshStandardMaterial({ map: ballastTex, roughness: 0.85, metalness: 0.08 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -98);
  scene.add(ground);

  const railMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.16 });
  const railGeo = new THREE.BoxGeometry(0.12, 0.09, 240);
  for (const lane of [-1, 0, 1]) {
    const cx = lane * LANE_WIDTH;
    for (const rx of [-0.74, 0.74]) {
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.set(cx + rx, 0.045, -98);
      scene.add(rail);
    }
  }

  const platMat = new THREE.MeshStandardMaterial({ color: 0x3b4259, roughness: 0.78, metalness: 0.1 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xa16207, emissiveIntensity: 0.25, roughness: 0.45 });
  for (const side of [-1, 1]) {
    const plat = new THREE.Mesh(new THREE.BoxGeometry(28, 0.65, 240), platMat);
    plat.position.set(side * (trackWidth / 2 + 14), 0.32, -98);
    scene.add(plat);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.7, 240), curbMat);
    curb.position.set(side * (trackWidth / 2 + 0.14), 0.35, -98);
    scene.add(curb);
  }
  return ground;
}

export function lerpThemeLighting(
  theme: RunnerThemeId,
  dt: number,
  skyMat: THREE.ShaderMaterial,
  fog: THREE.FogExp2,
  sunLight: THREE.DirectionalLight,
  hemiLight: THREE.HemisphereLight,
): void {
  const target = THEME_PALETTES[theme];
  const t = Math.min(1, dt * 1.4);
  (skyMat.uniforms.uTop!.value as THREE.Color).lerp(target.skyTop, t);
  (skyMat.uniforms.uHorizon!.value as THREE.Color).lerp(target.skyHorizon, t);
  fog.color.lerp(target.fog, t);
  fog.density += (target.fogDensity - fog.density) * t;
  sunLight.color.lerp(target.sunColor, t);
  sunLight.intensity += (target.sunIntensity - sunLight.intensity) * t;
  hemiLight.color.lerp(target.hemiSky, t);
  hemiLight.groundColor.lerp(target.hemiGround, t);
}

export function updateRunnerCamera(
  camera: THREE.PerspectiveCamera,
  camTarget: THREE.Vector3,
  state: RunnerState,
  dt: number,
  nowSec: number,
): void {
  const shake = state.shakeTrauma * state.shakeTrauma * 0.45;
  const shakeX = shake > 0.001 ? (Math.random() - 0.5) * shake : 0;
  const shakeY = shake > 0.001 ? (Math.random() - 0.5) * shake : 0;

  if (state.phase === 'READY') {
    camera.position.set(Math.sin(nowSec * 0.65) * 1.5, 4.9, 8.2);
    camera.lookAt(0, 1.85, -18);
    camera.fov = 58;
  } else if (state.phase === 'OVER') {
    camTarget.set(state.x + 2.6, state.y + 3.4, 5.6);
    camera.position.lerp(camTarget, Math.min(1, dt * 4));
    camera.lookAt(state.x, state.y + 1.35, 0.4);
  } else {
    const targetCamX = state.x * 0.54 + shakeX;
    const targetCamY = 5.35 + state.y * 0.68 + (state.powerups.jetpack > 0 ? 1.15 : 0) + shakeY;
    const targetCamZ = state.powerups.jetpack > 0 ? 10.0 : 8.4;
    camera.position.x += (targetCamX - camera.position.x) * Math.min(1, dt * 11);
    camera.position.y += (targetCamY - camera.position.y) * Math.min(1, dt * 9);
    camera.position.z += (targetCamZ - camera.position.z) * Math.min(1, dt * 6);
    camera.lookAt(state.x * 0.34, 1.85 + state.y * 0.58, -20);
    camera.rotation.z = THREE.MathUtils.clamp(-state.vx * 0.0045, -0.055, 0.055);
    const targetFov = state.powerups.jetpack > 0 ? 73 : 58 + Math.min(11, (state.speed - 24) * 0.36);
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 5);
  }
  camera.updateProjectionMatrix();
}
