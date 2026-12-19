/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { DestinationId } from '../config/destinations.ts';
import { DEPTH, RING } from '../config/destinations.ts';

export interface RouteState {
  id: DestinationId;
  depth: number;
  route: string;
}

const DEFAULT_ROUTE: RouteState = {
  id: 'universe',
  depth: 0,
  route: '#/',
};

export function normalizeHash(rawHash: string): string {
  const trimmed = rawHash.trim();
  if (!trimmed || trimmed === '#' || trimmed === '#/') {
    return '#/';
  }
  const withoutHash = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed;
  const withSlash = withoutHash.startsWith('/') ? withoutHash : `/${withoutHash}`;
  const cleaned = withSlash.length > 1 ? withSlash.replace(/\/+$/, '') : withSlash;
  return `#${cleaned.toLowerCase()}`;
}

export function parseHashRoute(rawHash: string): RouteState {
  const normalized = normalizeHash(rawHash);
  if (normalized === '#/') {
    return { ...DEFAULT_ROUTE };
  }

  for (const ringItem of RING) {
    const levels = DEPTH[ringItem.id] ?? [];
    for (const level of levels) {
      if (normalizeHash(level.route) === normalized) {
        return {
          id: ringItem.id,
          depth: level.depthIndex,
          route: level.route,
        };
      }
    }
  }

  return { ...DEFAULT_ROUTE };
}

export function formatHashRoute(id: DestinationId, depth = 0): string {
  const levels = DEPTH[id] ?? [];
  const level = levels[depth] ?? levels[0];
  return level ? level.route : '#/';
}

export function isDebugMode(search?: string): boolean {
  const query =
    search !== undefined
      ? search
      : typeof window !== 'undefined'
        ? window.location.search
        : '';
  if (!query) return false;
  const params = new URLSearchParams(query.startsWith('?') ? query : `?${query}`);
  return params.get('debug') === '1';
}
