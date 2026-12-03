import { randomInt, randomUUID } from 'node:crypto';
import type {
  VoiceGameActionInput,
  VoiceGamePlayerDto,
  VoiceGameSpinMode,
  VoiceRoomGameStateDto,
} from '@genx/shared-types';
import { VoiceError } from './repository.js';
import { sanitizeVoiceChatMessage } from './sanitize.js';

const TAU = Math.PI * 2;
const SPIN_DURATION_MS = 3_600;

export type GameActorSummary = {
  profileId: string;
  displayName: string;
  voiceHandle: string;
  level: number;
};

export function normalizeGameState(raw: unknown): VoiceRoomGameStateDto | null {
  if (!raw || typeof raw !== 'object') return null;
  const g = raw as Partial<VoiceRoomGameStateDto>;
  if (!g.active || g.kind !== 'TRUTH_OR_DARE' || !Array.isArray(g.players)) return null;
  return {
    kind: 'TRUTH_OR_DARE',
    active: true,
    spinMode: g.spinMode === 'LEADER_ONLY' ? 'LEADER_ONLY' : 'TURN_BY_TURN',
    phase:
      g.phase === 'READY_TO_SPIN' || g.phase === 'CHOOSING' || g.phase === 'PERFORMING'
        ? g.phase
        : 'WAITING_PLAYERS',
    roundNumber: typeof g.roundNumber === 'number' ? g.roundNumber : 1,
    inviteWave: typeof g.inviteWave === 'number' ? g.inviteWave : 1,
    invitedProfileIds: Array.isArray(g.invitedProfileIds) ? g.invitedProfileIds.map(String) : [],
    declinedProfileIds: Array.isArray(g.declinedProfileIds) ? g.declinedProfileIds.map(String) : [],
    players: g.players.map((p, i) => ({ ...p, seatSlot: i })),
    turnIndex: typeof g.turnIndex === 'number' ? g.turnIndex : 0,
    currentSpinnerProfileId: typeof g.currentSpinnerProfileId === 'string' ? g.currentSpinnerProfileId : null,
    bottleAngle: typeof g.bottleAngle === 'number' ? g.bottleAngle : 0,
    spinStartAngle: typeof g.spinStartAngle === 'number' ? g.spinStartAngle : 0,
    spinStartedAtMs: typeof g.spinStartedAtMs === 'number' ? g.spinStartedAtMs : null,
    spinDurationMs: typeof g.spinDurationMs === 'number' ? g.spinDurationMs : SPIN_DURATION_MS,
    selectedProfileId: typeof g.selectedProfileId === 'string' ? g.selectedProfileId : null,
    lastSelectedProfileId: typeof g.lastSelectedProfileId === 'string' ? g.lastSelectedProfileId : null,
    selectedChoice: g.selectedChoice === 'TRUTH' || g.selectedChoice === 'DARE' ? g.selectedChoice : null,
    prompts: Array.isArray(g.prompts) ? g.prompts : [],
    activePromptId: typeof g.activePromptId === 'string' ? g.activePromptId : null,
    canReinvite: Boolean(g.canReinvite),
    updatedAtMs: typeof g.updatedAtMs === 'number' ? g.updatedAtMs : Date.now(),
  };
}

function resolveSpinner(
  players: VoiceGamePlayerDto[],
  spinMode: VoiceGameSpinMode,
  turnIndex: number,
  ownerProfileId: string,
): { turnIndex: number; currentSpinnerProfileId: string | null } {
  if (players.length === 0) return { turnIndex: 0, currentSpinnerProfileId: null };
  const safeTurn = ((turnIndex % players.length) + players.length) % players.length;
  if (spinMode === 'LEADER_ONLY') {
    return { turnIndex: safeTurn, currentSpinnerProfileId: ownerProfileId };
  }
  return { turnIndex: safeTurn, currentSpinnerProfileId: players[safeTurn]?.profileId ?? null };
}

