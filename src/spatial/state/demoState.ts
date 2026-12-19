/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StrataDemoState {
  /** Hypothetical shock magnitude in [0, 1]. 0 = Baseline, 0.45 = +200 bps, 1 = Severe Stress */
  shock: number;
  /** Separates the 4 architectural grid slabs to inspect connected system layers */
  exploded: boolean;
}

export type IrisDensityMode = 'quiet' | 'normal' | 'peak';
export type IrisLayerMode = 'all' | 'zones' | 'flow';

export interface IrisDemoState {
  density: IrisDensityMode;
  layer: IrisLayerMode;
}

export const DEFAULT_STRATA_DEMO: StrataDemoState = {
  shock: 0,
  exploded: false,
};

export const DEFAULT_IRIS_DEMO: IrisDemoState = {
  density: 'normal',
  layer: 'all',
};

export interface StrataMetrics {
  label: string;
  lcrPct: number;
  lcrDeltaPp: number;
  nimPct: number;
  nimDeltaPct: number;
  cet1BufferPp: number;
  cet1DeltaPp: number;
  depositOutflowPct: number;
  stressLevel: 'stable' | 'elevated' | 'stressed';
  causalNote: string;
}

export const STRATA_BASELINE = {
  lcrPct: 138,
  nimPct: 2.4,
  cet1BufferPp: 3.1,
};

/**
 * Pure illustrative sensitivity model for Strata's connected financial variables.
 * Values are strictly hypothetical for explanatory demonstration — not live bank data.
 */
export function computeStrataMetrics(shock: number): StrataMetrics {
  const s = Math.max(0, Math.min(1, shock));
  const curved = s * s * 0.35 + s * 0.65;
  const lcrPct = Math.round(STRATA_BASELINE.lcrPct - curved * 42);
  const nimPct = Number((STRATA_BASELINE.nimPct - curved * 0.72).toFixed(2));
  const cet1BufferPp = Number((STRATA_BASELINE.cet1BufferPp - curved * 1.85).toFixed(1));
  const depositOutflowPct = Number((curved * 14.5).toFixed(1));

  const label =
    s < 0.15
      ? 'Baseline'
      : s < 0.5
        ? 'Rate shock'
        : s < 0.78
          ? 'Deposit outflow'
          : 'Severe stress';
  const stressLevel =
    s < 0.28 ? 'stable' : s < 0.68 ? 'elevated' : 'stressed';

  const causalNote =
    s < 0.15
      ? 'Steady-state balance sheet. Funding inflows cover 30-day obligations with comfortable headroom.'
      : s < 0.5
        ? 'Higher short-term funding cost compresses NIM first, gently tightening the 30-day LCR buffer.'
        : s < 0.78
          ? 'Accelerated deposit runoff draws down HQLA reserves and narrows both LCR and CET1 buffers.'
          : 'Combined rate and outflow shock presses LCR below the 100% floor, signalling liquidity intervention.';

  return {
    label,
    lcrPct,
    lcrDeltaPp: lcrPct - STRATA_BASELINE.lcrPct,
    nimPct,
    nimDeltaPct: Number((nimPct - STRATA_BASELINE.nimPct).toFixed(2)),
    cet1BufferPp,
    cet1DeltaPp: Number((cet1BufferPp - STRATA_BASELINE.cet1BufferPp).toFixed(1)),
    depositOutflowPct,
    stressLevel,
    causalNote,
  };
}

export interface IrisZoneLoad {
  name: string;
  pct: number;
  alert?: boolean;
}

export interface IrisMetrics {
  occupancy: number;
  activeAgents: number;
  avgDwell: string;
  peakZone: string;
  alertActive: boolean;
  speedMultiplier: number;
  zones: IrisZoneLoad[];
  statusNote: string;
}

/**
 * Pure illustrative operational metrics for Iris's privacy-preserving zone model.
 * Zero footage stored — structured observations only.
 */
export function computeIrisMetrics(density: IrisDensityMode): IrisMetrics {
  if (density === 'quiet') {
    return {
      occupancy: 34,
      activeAgents: 10,
      avgDwell: '3m 40s',
      peakZone: 'Zone A · Clear',
      alertActive: false,
      speedMultiplier: 0.75,
      zones: [
        { name: 'Zone A', pct: 28 },
        { name: 'Zone B', pct: 22 },
        { name: 'Zone C', pct: 18 },
      ],
      statusNote: 'Low footfall across all monitored zones. Queues stay clear with zero dwell alerts.',
    };
  }
  if (density === 'peak') {
    return {
      occupancy: 128,
      activeAgents: 26,
      avgDwell: '8m 15s',
      peakZone: 'Zone B · High dwell',
      alertActive: true,
      speedMultiplier: 1.55,
      zones: [
        { name: 'Zone A', pct: 64 },
        { name: 'Zone B', pct: 92, alert: true },
        { name: 'Zone C', pct: 58 },
      ],
      statusNote: 'Dwell threshold exceeded in Zone B. Reallocate one lane to relieve queue build-up.',
    };
  }
  return {
    occupancy: 74,
    activeAgents: 18,
    avgDwell: '5m 10s',
    peakZone: 'Zone B · Nominal',
    alertActive: false,
    speedMultiplier: 1.05,
    zones: [
      { name: 'Zone A', pct: 52 },
      { name: 'Zone B', pct: 68 },
      { name: 'Zone C', pct: 41 },
    ],
    statusNote: 'Balanced directional flow across all zones. Live counts only — raw video is discarded.',
  };
}
