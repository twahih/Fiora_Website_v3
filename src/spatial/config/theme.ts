/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const SPATIAL_COLORS = {
  fieldBg: '#070D17',
  fieldSurface: '#0B1424',
  panelSurface: 'rgba(10, 17, 30, 0.94)',
  panelBorder: 'rgba(238, 243, 248, 0.14)',
  strata: '#E59A38',
  strataInk: '#1A1004',
  iris: '#0DD3BC',
  irisInk: '#06181A',
  neutral: '#93A7C1',
  neutralLight: '#CBD8E8',
  text: '#EEF3F8',
  selection: '#EEF3F8',
  // Brand-faithful icon palette (Strata 2×2 grid, Iris reticle, FIORA O-ring)
  brandNavy: '#0C294A',
  brandNavyDeep: '#091E36',
  brandBlue: '#1668E8',
  brandCyan: '#0BA6D4',
  brandTeal: '#0DD3BC',
  irisCoreAmber: '#F6B042',
  strataGraphWhite: '#F4F8FC',
} as const;

export const SPATIAL_TIMINGS = {
  snapMs: 750,
  glideMs: 1050,
  crossfadeOutMs: 200,
  crossfadeInMs: 300,
} as const;

function readEnv(key: string): string {
  const env =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env as Record<string, string | undefined>)
      : {};
  const val = env[key];
  return typeof val === 'string' ? val.trim() : '';
}

export const SPATIAL_SITE_CONFIG = {
  contactEndpoint: readEnv('VITE_CONTACT_ENDPOINT'),
  calendarUrl: readEnv('VITE_CALENDAR_URL'),
  analyticsId: readEnv('VITE_ANALYTICS_ID') || readEnv('VITE_ANALYTICS_ENDPOINT'),
  replySla: readEnv('VITE_REPLY_SLA') || 'within one business day',
  contactEmail: readEnv('VITE_CONTACT_EMAIL') || 'hervetwajean@gmail.com',
  contactPhone: readEnv('VITE_CONTACT_PHONE') || '+250 794 297 837',
} as const;
