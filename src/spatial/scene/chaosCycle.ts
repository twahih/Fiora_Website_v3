/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type QualityTier = 'high' | 'balanced' | 'minimal';

export type ChaosDomain = 'strata' | 'iris';

export type ChaosGlyphKind =
  | 'formula'
  | 'matrix'
  | 'curve'
  | 'reticle'
  | 'flow'
  | 'heatmap';

export interface FragmentSpec {
  id: number;
  domain: ChaosDomain;
  glyphKind: ChaosGlyphKind;
  label: string;
  aspectRatio: number;
  sizeFactor: number;
  initialSpin: number;
  tierThreshold: QualityTier;
  chaosOffset: [number, number, number];
  orderRadius: number;
  orderAngle: number;
  orderY: number;
  phaseShift: number;
}

export interface ChaosPhaseState {
  cycleProgress: number; // 0..1 over 16s
  orderFactor: number; // 0 (chaos) .. 1 (ordered living system)
  stageLabel: 'fragmented' | 'converging' | 'ordered' | 'releasing';
  visibilityFloor: number;
}

export const CHAOS_CYCLE_SECONDS = 12;
export const MIN_HOME_SCREEN_HEIGHT_FRACTION = 0.046;

const STRATA_ARTIFACTS: Array<{ kind: ChaosGlyphKind; label: string; aspect: number }> = [
  { kind: 'formula', label: 'LCR · 138%', aspect: 2.3 },
  { kind: 'curve', label: 'Δr +100 bps', aspect: 2.3 },
  { kind: 'matrix', label: 'NIM · 2.40%', aspect: 2.3 },
  { kind: 'curve', label: 'CASH CORRIDOR', aspect: 2.3 },
  { kind: 'formula', label: 'CET1 · +3.1pp', aspect: 2.3 },
];

const IRIS_ARTIFACTS: Array<{ kind: ChaosGlyphKind; label: string; aspect: number }> = [
  { kind: 'reticle', label: 'ZONE A · 28', aspect: 2.3 },
  { kind: 'flow', label: 'FLOW · 42/min', aspect: 2.3 },
  { kind: 'heatmap', label: 'DWELL · 3.1m', aspect: 2.3 },
  { kind: 'reticle', label: 'ZERO FOOTAGE', aspect: 2.3 },
  { kind: 'flow', label: 'OCC · 74%', aspect: 2.3 },
];

