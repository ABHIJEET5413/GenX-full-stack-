import {
  BASE_SUPPORT_HALF,
  BLOCK_SUPPORT_HALF,
  type BlockSkinId,
  type PlacedBlockState,
} from './tower-types';

const ROTATING_SKINS: BlockSkinId[] = ['TERRACOTTA', 'HARBOR', 'SANDSTONE', 'SAGE', 'BRASS'];

export function pickSkinForFloor(floor: number): BlockSkinId {
  if (floor <= 1) return 'LOBBY';
  if (floor % 10 === 0) return 'TERRACE';
  return ROTATING_SKINS[(floor - 2) % ROTATING_SKINS.length]!;
}

export interface StabilityAnalysis {
  instability: number;
  leanSign: number;
  weakestJoint: number;
}

/**
 * Computes real physical center-of-mass overhang at every floor joint j (0 = foundation).
 * When instability >= 1.0, the upper tower's COM has exited joint j's support envelope.
 */
export function analyzeTowerStability(blocks: readonly PlacedBlockState[]): StabilityAnalysis {
  const n = blocks.length;
  if (n === 0) return { instability: 0, leanSign: 0, weakestJoint: 0 };

  let maxRatio = 0;
  let dominantSign = 0;
  let weakestJoint = 0;
  let runningSumX = 0;
  let aboveCount = 0;

  for (let j = n - 1; j >= 0; j -= 1) {
    runningSumX += blocks[j]!.baseX;
    aboveCount += 1;
    const comAboveX = runningSumX / aboveCount;
    const supportX = j === 0 ? 0 : blocks[j - 1]!.baseX;
    const safeHalf = j === 0 ? BASE_SUPPORT_HALF : BLOCK_SUPPORT_HALF;
    const delta = comAboveX - supportX;
    const heightLeverage = 1 + Math.max(0, aboveCount - 3) * 0.025;
    const ratio = (Math.abs(delta) * heightLeverage) / safeHalf;

    if (ratio > maxRatio) {
      maxRatio = ratio;
      dominantSign = delta === 0 ? 0 : Math.sign(delta);
      weakestJoint = j;
    }
  }

  return { instability: maxRatio, leanSign: dominantSign, weakestJoint };
}

export function zAngleToQuat(rad: number): [number, number, number, number] {
  const half = rad * 0.5;
  return [0, 0, Math.sin(half), Math.cos(half)];
}
