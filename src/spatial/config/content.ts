/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ANALYTICAL_DIMENSIONS,
  BRAND_ASSETS,
  FIORA_BOUNDARIES,
  FIORA_IDENTITY,
  INQUIRY_TRACKS,
  INSIGHT_ARTICLES,
  IRIS_CARD_DIVES,
  PRODUCTS,
  STRATA_CARD_DIVES,
} from '../../data/fioraContent.ts';
import type { DestinationId } from './destinations.ts';
import { DEPTH, getRingItem } from './destinations.ts';

export {
  ANALYTICAL_DIMENSIONS,
  BRAND_ASSETS,
  FIORA_BOUNDARIES,
  FIORA_IDENTITY,
  INQUIRY_TRACKS,
  INSIGHT_ARTICLES,
  IRIS_CARD_DIVES,
  PRODUCTS,
  STRATA_CARD_DIVES,
};

export interface DestinationSummary {
  eyebrow: string;
  title: string;
  subtitle: string;
}

const STRATA_PRODUCT = PRODUCTS.find((p) => p.id === 'strata');
const IRIS_PRODUCT = PRODUCTS.find((p) => p.id === 'iris');

const STRATA_DEPTH_SUMMARY: Record<string, DestinationSummary> = {
  overview: {
    eyebrow: 'FIORA Strata · Institutional Analytics',
    title: STRATA_PRODUCT?.headline ?? 'See a bank as a living system, not a set of reports.',
    subtitle: STRATA_PRODUCT?.centralProposition ?? 'Explore customers, balance sheets, liquidity, and risk together.',
  },
  'core-model': {
    eyebrow: 'Strata · Depth 01 / Core Model',
    title: STRATA_CARD_DIVES['strata-customers'].whatYouSeeTitle,
    subtitle: STRATA_CARD_DIVES['strata-customers'].howFioraSolves,
  },
  'balance-sheet': {
    eyebrow: 'Strata · Depth 02 / Balance Sheet',
    title: STRATA_CARD_DIVES['strata-balance-sheet'].whatYouSeeTitle,
    subtitle: STRATA_CARD_DIVES['strata-balance-sheet'].howFioraSolves,
  },
  liquidity: {
    eyebrow: 'Strata · Depth 03 / Liquidity',
    title: STRATA_CARD_DIVES['strata-liquidity'].whatYouSeeTitle,
    subtitle: STRATA_CARD_DIVES['strata-liquidity'].howFioraSolves,
  },
  'risk-scenario-lab': {
    eyebrow: 'Strata · Depth 04 / Risk & Scenario Lab',
    title: STRATA_CARD_DIVES['strata-scenarios'].whatYouSeeTitle,
    subtitle: STRATA_CARD_DIVES['strata-scenarios'].howFioraSolves,
  },
};

const IRIS_DEPTH_SUMMARY: Record<string, DestinationSummary> = {
  overview: {
    eyebrow: 'FIORA Iris · Physical & Operational Analytics',
    title: IRIS_PRODUCT?.headline ?? 'Turn what cameras see into what operations understand.',
    subtitle: IRIS_PRODUCT?.centralProposition ?? 'The number stays. The insight stays. The footage does not.',
  },
  'live-view': {
    eyebrow: 'Iris · Depth 01 / Live View',
    title: IRIS_CARD_DIVES['iris-cameras'].whatYouSeeTitle,
    subtitle: IRIS_CARD_DIVES['iris-cameras'].howFioraSolves,
  },
  'people-zones': {
    eyebrow: 'Iris · Depth 02 / People & Zones',
    title: IRIS_CARD_DIVES['iris-zones'].whatYouSeeTitle,
    subtitle: IRIS_CARD_DIVES['iris-zones'].howFioraSolves,
  },
  'dwell-flow': {
    eyebrow: 'Iris · Depth 03 / Dwell & Flow',
    title: IRIS_CARD_DIVES['iris-occupancy'].whatYouSeeTitle,
    subtitle: IRIS_CARD_DIVES['iris-occupancy'].howFioraSolves,
  },
  'heatmaps-alerts': {
    eyebrow: 'Iris · Depth 04 / Heatmaps & Alerts',
    title: IRIS_CARD_DIVES['iris-events'].whatYouSeeTitle,
    subtitle: IRIS_CARD_DIVES['iris-events'].howFioraSolves,
  },
};

export function getDestinationSummary(id: DestinationId, depth: number): DestinationSummary {
  const levels = DEPTH[id] ?? [];
  const level = levels[depth] ?? levels[0];
  const levelId = level?.id ?? 'overview';

  if (id === 'universe') {
    return {
      eyebrow: 'FIORA · Analytics Company',
      title: FIORA_IDENTITY.primaryTagline,
      subtitle: FIORA_IDENTITY.supportingIdea,
    };
  }
  if (id === 'strata') {
    return STRATA_DEPTH_SUMMARY[levelId] ?? STRATA_DEPTH_SUMMARY.overview;
  }
  if (id === 'iris') {
    return IRIS_DEPTH_SUMMARY[levelId] ?? IRIS_DEPTH_SUMMARY.overview;
  }
  if (id === 'approach') {
    if (depth === 0) {
      return {
        eyebrow: 'Approach · Five Dimensions',
        title: 'Observe, Represent, Understand, Explore, Decide.',
        subtitle: FIORA_IDENTITY.beyondDashboards,
      };
    }
    const dim = ANALYTICAL_DIMENSIONS.find((d) => d.id === levelId);
    if (dim) {
      return {
        eyebrow: `Approach · ${dim.index} ${dim.title}`,
        title: dim.title,
        subtitle: dim.summary,
      };
    }
  }
  if (id === 'insights') {
    if (depth === 0) {
      return {
        eyebrow: 'Insights · Working Notes',
        title: 'Essays on systems, institutions, and spaces.',
        subtitle: 'Three concise pieces on why reports lag behind live operational reality.',
      };
    }
    const article = INSIGHT_ARTICLES.find((a) => a.id === levelId);
    if (article) {
      return {
        eyebrow: `Insight · ${article.category} · ${article.readTime}`,
        title: article.title,
        subtitle: article.summary,
      };
    }
  }
  if (id === 'about') {
    return {
      eyebrow: 'About FIORA',
      title: 'Analytics beyond static reporting.',
      subtitle: FIORA_IDENTITY.corporateDefinition,
    };
  }
  if (id === 'contact') {
    return {
      eyebrow: 'Contact',
      title: 'Talk to FIORA.',
      subtitle: 'Book a 20-minute walkthrough or explore how Strata and Iris fit your environment.',
    };
  }

  const ring = getRingItem(id);
  return {
    eyebrow: 'FIORA',
    title: ring.label,
    subtitle: FIORA_IDENTITY.supportingIdea,
  };
}
