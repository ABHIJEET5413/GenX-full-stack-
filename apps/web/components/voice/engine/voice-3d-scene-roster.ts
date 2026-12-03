'use client';

import * as THREE from 'three';
import type { VoiceRoomGameStateDto } from '../../../lib/voice-api';
import {
  createHumanAvatarRig,
  triggerAvatarEmote,
  updateHumanAvatarRig,
  type HumanAvatarRig,
} from './voice-3d-avatar';
import type { LocalPlayerPhysics } from './voice-3d-controller';
import { getTruthDareSeatTransform, TRUTH_DARE_CENTER } from './voice-3d-truth-dare';
import { HALL_SEAT_SLOTS, type AvatarEmoteId, type VoiceAvatarConfig } from './voice-3d-types';

export type SceneMemberInput = {
  profileId: string;
  displayName: string;
  level: number;
  levelEmoji: string;
  role: 'OWNER' | 'MODERATOR' | 'LISTENER';
  seatIndex: number | null;
  micOn: boolean;
  speaking: boolean;
  hasPartnerBond: boolean;
  avatarConfig: VoiceAvatarConfig;
};

export type RemoteAvatarPose = {
  profileId: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  speed: number;
  seatIndex: number | null;
  speaking: boolean;
};

export type ProjectedAvatarHud = {
  profileId: string;
  displayName: string;
  level: number;
  role: 'OWNER' | 'MODERATOR' | 'LISTENER';
  speaking: boolean;
  micOn: boolean;
  x: number;
  y: number;
  visible: boolean;
};

type AvatarEntity = {
  profileId: string;
  configKey: string;
  rig: HumanAvatarRig;
  hitMesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  yaw: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  targetYaw: number;
  speed: number;
  info: SceneMemberInput;
};

const SPAWN_RING: ReadonlyArray<[number, number]> = [
  [0, 4.5], [-1.5, 4.6], [1.5, 4.6], [-1.4, 2.2], [1.4, 2.2], [-2.1, 4.8], [2.1, 4.8], [0, 3.6],
];

/** Manages all multiplayer 3D avatars (up to 8), smooth interpolation, raycast picking & HUD projection */
export class Voice3DAvatarRoster {
  private avatars = new Map<string, AvatarEntity>();
  private clickMeshes = new Map<THREE.Object3D, string>();
  private projVec = new THREE.Vector3();
  private gameState: VoiceRoomGameStateDto | null = null;

  constructor(
    private readonly scene: THREE.Scene,
    private readonly velvetBump: THREE.Texture,
    private readonly myProfileId: string,
  ) {}

