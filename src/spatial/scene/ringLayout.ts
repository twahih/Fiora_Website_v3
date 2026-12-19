/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import type { DestinationId } from '../config/destinations.ts';
import { RING } from '../config/destinations.ts';
import { SPATIAL_COLORS, SPATIAL_TIMINGS } from '../config/theme.ts';

export const RING_RADIUS = 13.5;
export const CAMERA_BASE_RADIUS = 25.4;
export const CAMERA_BASE_HEIGHT = 4.6;

const TWO_PI = Math.PI * 2;
const SLOT_STEP_ANGLE = TWO_PI / RING.length;

/**
 * Angle around Y for each slot (0..6):
 * Slot 0 (Universe) sits at theta = 0 (+Z, directly facing initial camera).
 * Slot 1 (Iris) sits at -2pi/7 (-X, screen LEFT of Universe).
 * Slot 6 (Strata) sits at +2pi/7 (+X, screen RIGHT of Universe).
 */
export function getSlotAngle(slotIndex: number): number {
  const wrapped = ((slotIndex % RING.length) + RING.length) % RING.length;
  return -wrapped * SLOT_STEP_ANGLE;
}

export function shortestAngleDelta(fromAngle: number, toAngle: number): number {
  let delta = (toAngle - fromAngle) % TWO_PI;
  if (delta > Math.PI) delta -= TWO_PI;
  if (delta < -Math.PI) delta += TWO_PI;
  return delta;
}

export function getSlotPosition(slotIndex: number, out: THREE.Vector3): THREE.Vector3 {
  const angle = getSlotAngle(slotIndex);
  out.set(Math.sin(angle) * RING_RADIUS, 0, Math.cos(angle) * RING_RADIUS);
  return out;
}

export function getCameraPoseForState(
  orbitAngle: number,
  depth: number,
  outPos: THREE.Vector3,
  outLookAt: THREE.Vector3,
  slotIndex = 0,
): void {
  const depthClamp = Math.max(0, Math.min(5, depth));
  const isUniverse = slotIndex === 0 && depthClamp === 0;
  const camRadius = isUniverse
    ? CAMERA_BASE_RADIUS
    : 22.8 - depthClamp * 1.65;
  const camHeight = isUniverse
    ? CAMERA_BASE_HEIGHT
    : 3.6 - depthClamp * 0.42;

  const sinA = Math.sin(orbitAngle);
  const cosA = Math.cos(orbitAngle);

  // On outer slots, add a gentle tangent shift so FIORA Core floats cleanly to the side
  // between the two giants instead of piercing straight out behind the active monument.
  const lateralSign = slotIndex === 1 || slotIndex === 2 ? 1 : -1;
  const baseLateral = slotIndex === 2 ? 2.6 : 5.2;
  const lateralOffset = slotIndex === 0 ? 0 : lateralSign * (baseLateral + depthClamp * 0.25);

  outPos.set(
    sinA * camRadius + cosA * lateralOffset,
    camHeight,
    cosA * camRadius - sinA * lateralOffset,
  );

  // Universe elevates lookAt slightly so the triad sits gracefully below the top editorial band.
  if (isUniverse) {
    outLookAt.set(0, 1.95, 0);
    return;
  }

  const lookBias = 0.72 + depthClamp * 0.05;
  outLookAt.set(
    sinA * (RING_RADIUS * lookBias),
    0.85 - depthClamp * 0.14,
    cosA * (RING_RADIUS * lookBias),
  );
}

export function getTransitionDurationMs(slotDistance: number, reducedMotion: boolean): number {
  if (reducedMotion) return 0;
  return slotDistance > 2 ? SPATIAL_TIMINGS.glideMs : SPATIAL_TIMINGS.snapMs;
}

export function getDestinationAccentHex(id: DestinationId): string {
  const item = RING.find((r) => r.id === id);
  if (!item) return SPATIAL_COLORS.neutral;
  if (item.tone === 'strata') return SPATIAL_COLORS.brandCyan;
  if (item.tone === 'iris') return SPATIAL_COLORS.brandTeal;
  return SPATIAL_COLORS.neutralLight;
}
