/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type DestinationId =
  | 'universe'
  | 'iris'
  | 'insights'
  | 'about'
  | 'contact'
  | 'approach'
  | 'strata';

export type AccentTone = 'neutral' | 'strata' | 'iris';

export interface DestinationRingItem {
  id: DestinationId;
  index: string;
  label: string;
  descriptor: string;
  route: string;
  tone: AccentTone;
}

export interface DepthLevel {
  id: string;
  label: string;
  route: string;
  depthIndex: number;
}

/**
 * Exact 7-slot horizontal wrapping RING:
 * Universe (0) -> Iris (1) -> Insights (2) -> About (3) -> Contact (4) -> Approach (5) -> Strata (6).
 * Stepping Left (prevSlot) from Universe lands on Iris (1).
 * Stepping Right (nextSlot) from Universe lands on Strata (6).
 */
export const RING: DestinationRingItem[] = [
  {
    id: 'universe',
    index: '00',
    label: 'FIORA',
    descriptor: 'Systems beyond numbers',
    route: '#/',
    tone: 'neutral',
  },
  {
    id: 'iris',
    index: '02',
    label: 'Iris',
    descriptor: 'Zero-footage vision',
    route: '#/iris',
    tone: 'iris',
  },
  {
    id: 'insights',
    index: '04',
    label: 'Insights',
    descriptor: 'Working notes',
    route: '#/insights',
    tone: 'neutral',
  },
  {
    id: 'about',
    index: '05',
    label: 'About',
    descriptor: 'Mission & principles',
    route: '#/about',
    tone: 'neutral',
  },
  {
    id: 'contact',
    index: '06',
    label: 'Contact',
    descriptor: 'Book a walkthrough',
    route: '#/contact',
    tone: 'neutral',
  },
  {
    id: 'approach',
    index: '03',
    label: 'Approach',
    descriptor: 'Five-step method',
    route: '#/approach',
    tone: 'neutral',
  },
  {
    id: 'strata',
    index: '01',
    label: 'Strata',
    descriptor: 'Institutional systems',
    route: '#/strata',
    tone: 'strata',
  },
];

export const DEPTH: Record<DestinationId, DepthLevel[]> = {
  universe: [
    { id: 'overview', label: 'Universe Overview', route: '#/', depthIndex: 0 },
  ],
  strata: [
    { id: 'overview', label: 'Strata Overview', route: '#/strata', depthIndex: 0 },
    { id: 'core-model', label: 'Core Model', route: '#/strata/core-model', depthIndex: 1 },
    { id: 'balance-sheet', label: 'Balance Sheet', route: '#/strata/balance-sheet', depthIndex: 2 },
    { id: 'liquidity', label: 'Liquidity', route: '#/strata/liquidity', depthIndex: 3 },
    { id: 'risk-scenario-lab', label: 'Risk & Scenario Lab', route: '#/strata/risk-scenario-lab', depthIndex: 4 },
  ],
  iris: [
    { id: 'overview', label: 'Iris Overview', route: '#/iris', depthIndex: 0 },
    { id: 'live-view', label: 'Live View', route: '#/iris/live-view', depthIndex: 1 },
    { id: 'people-zones', label: 'People & Zones', route: '#/iris/people-zones', depthIndex: 2 },
    { id: 'dwell-flow', label: 'Dwell & Flow', route: '#/iris/dwell-flow', depthIndex: 3 },
    { id: 'heatmaps-alerts', label: 'Heatmaps & Alerts', route: '#/iris/heatmaps-alerts', depthIndex: 4 },
  ],
  approach: [
    { id: 'overview', label: 'Five Dimensions', route: '#/approach', depthIndex: 0 },
    { id: 'observe', label: '01 Observe', route: '#/approach/observe', depthIndex: 1 },
    { id: 'represent', label: '02 Represent', route: '#/approach/represent', depthIndex: 2 },
    { id: 'understand', label: '03 Understand', route: '#/approach/understand', depthIndex: 3 },
    { id: 'explore', label: '04 Explore', route: '#/approach/explore', depthIndex: 4 },
    { id: 'decide', label: '05 Decide', route: '#/approach/decide', depthIndex: 5 },
  ],
  insights: [
    { id: 'overview', label: 'Insights Index', route: '#/insights', depthIndex: 0 },
    {
      id: 'why-dashboards-describe-the-past',
      label: 'Why dashboards describe the past',
      route: '#/insights/why-dashboards-describe-the-past',
      depthIndex: 1,
    },
    {
      id: 'from-reports-to-systems',
      label: 'From reports to systems',
      route: '#/insights/from-reports-to-systems',
      depthIndex: 2,
    },
    {
      id: 'seeing-spaces-not-storing-footage',
      label: 'Seeing spaces, not storing footage',
      route: '#/insights/seeing-spaces-not-storing-footage',
      depthIndex: 3,
    },
  ],
  about: [
    { id: 'overview', label: 'About FIORA', route: '#/about', depthIndex: 0 },
  ],
  contact: [
    { id: 'overview', label: 'Talk to FIORA', route: '#/contact', depthIndex: 0 },
  ],
};

export function isDestinationId(value: string): value is DestinationId {
  return RING.some((item) => item.id === value);
}

export function getRingItem(id: DestinationId): DestinationRingItem {
  return RING.find((item) => item.id === id) ?? RING[0];
}
