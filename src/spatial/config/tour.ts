/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { DestinationId } from './destinations.ts';
import { SPATIAL_COLORS } from './theme.ts';
import type { IrisDemoState, StrataDemoState } from '../state/demoState.ts';

export interface TourStop {
  id: string;
  destination: DestinationId;
  depth: number;
  eyebrow: string;
  title: string;
  caption: string;
  badge?: string;
  accent: string;
  durationMs: number;
  strataState?: StrataDemoState;
  irisState?: IrisDemoState;
}

/**
 * Disciplined 5-stop guided walkthrough (~42s total) introducing FIORA,
 * Strata's exploded system layers & illustrative stress scenario, Iris's
 * zero-footage spatial intelligence, and how to book a focused briefing.
 */
export const GUIDED_TOUR_STOPS: TourStop[] = [
  {
    id: 'core',
    destination: 'universe',
    depth: 0,
    eyebrow: '01 / 05 · FIORA Overview',
    title: 'Systems beyond conventional reporting.',
    caption:
      'FIORA builds computational representations of complex institutions and physical spaces — two flagship platforms anchored around one shared analytical philosophy.',
    accent: SPATIAL_COLORS.brandTeal,
    durationMs: 7500,
    strataState: { shock: 0, exploded: false },
    irisState: { density: 'normal', layer: 'all' },
  },
  {
    id: 'strata-layers',
    destination: 'strata',
    depth: 2,
    eyebrow: '02 / 05 · FIORA Strata',
    title: 'See a bank as a living system.',
    caption:
      'Customers, balance sheets, liquidity, and risk are modelled as connected layers rather than isolated spreadsheets — shown here with the four system slabs expanded.',
    badge: '97% simulation accuracy',
    accent: SPATIAL_COLORS.brandCyan,
    durationMs: 9000,
    strataState: { shock: 0, exploded: true },
  },
  {
    id: 'strata-stress',
    destination: 'strata',
    depth: 4,
    eyebrow: '03 / 05 · Strata Stress Scenario',
    title: 'Observe how shocks propagate.',
    caption:
      'Applying a hypothetical liquidity shock bends the connected trajectory and highlights pressure across funding and buffer ratios. Strictly illustrative, not live bank data.',
    badge: 'Illustrative scenario',
    accent: '#F6B042',
    durationMs: 9000,
    strataState: { shock: 0.72, exploded: false },
  },
  {
    id: 'iris-vision',
    destination: 'iris',
    depth: 0,
    eyebrow: '04 / 05 · FIORA Iris',
    title: 'Operational insight — zero footage stored.',
    caption:
      'Existing cameras distill directly into structured occupancy, dwell, and zone flow signals at the edge. The number stays. The insight stays. The footage does not.',
    badge: '98% catch rate',
    accent: SPATIAL_COLORS.brandTeal,
    durationMs: 9000,
    irisState: { density: 'peak', layer: 'all' },
  },
  {
    id: 'contact',
    destination: 'contact',
    depth: 0,
    eyebrow: '05 / 05 · Next Step',
    title: 'Explore how FIORA fits your environment.',
    caption:
      'Book a focused 20-minute briefing with our team for banking, treasury, risk, or physical operations leadership.',
    accent: SPATIAL_COLORS.brandCyan,
    durationMs: 8000,
    strataState: { shock: 0, exploded: false },
    irisState: { density: 'normal', layer: 'all' },
  },
];