function reindexPlayers(players: VoiceGamePlayerDto[]): VoiceGamePlayerDto[] {
  return players.map((p, idx) => ({ ...p, seatSlot: idx }));
}

/** Removes a player from the circular table (Leave Game / Leave Room / Kick) and rearranges remaining seats */
export function removePlayerFromGame(
  rawState: VoiceRoomGameStateDto | null,
  profileId: string,
  ownerProfileId: string,
  nowMs: number,
): { next: VoiceRoomGameStateDto | null; removed: boolean } {
  if (!rawState || !rawState.active) return { next: rawState, removed: false };
  const idx = rawState.players.findIndex((p) => p.profileId === profileId);
  const invited = rawState.invitedProfileIds.filter((id) => id !== profileId);
  const declined = rawState.declinedProfileIds.filter((id) => id !== profileId);
  if (idx === -1) {
    if (invited.length === rawState.invitedProfileIds.length && declined.length === rawState.declinedProfileIds.length) {
      return { next: rawState, removed: false };
    }
    return { next: { ...rawState, invitedProfileIds: invited, declinedProfileIds: declined, updatedAtMs: nowMs }, removed: false };
  }

  const remaining = reindexPlayers(rawState.players.filter((p) => p.profileId !== profileId));
  let nextTurn = rawState.turnIndex;
  if (idx < nextTurn) nextTurn = Math.max(0, nextTurn - 1);
  const { turnIndex, currentSpinnerProfileId } = resolveSpinner(remaining, rawState.spinMode, nextTurn, ownerProfileId);

  const wasSelected = rawState.selectedProfileId === profileId;
  const tooFew = remaining.length < 2;
  let phase = rawState.phase;
  let selectedProfileId = rawState.selectedProfileId;
  let selectedChoice = rawState.selectedChoice;
  let prompts = rawState.prompts;
  let activePromptId = rawState.activePromptId;
  let canReinvite = rawState.canReinvite;

  if (tooFew || wasSelected) {
    phase = tooFew ? 'WAITING_PLAYERS' : 'READY_TO_SPIN';
    selectedProfileId = null;
    selectedChoice = null;
    prompts = [];
    activePromptId = null;
    canReinvite = true;
  }

  return {
    removed: true,
    next: {
      ...rawState, players: remaining, invitedProfileIds: invited, declinedProfileIds: declined,
      turnIndex, currentSpinnerProfileId, phase, selectedProfileId, selectedChoice,
      prompts, activePromptId, canReinvite, updatedAtMs: nowMs,
    },
  };
}