export function computeWorldSizeForScreenFraction(
  distanceToCamera: number,
  fovDeg = 44,
  screenHeightFraction = MIN_HOME_SCREEN_HEIGHT_FRACTION,
): number {
  const halfFovRad = ((fovDeg * 0.5) * Math.PI) / 180;
  const visibleHeight = 2 * Math.max(4, distanceToCamera) * Math.tan(halfFovRad);
  return visibleHeight * screenHeightFraction;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function evaluateChaosPhase(elapsedSec: number): ChaosPhaseState {
  const wrapped = ((elapsedSec % CHAOS_CYCLE_SECONDS) + CHAOS_CYCLE_SECONDS) % CHAOS_CYCLE_SECONDS;
  const u = wrapped / CHAOS_CYCLE_SECONDS;

  if (u < 0.16) {
    const conv = smoothstep(0.0, 0.16, u);
    return {
      cycleProgress: u,
      orderFactor: conv * 0.15,
      stageLabel: 'fragmented',
      visibilityFloor: 0.45 + 0.18 * conv,
    };
  }
  if (u < 0.36) {
    const conv = smoothstep(0.16, 0.36, u);
    return {
      cycleProgress: u,
      orderFactor: 0.15 + 0.85 * conv,
      stageLabel: 'converging',
      visibilityFloor: 0.63 + 0.32 * conv,
    };
  }
  if (u < 0.84) {
    return {
      cycleProgress: u,
      orderFactor: 1,
      stageLabel: 'ordered',
      visibilityFloor: 0.92,
    };
  }
  const rel = smoothstep(0.84, 1.0, u);
  return {
    cycleProgress: u,
    orderFactor: 1 - rel,
    stageLabel: 'releasing',
    visibilityFloor: 0.92 - 0.47 * rel,
  };
}

export function createFragmentSpecs(total = 10): FragmentSpec[] {
  const specs: FragmentSpec[] = [];
  const perDomain = Math.max(1, Math.floor(total / 2));

  for (let i = 0; i < total; i += 1) {
    const isStrata = i % 2 === 0;
    const idxInDomain = Math.floor(i / 2);
    const domain: ChaosDomain = isStrata ? 'strata' : 'iris';
    const bank = isStrata ? STRATA_ARTIFACTS : IRIS_ARTIFACTS;
    const chosen = bank[idxInDomain % bank.length];

    // Local coordinates around each parent giant (Strata or Iris) — zero crossing over FIORA Core
    const orderAngle = (idxInDomain / perDomain) * Math.PI * 2 + (isStrata ? 0.3 : 1.0);
    const chaosRadius = 6.2 + (idxInDomain % 2) * 1.15;
    const chaosAngle = orderAngle + (idxInDomain % 2 === 0 ? 0.55 : -0.62);

    const chaosX = Math.cos(chaosAngle) * chaosRadius;
    const chaosY = ((idxInDomain % 3) - 1) * 1.85;
    const chaosZ = Math.sin(chaosAngle) * chaosRadius;

    const orderRadius = 4.35;
    const orderY = Math.sin(orderAngle * 2) * 0.55 + 0.65;

    const tierThreshold: QualityTier =
      idxInDomain < 3 ? 'minimal' : idxInDomain < 4 ? 'balanced' : 'high';

    specs.push({
      id: i,
      domain,
      glyphKind: chosen.kind,
      label: chosen.label,
      aspectRatio: chosen.aspect,
      sizeFactor: 0.92 + (idxInDomain % 2) * 0.08,
      initialSpin: ((idxInDomain % 2 === 0 ? 1 : -1) * 0.32),
      tierThreshold,
      chaosOffset: [chaosX, chaosY, chaosZ],
      orderRadius,
      orderAngle,
      orderY,
      phaseShift: i * 0.85,
    });
  }
  return specs;
}

export function isFragmentActiveForTier(
  threshold: QualityTier,
  activeTier: QualityTier,
): boolean {
  if (activeTier === 'high') return true;
  if (activeTier === 'balanced') return threshold !== 'high';
  return threshold === 'minimal';
}

export class AdaptiveQualityMonitor {
  private tier: QualityTier = 'high';
  private emaDelta = 1 / 60;
  private slowAccumSec = 0;
  private fastAccumSec = 0;

  public getTier(): QualityTier {
    return this.tier;
  }

  public sample(rawDeltaSec: number): QualityTier {
    const dt = Math.max(0.004, Math.min(0.12, rawDeltaSec));
    this.emaDelta = this.emaDelta * 0.9 + dt * 0.1;

    if (this.emaDelta > 0.042) {
      this.slowAccumSec += dt;
      this.fastAccumSec = 0;
      if (this.slowAccumSec > 1.5) {
        if (this.tier === 'high') this.tier = 'balanced';
        else if (this.tier === 'balanced') this.tier = 'minimal';
        this.slowAccumSec = 0;
      }
    } else if (this.emaDelta < 0.022) {
      this.fastAccumSec += dt;
      this.slowAccumSec = 0;
      if (this.fastAccumSec > 2.5) {
        if (this.tier === 'minimal') this.tier = 'balanced';
        else if (this.tier === 'balanced') this.tier = 'high';
        this.fastAccumSec = 0;
      }
    } else {
      this.slowAccumSec = Math.max(0, this.slowAccumSec - dt * 0.5);
      this.fastAccumSec = Math.max(0, this.fastAccumSec - dt * 0.5);
    }

    return this.tier;
  }
}