  public syncMembers(members: SceneMemberInput[], localPhys: LocalPlayerPhysics, gameState: VoiceRoomGameStateDto | null = null): void {
    this.gameState = gameState;
    const gameActive = Boolean(gameState?.active);
    const activeIds = new Set(members.map((m) => m.profileId));
    for (const [pid, ent] of this.avatars.entries()) {
      if (!activeIds.has(pid)) {
        this.scene.remove(ent.rig.root);
        this.clickMeshes.delete(ent.hitMesh);
        ent.rig.dispose();
        this.avatars.delete(pid);
      }
    }

    members.forEach((member, idx) => {
      const cfgKey = JSON.stringify(member.avatarConfig);
      let ent = this.avatars.get(member.profileId);
      if (!ent || ent.configKey !== cfgKey) {
        if (ent) {
          this.scene.remove(ent.rig.root);
          this.clickMeshes.delete(ent.hitMesh);
          ent.rig.dispose();
        }
        const rig = createHumanAvatarRig(member.avatarConfig, this.velvetBump);
        const hitMesh = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.38, 1.25, 4, 8),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
        );
        hitMesh.position.y = 0.96;
        rig.root.add(hitMesh);
        this.clickMeshes.set(hitMesh, member.profileId);
        this.scene.add(rig.root);

        const spawn = SPAWN_RING[idx % SPAWN_RING.length]!;
        const isMe = member.profileId === this.myProfileId;
        const initX = isMe ? localPhys.x : spawn[0];
        const initZ = isMe ? localPhys.z : spawn[1];
        ent = {
          profileId: member.profileId, configKey: cfgKey, rig, hitMesh,
          x: initX, y: 0, z: initZ, yaw: Math.PI,
          targetX: initX, targetY: 0, targetZ: initZ, targetYaw: Math.PI,
          speed: 0, info: member,
        };
        rig.root.position.set(initX, 0, initZ);
        this.avatars.set(member.profileId, ent);
      } else {
        ent.info = member;
      }

      if (member.profileId !== this.myProfileId) {
        const gamePlayer = gameActive && gameState ? gameState.players.find((gp) => gp.profileId === member.profileId) : undefined;
        if (gamePlayer && gameState) {
          const pose = getTruthDareSeatTransform(gamePlayer.seatSlot, gameState.players.length);
          ent.targetX = pose.x;
          ent.targetY = 0;
          ent.targetZ = pose.z;
          ent.targetYaw = pose.yaw;
          ent.speed = 0;
        } else if (gameActive && gameState) {
          // Ensure standing spectators remain cleanly outside the Truth & Dare circle watching inward
          const specR = getTruthDareSeatTransform(0, gameState.players.length).spectatorMinRadius + 0.35;
          const dx = ent.targetX - TRUTH_DARE_CENTER.x;
          const dz = ent.targetZ - TRUTH_DARE_CENTER.z;
          if (Math.hypot(dx, dz) < specR) {
            const ang = (idx * 1.15) + 0.45;
            ent.targetX = TRUTH_DARE_CENTER.x + Math.sin(ang) * specR;
            ent.targetZ = TRUTH_DARE_CENTER.z + Math.cos(ang) * specR;
            ent.targetYaw = ang + Math.PI;
            ent.speed = 0;
          }
        } else if (member.seatIndex !== null) {
          const slot = HALL_SEAT_SLOTS.find((s) => s.seatIndex === member.seatIndex);
          if (slot) {
            ent.targetX = slot.x;
            ent.targetY = slot.y;
            ent.targetZ = slot.z;
            ent.targetYaw = slot.yaw;
            ent.speed = 0;
          }
        }
      }
    });
  }

  public applyRemotePose(pose: RemoteAvatarPose): void {
    if (pose.profileId === this.myProfileId) return;
    const ent = this.avatars.get(pose.profileId);
    if (!ent) return;
    if (this.gameState?.active) {
      if (this.gameState.players.some((gp) => gp.profileId === pose.profileId)) return;
      ent.targetX = pose.x; ent.targetY = 0; ent.targetZ = pose.z; ent.targetYaw = pose.rotY; ent.speed = pose.speed;
      return;
    }
    if (pose.seatIndex !== null) {
      const slot = HALL_SEAT_SLOTS.find((s) => s.seatIndex === pose.seatIndex);
      if (slot) {
        ent.targetX = slot.x; ent.targetY = slot.y; ent.targetZ = slot.z; ent.targetYaw = slot.yaw; ent.speed = 0;
        return;
      }
    }
    ent.targetX = pose.x; ent.targetY = pose.y; ent.targetZ = pose.z; ent.targetYaw = pose.rotY; ent.speed = pose.speed;
  }

  public triggerEmote(profileId: string, emote: AvatarEmoteId): void {
    const ent = this.avatars.get(profileId);
    if (ent) triggerAvatarEmote(ent.rig, emote);
  }

  public getWorldAnchor(profileId: string, fallback: THREE.Vector3): THREE.Vector3 {
    const ent = this.avatars.get(profileId);
    return ent ? new THREE.Vector3(ent.x, ent.y + 1.55, ent.z) : fallback.clone();
  }

  public pickAvatar(ray: THREE.Raycaster): string | null {
    const hits = ray.intersectObjects([...this.clickMeshes.keys()], false);
    if (hits.length === 0) return null;
    return this.clickMeshes.get(hits[0]!.object) ?? null;
  }

  public stepAll(opts: {
    dt: number;
    elapsed: number;
    localPhys: LocalPlayerPhysics;
    mySpeaking: boolean;
    onLocalFootstep: (brisk: boolean) => void;
  }): void {
    const smoothRemote = 1 - Math.exp(-opts.dt * 9.5);
    for (const ent of this.avatars.values()) {
      const isMe = ent.profileId === this.myProfileId;
      if (isMe) {
        ent.x = opts.localPhys.x; ent.y = opts.localPhys.y; ent.z = opts.localPhys.z;
        ent.yaw = opts.localPhys.yaw; ent.speed = opts.localPhys.speed;
      } else {
        ent.x += (ent.targetX - ent.x) * smoothRemote;
        ent.y += (ent.targetY - ent.y) * smoothRemote;
        ent.z += (ent.targetZ - ent.z) * smoothRemote;
        let dYaw = ent.targetYaw - ent.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        ent.yaw += dYaw * smoothRemote;
      }
      ent.rig.root.position.set(ent.x, ent.y, ent.z);
      ent.rig.root.rotation.y = ent.yaw;

      const inGameSeat = Boolean(this.gameState?.active && this.gameState.players.some((gp) => gp.profileId === ent.profileId));
      const isSeated = this.gameState?.active ? inGameSeat : ent.info.seatIndex !== null;
      const slot = !this.gameState?.active && ent.info.seatIndex !== null ? HALL_SEAT_SLOTS.find((s) => s.seatIndex === ent.info.seatIndex) : undefined;
      updateHumanAvatarRig(ent.rig, {
        dt: opts.dt,
        elapsed: opts.elapsed,
        moveSpeed: isSeated ? 0 : ent.speed,
        turnRate: isMe ? opts.localPhys.turnRate : 0,
        seated: isSeated,
        seatHeight: inGameSeat ? 0.44 : slot ? slot.sitSeatHeight - slot.y : 0.45,
        speaking: isMe ? opts.mySpeaking : ent.info.speaking,
        hasPartnerBond: ent.info.hasPartnerBond,
        onFootstep: isMe ? opts.onLocalFootstep : undefined,
      });
    }
  }

  public projectHud(camera: THREE.Camera, width: number, height: number, myMicOn: boolean, mySpeaking: boolean): ProjectedAvatarHud[] {
    const out: ProjectedAvatarHud[] = [];
    for (const ent of this.avatars.values()) {
      const isSeated = this.gameState?.active
        ? this.gameState.players.some((gp) => gp.profileId === ent.profileId)
        : ent.info.seatIndex !== null;
      const headY = ent.y + (isSeated ? 1.54 : 1.92);
      this.projVec.set(ent.x, headY, ent.z).project(camera);
      const visible = this.projVec.z > -1 && this.projVec.z < 1 && Math.abs(this.projVec.x) <= 1.1 && Math.abs(this.projVec.y) <= 1.1;
      const isMe = ent.profileId === this.myProfileId;
      out.push({
        profileId: ent.profileId,
        displayName: ent.info.displayName,
        level: ent.info.level,
        role: ent.info.role,
        speaking: isMe ? mySpeaking : ent.info.speaking,
        micOn: isMe ? myMicOn : ent.info.micOn,
        x: (this.projVec.x * 0.5 + 0.5) * width,
        y: (-this.projVec.y * 0.5 + 0.5) * height,
        visible,
      });
    }
    return out;
  }

  public dispose(): void {
    for (const ent of this.avatars.values()) ent.rig.dispose();
    this.avatars.clear();
    this.clickMeshes.clear();
  }
}
