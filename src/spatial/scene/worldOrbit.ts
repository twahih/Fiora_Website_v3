/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, type MutableRefObject, type RefObject } from 'react';

export interface WorldOrbitRef {
  yawOffset: number;
  pitchOffset: number;
  zoomOffset: number;
  yawVelocity: number;
  pitchVelocity: number;
  dragging: boolean;
  userAdjusted: boolean;
}

export function createWorldOrbitState(): WorldOrbitRef {
  return {
    yawOffset: 0,
    pitchOffset: 0,
    zoomOffset: 0,
    yawVelocity: 0,
    pitchVelocity: 0,
    dragging: false,
    userAdjusted: false,
  };
}

export const ZOOM_MIN = -7.5;
export const ZOOM_MAX = 14.0;
const DRAG_ACTIVATE_PX = 5;

export function clampZoom(zoom: number): number {
  return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoom));
}

export function useWorldOrbitGestures(
  wrapRef: RefObject<HTMLDivElement | null>,
  orbitRef: MutableRefObject<WorldOrbitRef>,
  onInteract?: () => void,
): void {
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let lastTime = 0;
    let dragStarted = false;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      lastTime = performance.now();
      dragStarted = false;
      orbitRef.current.yawVelocity = 0;
      orbitRef.current.pitchVelocity = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const now = performance.now();
      const dt = Math.max(0.008, (now - lastTime) / 1000);

      if (!dragStarted) {
        if (Math.hypot(e.clientX - startX, e.clientY - startY) < DRAG_ACTIVATE_PX) {
          return;
        }
        dragStarted = true;
        orbitRef.current.dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        lastTime = now;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if capture is unsupported for synthetic pointer events
        }
        return;
      }

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      lastTime = now;

      const yawSign = Math.cos(0.19 + orbitRef.current.pitchOffset) < 0 ? -1 : 1;
      const dYaw = -dx * 0.0115 * yawSign;
      const dPitch = dy * 0.0115;
      orbitRef.current.yawOffset += dYaw;
      orbitRef.current.pitchOffset += dPitch;
      orbitRef.current.yawVelocity = dYaw / dt;
      orbitRef.current.pitchVelocity = dPitch / dt;
      orbitRef.current.userAdjusted = true;
      onInteract?.();
    };

    const endDrag = (e: PointerEvent) => {
      if (e.pointerId === pointerId) {
        orbitRef.current.dragging = false;
        if (dragStarted) {
          try {
            if (el.hasPointerCapture(e.pointerId)) {
              el.releasePointerCapture(e.pointerId);
            }
          } catch {
            // Ignore release failure
          }
        }
        dragStarted = false;
        pointerId = null;
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.zoomOffset = clampZoom(
        orbitRef.current.zoomOffset + e.deltaY * 0.012,
      );
      orbitRef.current.userAdjusted = true;
      onInteract?.();
    };

    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    el.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      el.removeEventListener('wheel', onWheel);
    };
  }, [wrapRef, orbitRef, onInteract]);
}
