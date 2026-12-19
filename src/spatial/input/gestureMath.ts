/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SpatialAction =
  | 'prevSlot'
  | 'nextSlot'
  | 'nextDepth'
  | 'prevDepth'
  | 'goUniverse';

export const DRAG_THRESHOLD_PX = 52;
export const WHEEL_DELTA_THRESHOLD = 42;
export const GESTURE_COOLDOWN_MS = 620;

export function classifyDragDelta(dx: number, dy: number): SpatialAction | null {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < DRAG_THRESHOLD_PX && absY < DRAG_THRESHOLD_PX) {
    return null;
  }

  if (absX >= absY * 1.15) {
    // Dragging pointer right rotates view left (brings left destination forward); dragging left brings right forward.
    return dx > 0 ? 'prevSlot' : 'nextSlot';
  }

  if (absY >= absX * 1.15) {
    return dy < 0 ? 'nextDepth' : 'prevDepth';
  }

  return null;
}

export function classifyWheelDelta(
  deltaX: number,
  deltaY: number,
): SpatialAction | null {
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);

  if (absX >= WHEEL_DELTA_THRESHOLD && absX > absY * 1.2) {
    return deltaX > 0 ? 'nextSlot' : 'prevSlot';
  }

  if (absY >= WHEEL_DELTA_THRESHOLD && absY >= absX) {
    return deltaY > 0 ? 'nextDepth' : 'prevDepth';
  }

  return null;
}

export function shouldIgnoreKeyTarget(
  target: EventTarget | { tagName?: string; isContentEditable?: boolean } | null,
): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as {
    tagName?: string;
    isContentEditable?: boolean;
  };
  const tag = (el.tagName ?? '').toUpperCase();
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    Boolean(el.isContentEditable)
  );
}

export function isInsideScrollablePanel(target: EventTarget | null): boolean {
  if (!target || typeof (target as Element).closest !== 'function') {
    return false;
  }
  return Boolean((target as Element).closest('[data-spatial-scroll="true"]'));
}

export class GestureCooldownGate {
  private lastTriggeredAt = -Infinity;
  private readonly cooldownMs: number;

  constructor(cooldownMs = GESTURE_COOLDOWN_MS) {
    this.cooldownMs = cooldownMs;
  }

  public tryAcquire(nowMs: number): boolean {
    if (nowMs - this.lastTriggeredAt < this.cooldownMs) {
      return false;
    }
    this.lastTriggeredAt = nowMs;
    return true;
  }

  public reset(): void {
    this.lastTriggeredAt = -Infinity;
  }
}
