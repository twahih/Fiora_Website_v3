/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SPATIAL_SITE_CONFIG } from '../config/theme.ts';

export function trackSpatialEvent(
  eventName: string,
  payload: Record<string, string | number> = {},
): void {
  const endpoint = SPATIAL_SITE_CONFIG.analyticsId;
  if (!endpoint || typeof window === 'undefined') return;

  // Send only when an endpoint URL is explicitly configured via VITE_ANALYTICS_*
  if (!endpoint.startsWith('http') && !endpoint.startsWith('/')) return;

  const body = JSON.stringify({
    event: eventName,
    ts: Date.now(),
    ...payload,
  });

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon(endpoint, blob);
      return;
    }
    void fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Analytics must never interrupt user navigation
  }
}
