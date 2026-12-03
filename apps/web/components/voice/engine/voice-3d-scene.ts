'use client';

import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { VoiceRoomGameStateDto } from '../../../lib/voice-api';
import { loadLoungeHdrEnv } from './voice-3d-assets';
import { applyKeyToInput, computeSeatVisualStates, raycastHallInteraction, stepDoorEntryCinematic, stepThirdPersonOrbitCamera, stepTruthDareTableCamera, type EntryStepState } from './voice-3d-camera';
import { detectNearbySeatPrompt, getStandPositionForSeat, stepLocalPlayerPhysics, type KeyInputState, type LocalPlayerPhysics, type ProximityPrompt, type SeatOccupancyInfo } from './voice-3d-controller';
import { Voice3DGiftChoreographer } from './voice-3d-gifts';
import { CINEMATIC_GRADE_SHADER, createLuxuryFloorReflector } from './voice-3d-graphics';
import { buildSolarisPenthouseHall, updateHallAtmosphere, type SolarisHallRefs } from './voice-3d-hall';
import { createPenthouseEnvMap, createVelvetMicroTexture } from './voice-3d-materials';
import { Voice3DAvatarRoster, type ProjectedAvatarHud, type RemoteAvatarPose, type SceneMemberInput } from './voice-3d-scene-roster';
import { Voice3DSoundEngine } from './voice-3d-sound';
import { getTruthDareSeatTransform, TRUTH_DARE_CENTER, Voice3DTruthDareArena } from './voice-3d-truth-dare';
import { GRAPHICS_PRESETS, HALL_BOUNDS, HALL_SEAT_SLOTS, isSoftwareWebGLContext, type AvatarEmoteId, type GraphicsQuality } from './voice-3d-types';

export type { ProjectedAvatarHud, RemoteAvatarPose, SceneMemberInput } from './voice-3d-scene-roster';

export type LocalPoseEmit = {
  x: number; y: number; z: number; rotY: number; speed: number;
  animState: 'IDLE' | 'WALK' | 'TURN' | 'SIT' | 'STAND' | 'REACT';
  seatIndex: number | null; micOn: boolean; speaking: boolean;
};

export type Voice3DSceneCallbacks = {
  onEntryProgress?: (phase: 'APPROACH' | 'DOORS_OPEN' | 'ENTER' | 'PLAYING', progress: number) => void;
  onPromptChange?: (prompt: ProximityPrompt) => void;
  onProjectedHud?: (items: ProjectedAvatarHud[]) => void;
  onLocalPose?: (pose: LocalPoseEmit) => void;
  onClickAvatar?: (profileId: string) => void;
  onClickSeat?: (seatIndex: number) => void;
};

/**
 * Core WebGL2 Solaris Penthouse 3D Room Engine.
 * Coordinates EffectComposer post-processing, 4.2s Door-Entry Cinematic, PC third-person camera,
 * player locomotion, multiplayer avatar roster, and 3D gift spectacles.
 */
export class Voice3DRoomScene {
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private outputPass: OutputPass;
  private gradePass: ShaderPass;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private envMap: THREE.Texture;
  private velvetBump: THREE.Texture;
  private hall: SolarisHallRefs;
  private truthDare: Voice3DTruthDareArena;
  private roster: Voice3DAvatarRoster;
  private gifts: Voice3DGiftChoreographer;
  public readonly sound: Voice3DSoundEngine;

  private readonly myProfileId: string;
  private quality: GraphicsQuality;
  private readonly isSoftware: boolean;
  private lastRenderMs = 0;
  private backgroundId = 'GOLDEN_PAVILION';
  private companionEnabled = false;
  private leaderName = 'Leader';
  private mySeatIndex: number | null = null;
  private gameState: VoiceRoomGameStateDto | null = null;
  private localGameSeatTarget: { x: number; z: number; yaw: number } | null = null;
  private wasInGameSeat = false;
  private myMicOn = false;
  private mySpeaking = false;
  private isLeader = false;

  private seatOccupancy = new Map<number, SeatOccupancyInfo>();
  private localPhys: LocalPlayerPhysics = { x: 0, y: 0, z: HALL_BOUNDS.foyerStartZ, vx: 0, vz: 0, yaw: Math.PI, turnRate: 0, speed: 0 };
  private keys: KeyInputState = { forward: false, backward: false, left: false, right: false, brisk: false, orbitLeft: false, orbitRight: false };

  private camYaw = 0;
  private camPitch = 0.08;
  private camDist = 3.25;
  private camPosCurrent = new THREE.Vector3(0, 2.0, 13.0);
  private camLookCurrent = new THREE.Vector3(0, 1.5, 6.2);
  private orbitDrag = { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0, moved: false };