/** Pure state machine handling all Truth & Dare leader controls, invites, dynamic circle seats, spins & prompts */
export function applyVoiceGameAction(ctx: {
  state: VoiceRoomGameStateDto | null;
  ownerProfileId: string;
  actor: GameActorSummary;
  activeMembers: GameActorSummary[];
  action: VoiceGameActionInput;
  nowMs: number;
}): {
  next: VoiceRoomGameStateDto | null;
  systemMessageText: string | null;
  clearLoungeSeats?: boolean;
} {
  const { state, ownerProfileId, actor, activeMembers, action, nowMs } = ctx;
  const isOwner = actor.profileId === ownerProfileId;

  if (action.action === 'START') {
    if (!isOwner) throw new VoiceError(403, 'OWNER_ONLY', 'Only the room leader can enable Truth & Dare.');
    const spinMode: VoiceGameSpinMode = action.spinMode ?? 'TURN_BY_TURN';
    const leaderPlayer: VoiceGamePlayerDto = {
      profileId: actor.profileId,
      displayName: actor.displayName,
      voiceHandle: actor.voiceHandle,
      level: actor.level,
      seatSlot: 0,
      joinedAtMs: nowMs,
    };
    const invitedProfileIds = activeMembers
      .map((m) => m.profileId)
      .filter((id) => id !== actor.profileId);

    return {
      next: {
        kind: 'TRUTH_OR_DARE', active: true, spinMode, phase: 'WAITING_PLAYERS', roundNumber: 1, inviteWave: 1,
        invitedProfileIds, declinedProfileIds: [], players: [leaderPlayer], turnIndex: 0,
        currentSpinnerProfileId: actor.profileId, bottleAngle: 0, spinStartAngle: 0, spinStartedAtMs: null,
        spinDurationMs: SPIN_DURATION_MS, selectedProfileId: null, lastSelectedProfileId: null,
        selectedChoice: null, prompts: [], activePromptId: null, canReinvite: true, updatedAtMs: nowMs,
      },
      clearLoungeSeats: true,
      systemMessageText: `${actor.displayName} started Truth & Dare (${spinMode === 'LEADER_ONLY' ? 'Leader Spins' : 'One-by-One'})! Accept your invite to take a seat at the circle table.`,
    };
  }

  if (!state || !state.active) {
    throw new VoiceError(409, 'VOICE_GAME_NOT_ACTIVE', 'No Truth & Dare game is active in this hall.');
  }

  if (action.action === 'END') {
    if (!isOwner) throw new VoiceError(403, 'OWNER_ONLY', 'Only the room leader can end Truth & Dare.');
    return {
      next: null,
      systemMessageText: `${actor.displayName} ended Truth & Dare. Penthouse lounge seating restored.`,
    };
  }

  if (action.action === 'UPDATE_SETTINGS') {
    if (!isOwner) throw new VoiceError(403, 'OWNER_ONLY', 'Only the room leader can change game settings.');
    const spinMode: VoiceGameSpinMode = action.spinMode ?? state.spinMode;
    const { turnIndex, currentSpinnerProfileId } = resolveSpinner(state.players, spinMode, state.turnIndex, ownerProfileId);
    return {
      next: { ...state, spinMode, turnIndex, currentSpinnerProfileId, updatedAtMs: nowMs },
      systemMessageText: `Spin control changed to ${spinMode === 'LEADER_ONLY' ? 'Leader Only' : 'One by One (Each Player)'}.`,
    };
  }

  if (action.action === 'SEND_INVITE') {
    if (!isOwner) throw new VoiceError(403, 'OWNER_ONLY', 'Only the room leader can invite players.');
    if (state.phase !== 'WAITING_PLAYERS' && state.phase !== 'READY_TO_SPIN') {
      throw new VoiceError(409, 'WAIT_FOR_ROUND_END', 'Finish the current spin before inviting new players.');
    }
    const seatedSet = new Set(state.players.map((p) => p.profileId));
    const invitedProfileIds = activeMembers.map((m) => m.profileId).filter((id) => !seatedSet.has(id));
    if (invitedProfileIds.length === 0) {
      throw new VoiceError(409, 'NO_SPECTATORS_TO_INVITE', 'Everyone in the hall is already seated at the game table.');
    }
    return {
      next: {
        ...state,
        inviteWave: state.inviteWave + 1,
        invitedProfileIds,
        declinedProfileIds: [],
        updatedAtMs: nowMs,
      },
      systemMessageText: `${actor.displayName} sent a new Truth & Dare invite to spectators in the hall!`,
    };
  }

  if (action.action === 'RESPOND_INVITE') {
    if (!state.invitedProfileIds.includes(actor.profileId)) {
      throw new VoiceError(403, 'NO_PENDING_GAME_INVITE', 'Wait for the leader to send a game invite after the next spin.');
    }
    const remainingInvites = state.invitedProfileIds.filter((id) => id !== actor.profileId);
    if (!action.accept) {
      return {
        next: {
          ...state,
          invitedProfileIds: remainingInvites,
          declinedProfileIds: [...new Set([...state.declinedProfileIds, actor.profileId])],
          updatedAtMs: nowMs,
        },
        systemMessageText: `${actor.displayName} is watching Truth & Dare from the lounge.`,
      };
    }
    if (state.players.some((p) => p.profileId === actor.profileId)) {
      return { next: { ...state, invitedProfileIds: remainingInvites, updatedAtMs: nowMs }, systemMessageText: null };
    }
    const nextPlayers = reindexPlayers([
      ...state.players,
      {
        profileId: actor.profileId,
        displayName: actor.displayName,
        voiceHandle: actor.voiceHandle,
        level: actor.level,
        seatSlot: state.players.length,
        joinedAtMs: nowMs,
      },
    ]);
    const { turnIndex, currentSpinnerProfileId } = resolveSpinner(nextPlayers, state.spinMode, state.turnIndex, ownerProfileId);
    const nextPhase = state.phase === 'WAITING_PLAYERS' && nextPlayers.length >= 2 ? 'READY_TO_SPIN' : state.phase;
    return {
      next: {
        ...state, players: nextPlayers, invitedProfileIds: remainingInvites,
        declinedProfileIds: state.declinedProfileIds.filter((id) => id !== actor.profileId),
        turnIndex, currentSpinnerProfileId, phase: nextPhase, updatedAtMs: nowMs,
      },
      systemMessageText: `${actor.displayName} joined the Truth & Dare circle (${nextPlayers.length} players seated)!`,
    };
  }

  if (action.action === 'LEAVE_GAME') {
    if (!state.players.some((p) => p.profileId === actor.profileId)) {
      throw new VoiceError(409, 'NOT_IN_GAME', 'You are not seated in Truth & Dare.');
    }
    const { next } = removePlayerFromGame(state, actor.profileId, ownerProfileId, nowMs);
    return {
      next,
      systemMessageText: `${actor.displayName} left the Truth & Dare circle and is now watching from the hall.`,
    };
  }

  if (action.action === 'SPIN') {
    if (state.players.length < 2) {
      throw new VoiceError(409, 'NEED_MORE_PLAYERS', 'At least 2 players must join the circle before spinning the bottle.');
    }
    if (state.phase !== 'READY_TO_SPIN') {
      throw new VoiceError(409, 'SPIN_NOT_READY', 'Finish the current round before spinning again.');
    }
    const authorizedId = state.spinMode === 'LEADER_ONLY' ? ownerProfileId : state.currentSpinnerProfileId;
    if (actor.profileId !== authorizedId) {
      throw new VoiceError(
        403,
        state.spinMode === 'LEADER_ONLY' ? 'LEADER_SPIN_ONLY' : 'NOT_YOUR_TURN',
        state.spinMode === 'LEADER_ONLY' ? 'Only the leader can spin the bottle in Leader Only mode.' : 'Wait for your turn to spin the bottle.',
      );
    }

    const n = state.players.length;
    let targetIdx = randomInt(0, n);
    if (n >= 2 && state.players[targetIdx]?.profileId === state.lastSelectedProfileId) {
      targetIdx = randomInt(0, n);
    }
    const target = state.players[targetIdx]!;
    const targetAngle = (targetIdx / n) * TAU;
    const spinStartAngle = state.bottleAngle;
    const curMod = ((spinStartAngle % TAU) + TAU) % TAU;
    const delta = ((targetAngle - curMod) + TAU) % TAU;
    const revs = 6 + randomInt(0, 3);
    const bottleAngle = Number((spinStartAngle + revs * TAU + delta).toFixed(4));

    return {
      next: {
        ...state, phase: 'CHOOSING', spinStartAngle, bottleAngle, spinStartedAtMs: nowMs, spinDurationMs: SPIN_DURATION_MS,
        selectedProfileId: target.profileId, lastSelectedProfileId: target.profileId,
        selectedChoice: null, prompts: [], activePromptId: null, canReinvite: false, updatedAtMs: nowMs,
      },
      systemMessageText: `${actor.displayName} spun the bottle!`,
    };
  }

  if (action.action === 'CHOOSE') {
    if (state.phase !== 'CHOOSING') throw new VoiceError(409, 'NOT_CHOOSING_PHASE', 'Wait for the bottle to land first.');
    if (actor.profileId !== state.selectedProfileId) {
      throw new VoiceError(403, 'NOT_SELECTED_PLAYER', 'Only the player the bottle pointed to can choose Truth or Dare.');
    }
    const choice = action.choice;
    if (!choice) throw new VoiceError(400, 'CHOICE_REQUIRED', 'Choose TRUTH or DARE.');
    return {
      next: {
        ...state,
        selectedChoice: choice,
        phase: 'PERFORMING',
        updatedAtMs: nowMs,
      },
      systemMessageText: `${actor.displayName} chose ${choice === 'TRUTH' ? 'TRUTH' : 'DARE'}! Give them a ${choice.toLowerCase()} in the game panel or over voice.`,
    };
  }

  if (action.action === 'SUBMIT_PROMPT') {
    if (state.phase !== 'PERFORMING' || !state.selectedChoice) {
      throw new VoiceError(409, 'NOT_PERFORMING_PHASE', 'Wait until the chosen player selects Truth or Dare.');
    }
    if (actor.profileId === state.selectedProfileId) {
      throw new VoiceError(403, 'CANNOT_PROMPT_SELF', 'Other players give you the Truth or Dare!');
    }
    const san = sanitizeVoiceChatMessage(action.text ?? '');
    if (!san.body || san.body.length < 2) throw new VoiceError(400, 'EMPTY_PROMPT', 'Write a Truth or Dare prompt.');
    const entry = {
      id: randomUUID(),
      authorProfileId: actor.profileId,
      authorName: actor.displayName,
      choice: state.selectedChoice,
      text: san.body.slice(0, 220),
      createdAtMs: nowMs,
    };
    const prompts = [...state.prompts.slice(-19), entry];
    return {
      next: {
        ...state,
        prompts,
        activePromptId: state.activePromptId ?? entry.id,
        updatedAtMs: nowMs,
      },
      systemMessageText: `${actor.displayName} gave a ${state.selectedChoice}: "${entry.text}"`,
    };
  }

  if (action.action === 'SELECT_PROMPT') {
    if (state.phase !== 'PERFORMING') throw new VoiceError(409, 'NOT_PERFORMING_PHASE', 'No active Truth/Dare round.');
    if (!isOwner && actor.profileId !== state.selectedProfileId) {
      throw new VoiceError(403, 'CANNOT_SELECT_PROMPT', 'Only the leader or chosen player can highlight a prompt.');
    }
    if (!action.promptId || !state.prompts.some((p) => p.id === action.promptId)) {
      throw new VoiceError(404, 'PROMPT_NOT_FOUND', 'Prompt not found.');
    }
    return { next: { ...state, activePromptId: action.promptId, updatedAtMs: nowMs }, systemMessageText: null };
  }

  if (action.action === 'COMPLETE_ROUND') {
    if (state.phase !== 'CHOOSING' && state.phase !== 'PERFORMING') {
      throw new VoiceError(409, 'NO_ACTIVE_ROUND', 'Spin the bottle first.');
    }
    if (!isOwner && actor.profileId !== state.selectedProfileId) {
      throw new VoiceError(403, 'CANNOT_COMPLETE_ROUND', 'Only the leader or the chosen player can complete this turn.');
    }
    const nextTurn = state.players.length > 0 ? (state.turnIndex + 1) % state.players.length : 0;
    const { turnIndex, currentSpinnerProfileId } = resolveSpinner(state.players, state.spinMode, nextTurn, ownerProfileId);
    const nextPhase = state.players.length >= 2 ? 'READY_TO_SPIN' : 'WAITING_PLAYERS';
    return {
      next: {
        ...state, roundNumber: state.roundNumber + 1, turnIndex, currentSpinnerProfileId, phase: nextPhase,
        selectedProfileId: null, selectedChoice: null, prompts: [], activePromptId: null, canReinvite: true, updatedAtMs: nowMs,
      },
      systemMessageText: `Round ${state.roundNumber} complete! Ready for Round ${state.roundNumber + 1} (Leader can invite spectators before spinning).`,
    };
  }

  throw new VoiceError(400, 'UNKNOWN_GAME_ACTION', 'Unknown game action.');
}
