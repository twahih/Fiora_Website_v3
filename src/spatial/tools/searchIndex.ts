/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ANALYTICAL_DIMENSIONS,
  INSIGHT_ARTICLES,
  IRIS_CARD_DIVES,
  PRODUCTS,
  STRATA_CARD_DIVES,
} from '../config/content.ts';
import type { DestinationId } from '../config/destinations.ts';
import { DEPTH, RING } from '../config/destinations.ts';

export interface SearchCatalogItem {
  key: string;
  id: DestinationId;
  depth: number;
  route: string;
  section: string;
  title: string;
  summary: string;
  keywords: string;
}

const RING_FALLBACK_SUMMARIES: Record<DestinationId, string> = {
  universe: 'Central FIORA Core — orbit the 3D universe of systems.',
  strata: 'Institutional analytics: banks as living, testable systems.',
  iris: 'Zero-footage operational video analytics from existing cameras.',
  approach: 'Observe, Represent, Understand, Explore, Decide.',
  insights: 'Working notes on systems, institutions, and physical spaces.',
  about: 'Mission, focus boundaries, and architecture posture.',
  contact: 'Request a 20-minute walkthrough with FIORA.',
};

export function buildSearchCatalog(): SearchCatalogItem[] {
  const items: SearchCatalogItem[] = [];

  // Rich content entries first so search prefers meaningful copy over route stubs
  for (const product of PRODUCTS) {
    const destId = product.id as DestinationId;
    items.push({
      key: `product:${product.id}`,
      id: destId,
      depth: 0,
      route: `#/${product.id}`,
      section: product.fullName,
      title: product.fullName,
      summary: product.headline,
      keywords: `${product.domain} ${product.summary} ${product.centralProposition} ${product.audiences.join(' ')}`,
    });
  }

  const strataDiveEntries = Object.values(STRATA_CARD_DIVES);
  strataDiveEntries.forEach((d, idx) => {
    const lvl = DEPTH.strata[idx + 1];
    items.push({
      key: `strata-dive:${d.pillarId}`,
      id: 'strata',
      depth: idx + 1,
      route: lvl?.route ?? '#/strata',
      section: `FIORA Strata · ${lvl?.label ?? 'Layer'}`,
      title: d.whatYouSeeTitle,
      summary: d.howFioraSolves,
      keywords: `${lvl?.label ?? ''} ${d.problemHeadline} ${d.techArchitectureNote} lcr nim cet1`,
    });
  });

  const irisDiveEntries = Object.values(IRIS_CARD_DIVES);
  irisDiveEntries.forEach((d, idx) => {
    const lvl = DEPTH.iris[idx + 1];
    items.push({
      key: `iris-dive:${d.pillarId}`,
      id: 'iris',
      depth: idx + 1,
      route: lvl?.route ?? '#/iris',
      section: `FIORA Iris · ${lvl?.label ?? 'Layer'}`,
      title: d.whatYouSeeTitle,
      summary: d.howFioraSolves,
      keywords: `${lvl?.label ?? ''} ${d.problemHeadline} ${d.techArchitectureNote} zero footage no video stored dwell queue`,
    });
  });

  for (const [idx, dim] of ANALYTICAL_DIMENSIONS.entries()) {
    items.push({
      key: `dim:${dim.id}`,
      id: 'approach',
      depth: idx + 1,
      route: `#/approach/${dim.id}`,
      section: 'Approach',
      title: `${dim.index} ${dim.title}`,
      summary: dim.summary,
      keywords: `${dim.strataNote} ${dim.irisNote}`,
    });
  }

  for (const [idx, article] of INSIGHT_ARTICLES.entries()) {
    items.push({
      key: `insight:${article.id}`,
      id: 'insights',
      depth: idx + 1,
      route: `#/insights/${article.id}`,
      section: `Insight · ${article.category}`,
      title: article.title,
      summary: article.summary,
      keywords: `${article.keyTakeaways.join(' ')} essays notes`,
    });
  }

  for (const ringItem of RING) {
    const levels = DEPTH[ringItem.id] ?? [];
    for (const lvl of levels) {
      items.push({
        key: `${ringItem.id}:${lvl.depthIndex}`,
        id: ringItem.id,
        depth: lvl.depthIndex,
        route: lvl.route,
        section: ringItem.label,
        title: lvl.depthIndex === 0 ? (ringItem.id === 'universe' ? 'FIORA Core (Home)' : ringItem.label) : lvl.label,
        summary:
          lvl.depthIndex === 0
            ? RING_FALLBACK_SUMMARIES[ringItem.id]
            : `${ringItem.descriptor} · ${lvl.label}`,
        keywords: `${ringItem.id} ${ringItem.label} ${ringItem.descriptor} ${lvl.id} ${lvl.label} ${ringItem.id === 'universe' ? 'home core' : ''}`,
      });
    }
  }

  return items;
}

const CATALOG = buildSearchCatalog();

const CURATED_DEFAULT_KEYS = [
  'universe:0',
  'product:strata',
  'product:iris',
  'strata-dive:strata-scenarios',
  'approach:0',
  'insights:0',
  'about:0',
  'contact:0',
];

export function searchSpatialCatalog(rawQuery: string, limit = 10): SearchCatalogItem[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    const byKey = new Map(CATALOG.map((item) => [item.key, item]));
    return CURATED_DEFAULT_KEYS.map((k) => byKey.get(k))
      .filter((item): item is SearchCatalogItem => Boolean(item))
      .slice(0, limit);
  }

  const terms = q.split(/\s+/).filter(Boolean);
  const bestByRoute = new Map<string, { item: SearchCatalogItem; score: number }>();

  for (const item of CATALOG) {
    const dedup = `${item.id}:${item.depth}`;
    const haystack = `${item.title} ${item.section} ${item.summary} ${item.keywords}`.toLowerCase();
    const matchesAll = terms.every((term) => haystack.includes(term));
    if (!matchesAll) continue;

    let score = 0;
    if (item.title.toLowerCase().includes(q)) score += 12;
    if (item.section.toLowerCase().includes(q)) score += 6;
    if (item.summary.toLowerCase().includes(q)) score += 4;
    // Slight preference for rich product/dive/essay cards over generic stubs
    if (!item.key.includes(':') || item.key.startsWith('product:') || item.key.includes('-dive:') || item.key.startsWith('insight:') || item.key.startsWith('dim:')) {
      score += 2;
    }

    const existing = bestByRoute.get(dedup);
    if (!existing || score > existing.score) {
      bestByRoute.set(dedup, { item, score });
    }
  }

  return Array.from(bestByRoute.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.item);
}