  private entryState: EntryStepState = { entryElapsed: 0, entryDone: false, doorOpenedSfx: false, doorClosedSfx: false };
  private rafId = 0;
  private lastMs = 0;
  private lastPoseEmitMs = 0;
  private lastHudMs = 0;
  private lastPromptKey = '';
  private ro: ResizeObserver;
  private disposed = false;

  constructor(
    private readonly container: HTMLElement,
    myProfileId: string,
    initialQuality: GraphicsQuality,
    private readonly callbacks: Voice3DSceneCallbacks,
  ) {
    this.myProfileId = myProfileId;
    this.quality = initialQuality;
    this.sound = new Voice3DSoundEngine();
    const w = Math.max(640, container.clientWidth);
    const h = Math.max(400, container.clientHeight);
    const preset = GRAPHICS_PRESETS[initialQuality];

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.isSoftware = isSoftwareWebGLContext(this.renderer.getContext());
    this.renderer.setPixelRatio(this.isSoftware ? 1 : Math.min(window.devicePixelRatio || 1, preset.pixelRatioCap));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 0.98;
    this.renderer.shadowMap.enabled = preset.shadows;
    this.renderer.shadowMap.type = this.isSoftware ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0c1220');
    this.scene.fog = new THREE.FogExp2('#0c1220', 0.008);

    this.camera = new THREE.PerspectiveCamera(52, w / h, 0.15, 75);
    this.envMap = createPenthouseEnvMap(this.renderer);
    this.scene.environment = preset.reflections ? this.envMap : null;
    this.scene.environmentIntensity = 0.46;
    void loadLoungeHdrEnv(this.renderer).then((hdrEnv) => {
      if (!hdrEnv || this.disposed) { hdrEnv?.dispose(); return; }
      const oldEnv = this.envMap;
      this.envMap = hdrEnv;
      if (GRAPHICS_PRESETS[this.quality].reflections) this.scene.environment = hdrEnv;
      oldEnv.dispose();
    });
    this.velvetBump = createVelvetMicroTexture();

    this.hall = buildSolarisPenthouseHall(this.velvetBump, preset.shadows, initialQuality === 'ULTRA' && !this.isSoftware, initialQuality === 'ULTRA' && !this.isSoftware);
    this.scene.add(this.hall.group);
    this.truthDare = new Voice3DTruthDareArena(this.sound);
    this.scene.add(this.truthDare.group);
    this.roster = new Voice3DAvatarRoster(this.scene, this.velvetBump, myProfileId);
    this.gifts = new Voice3DGiftChoreographer(this.scene);

    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: this.isSoftware ? 0 : 2 });
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), preset.bloomStrength, 0.42, 0.90);
    this.bloomPass.enabled = preset.bloom && !this.isSoftware;
    this.composer.addPass(this.bloomPass);
    this.outputPass = new OutputPass();
    this.composer.addPass(this.outputPass);
    this.gradePass = new ShaderPass(CINEMATIC_GRADE_SHADER);
    this.gradePass.enabled = preset.bloom && !this.isSoftware;
    this.composer.addPass(this.gradePass);

    this.bindInputs();
    this.ro = new ResizeObserver(() => this.handleResize());
    this.ro.observe(container);
    this.lastMs = performance.now();
    this.loop(this.lastMs);
  }

  public setGraphicsQuality(quality: GraphicsQuality): void {
    this.quality = quality;
    const p = GRAPHICS_PRESETS[quality];
    this.renderer.setPixelRatio(this.isSoftware ? 1 : Math.min(window.devicePixelRatio || 1, p.pixelRatioCap));
    this.renderer.shadowMap.enabled = p.shadows;
    this.hall.mainSpot.castShadow = p.shadows;
    this.hall.bossSpot.castShadow = p.shadows;
    const useMirror = quality === 'ULTRA' && !this.isSoftware;
    if (useMirror && !this.hall.floorReflector) {
      const refl = createLuxuryFloorReflector(true);
      if (refl) { this.hall.floorReflector = refl; this.hall.group.add(refl); }
    }
    if (this.hall.floorReflector) this.hall.floorReflector.visible = useMirror;
    if (this.hall.floorMat.transparent !== useMirror) {
      this.hall.floorMat.transparent = useMirror; this.hall.floorMat.opacity = useMirror ? 0.78 : 1.0; this.hall.floorMat.needsUpdate = true;
    }
    this.scene.environment = p.reflections ? this.envMap : null;
    this.bloomPass.enabled = p.bloom && !this.isSoftware;
    this.bloomPass.strength = p.bloomStrength;
    this.gradePass.enabled = p.bloom && !this.isSoftware;
    this.handleResize();
  }

  public skipEntryCinematic(): void {
    if (this.entryState.entryDone) return;
    this.entryState.entryDone = true;
    this.entryState.entryElapsed = 4.5;
    this.localPhys.x = 0; this.localPhys.y = 0; this.localPhys.z = HALL_BOUNDS.entryStopZ; this.localPhys.yaw = Math.PI;
    this.hall.leftDoorPivot.rotation.y = 0;
    this.hall.rightDoorPivot.rotation.y = 0;
    this.hall.doorSpillLight.intensity = 0;
    this.callbacks.onEntryProgress?.('PLAYING', 1);
  }

  public syncRoomState(opts: {
    backgroundId: string; companionEnabled: boolean; leaderName: string; isLeader: boolean;
    mySeatIndex: number | null; myMicOn: boolean; mySpeaking: boolean;
    members: SceneMemberInput[]; seats: SeatOccupancyInfo[]; gameState?: VoiceRoomGameStateDto | null;
  }): void {
    this.backgroundId = opts.backgroundId; this.companionEnabled = opts.companionEnabled;
    this.leaderName = opts.leaderName; this.isLeader = opts.isLeader;
    this.myMicOn = opts.myMicOn; this.mySpeaking = opts.mySpeaking;
    const nextGame = opts.gameState ?? null;
    const gameActive = Boolean(nextGame?.active);
    this.gameState = nextGame;
    this.hall.loungeFurnitureGroup.visible = !gameActive;
    this.truthDare.syncGameState(nextGame);

    const myGamePlayer = gameActive && nextGame ? nextGame.players.find((gp) => gp.profileId === this.myProfileId) : undefined;
    if (myGamePlayer && nextGame) {
      if (!this.entryState.entryDone) this.skipEntryCinematic();
      const p = getTruthDareSeatTransform(myGamePlayer.seatSlot, nextGame.players.length);
      this.localGameSeatTarget = { x: p.x, z: p.z, yaw: p.yaw };
      if (!this.wasInGameSeat) { Object.assign(this.localPhys, { x: p.x, y: 0, z: p.z, yaw: p.yaw, vx: 0, vz: 0, speed: 0 }); this.sound.playSofa(true); }
      this.wasInGameSeat = true;
    } else {
      this.localGameSeatTarget = null;
      if (this.wasInGameSeat) {
        const specR = gameActive && nextGame ? getTruthDareSeatTransform(0, nextGame.players.length).spectatorMinRadius + 0.45 : 3.6;
        Object.assign(this.localPhys, { x: 0, y: 0, z: TRUTH_DARE_CENTER.z + specR, yaw: Math.PI, vx: 0, vz: 0, speed: 0 });
        this.sound.playSofa(false); this.wasInGameSeat = false;
      }
      const prevSeat = this.mySeatIndex;
      this.mySeatIndex = gameActive ? null : opts.mySeatIndex;
      if (!gameActive && opts.mySeatIndex !== null && prevSeat !== opts.mySeatIndex) {
        if (!this.entryState.entryDone) this.skipEntryCinematic();
        const s = HALL_SEAT_SLOTS.find((x) => x.seatIndex === opts.mySeatIndex);
        if (s) { Object.assign(this.localPhys, { x: s.x, y: s.y, z: s.z, yaw: s.yaw, vx: 0, vz: 0, speed: 0 }); this.sound.playSofa(true); }
      } else if (!gameActive && prevSeat !== null && opts.mySeatIndex === null) {
        Object.assign(this.localPhys, getStandPositionForSeat(prevSeat)); this.sound.playSofa(false);
      }
    }
    this.seatOccupancy.clear();
    for (const s of opts.seats) this.seatOccupancy.set(s.seatIndex, s);
    this.roster.syncMembers(opts.members, this.localPhys, nextGame);
  }

  public applyRemotePose(pose: RemoteAvatarPose): void { this.roster.applyRemotePose(pose); }
  public triggerEmote(profileId: string, emote: AvatarEmoteId): void { this.roster.triggerEmote(profileId, emote); }

  public play3DGift(opts: {
    giftId: string; tier: 'STARTER' | 'SWEET' | 'LUXURY' | 'MYTHIC'; accent: string;
    senderProfileId: string; recipientProfileIds: string[];
  }): void {
    const from = this.roster.getWorldAnchor(opts.senderProfileId, new THREE.Vector3(0, 1.8, 4.5));
    this.sound.playGift(opts.tier);
    for (const rid of opts.recipientProfileIds) {
      const to = this.roster.getWorldAnchor(rid, new THREE.Vector3(0, 1.5, -5.5));
      this.gifts.launchGift({
        giftId: opts.giftId, tier: opts.tier, accent: opts.accent, from, to,
        onImpact: () => this.triggerEmote(rid, opts.tier === 'MYTHIC' ? 'CHEER' : opts.tier === 'LUXURY' ? 'HEART' : 'CLAP'),
      });
    }
  }

  private handleResize(): void {
    if (this.disposed) return;
    const w = Math.max(480, this.container.clientWidth); const h = Math.max(320, this.container.clientHeight);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h); this.composer.setSize(w, h);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    this.sound.unlock();
    applyKeyToInput(this.keys, e, true);
    if (e.key === ' ' && !this.entryState.entryDone) { e.preventDefault(); this.skipEntryCinematic(); }
  };

  private onKeyUp = (e: KeyboardEvent) => applyKeyToInput(this.keys, e, false);

  private onPointerDown = (e: PointerEvent) => {
    this.sound.unlock();
    this.orbitDrag = { active: true, downX: e.clientX, downY: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: false };
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.orbitDrag.active || !this.entryState.entryDone) return;
    const dx = e.clientX - this.orbitDrag.lastX; const dy = e.clientY - this.orbitDrag.lastY;
    this.orbitDrag.lastX = e.clientX; this.orbitDrag.lastY = e.clientY;
    if (Math.hypot(e.clientX - this.orbitDrag.downX, e.clientY - this.orbitDrag.downY) > 6) this.orbitDrag.moved = true;
    if (this.orbitDrag.moved) { this.camYaw -= dx * 0.0065; this.camPitch = Math.max(0.08, Math.min(0.88, this.camPitch + dy * 0.0045)); }
  };

  private onPointerUp = (e: PointerEvent) => {
    const wasClick = this.orbitDrag.active && !this.orbitDrag.moved && e.button === 0;
    this.orbitDrag.active = false;
    if (!wasClick || !this.entryState.entryDone) return;
    raycastHallInteraction({
      clientX: e.clientX, clientY: e.clientY, dom: this.renderer.domElement, camera: this.camera,
      roster: this.roster, hall: this.hall, companionEnabled: this.companionEnabled,
      onClickAvatar: this.callbacks.onClickAvatar,
      onClickSeat: this.gameState?.active ? undefined : this.callbacks.onClickSeat,
    });
  };

  private onWheel = (e: WheelEvent) => { if (this.entryState.entryDone) this.camDist = Math.max(3.2, Math.min(8.6, this.camDist + e.deltaY * 0.0035)); };
  private onContextMenu = (e: MouseEvent) => e.preventDefault();

  private bindInputs(): void {
    const dom = this.renderer.domElement;
    window.addEventListener('keydown', this.onKeyDown); window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('pointermove', this.onPointerMove); window.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('pointerdown', this.onPointerDown); dom.addEventListener('wheel', this.onWheel, { passive: true });
    dom.addEventListener('contextmenu', this.onContextMenu);
  }

  private loop = (nowMs: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);
    if (document.visibilityState !== 'visible') return;
    if (this.isSoftware && this.lastRenderMs > 0 && nowMs - this.lastRenderMs < 95) return;
    this.lastRenderMs = nowMs;
    const realDt = Math.max(0.001, (nowMs - this.lastMs) / 1000);
    const dt = Math.min(this.isSoftware ? 0.14 : 0.05, realDt);
    this.lastMs = nowMs;
    const elapsed = nowMs / 1000;

    if (!this.entryState.entryDone) {
      stepDoorEntryCinematic({
        dt: Math.min(4.5, realDt), state: this.entryState, hall: this.hall, sound: this.sound, localPhys: this.localPhys,
        camera: this.camera, camPosCurrent: this.camPosCurrent, camLookCurrent: this.camLookCurrent,
        onProgress: this.callbacks.onEntryProgress,
      });
    } else {
      if (this.keys.orbitLeft) this.camYaw += dt * 1.65;
      if (this.keys.orbitRight) this.camYaw -= dt * 1.65;
      const gameActive = Boolean(this.gameState?.active);
      if (this.localGameSeatTarget) {
        const s = 1 - Math.exp(-dt * 8.0);
        this.localPhys.x += (this.localGameSeatTarget.x - this.localPhys.x) * s;
        this.localPhys.z += (this.localGameSeatTarget.z - this.localPhys.z) * s;
        let dYaw = this.localGameSeatTarget.yaw - this.localPhys.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2; while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        this.localPhys.yaw += dYaw * s; this.localPhys.speed = 0;
      } else if (this.mySeatIndex === null) {
        const specMin = gameActive && this.gameState ? getTruthDareSeatTransform(0, this.gameState.players.length).spectatorMinRadius : undefined;
        stepLocalPlayerPhysics(this.localPhys, this.keys, this.camYaw, dt, this.companionEnabled, specMin);
      } else this.localPhys.speed = 0;

      if (gameActive && this.gameState && this.localGameSeatTarget) {
        stepTruthDareTableCamera({ dt, camYaw: this.camYaw, camPitch: this.camPitch, camDist: this.camDist, tableRadius: getTruthDareSeatTransform(0, this.gameState.players.length).tableRadius, camera: this.camera, camPosCurrent: this.camPosCurrent, camLookCurrent: this.camLookCurrent });
      } else {
        stepThirdPersonOrbitCamera({ dt, localPhys: this.localPhys, mySeatIndex: this.mySeatIndex, camYaw: this.camYaw, camPitch: this.camPitch, camDist: this.camDist, camera: this.camera, camPosCurrent: this.camPosCurrent, camLookCurrent: this.camLookCurrent });
      }

      const prompt = gameActive ? null : detectNearbySeatPrompt({
        x: this.localPhys.x, z: this.localPhys.z, mySeatIndex: this.mySeatIndex,
        isLeader: this.isLeader, leaderName: this.leaderName, companionEnabled: this.companionEnabled, seatMap: this.seatOccupancy,
      });
      const pKey = JSON.stringify(prompt);
      if (pKey !== this.lastPromptKey) { this.lastPromptKey = pKey; this.callbacks.onPromptChange?.(prompt); }

      if (nowMs - this.lastPoseEmitMs > 62) {
        this.lastPoseEmitMs = nowMs;
        this.callbacks.onLocalPose?.({
          x: Number(this.localPhys.x.toFixed(3)), y: Number(this.localPhys.y.toFixed(3)), z: Number(this.localPhys.z.toFixed(3)),
          rotY: Number(this.localPhys.yaw.toFixed(3)), speed: Number(this.localPhys.speed.toFixed(2)),
          animState: this.mySeatIndex !== null ? 'SIT' : this.localPhys.speed > 0.15 ? 'WALK' : 'IDLE',
          seatIndex: this.mySeatIndex, micOn: this.myMicOn, speaking: this.mySpeaking,
        });
      }
    }

    this.roster.stepAll({
      dt, elapsed, localPhys: this.localPhys, mySpeaking: this.mySpeaking,
      onLocalFootstep: (brisk) => this.sound.playFootstep(brisk),
    });

    this.truthDare.update(dt, elapsed, this.gameState, (winnerId) => this.triggerEmote(winnerId, 'CHEER'));
    const mythicDim = this.gifts.update(dt, elapsed);
    const seatStates = computeSeatVisualStates({
      entryDone: this.entryState.entryDone, localPhys: this.localPhys,
      mySeatIndex: this.mySeatIndex, seatOccupancy: this.seatOccupancy,
    });
    updateHallAtmosphere(this.hall, this.backgroundId, elapsed, this.companionEnabled, seatStates, mythicDim);

    if (this.callbacks.onProjectedHud && nowMs - this.lastHudMs > 32) {
      this.lastHudMs = nowMs;
      this.callbacks.onProjectedHud(this.roster.projectHud(this.camera, this.container.clientWidth, this.container.clientHeight, this.myMicOn, this.mySpeaking));
    }

    if (this.isSoftware || this.quality === 'LOW' || this.quality === 'MEDIUM') this.renderer.render(this.scene, this.camera);
    else this.composer.render();
  };

  public dispose(): void {
    this.disposed = true; cancelAnimationFrame(this.rafId); this.ro.disconnect();
    window.removeEventListener('keydown', this.onKeyDown); window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('pointermove', this.onPointerMove); window.removeEventListener('pointerup', this.onPointerUp);
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown); dom.removeEventListener('wheel', this.onWheel); dom.removeEventListener('contextmenu', this.onContextMenu);
    this.hall.floorReflector?.dispose(); this.roster.dispose(); this.gifts.dispose(); this.truthDare.dispose(); this.hall.dispose();
    this.velvetBump.dispose(); this.envMap.dispose(); this.sound.dispose(); this.composer.dispose(); this.renderer.dispose();
  }
}
