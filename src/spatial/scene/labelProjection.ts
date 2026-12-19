/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';

const domRegistry = new Map<string, HTMLElement>();
const heroScreenPos = new Map<string, { x: number; y: number }>();
const _worldPos = new THREE.Vector3();
const _ndcPos = new THREE.Vector3();

/**
 * Registers or unregisters a DOM element that tracks a 3D anchor.
 * Avoids nested React roots inside Canvas (which cause synchronous
 * unmount race conditions under React 19).
 */
export function registerLabelDom(id: string, el: HTMLElement | null): void {
  if (el) {
    domRegistry.set(id, el);
  } else {
    domRegistry.delete(id);
    heroScreenPos.delete(id);
  }
}

export function hideLabel(id: string): void {
  heroScreenPos.delete(id);
  const el = domRegistry.get(id);
  if (!el) return;
  el.style.opacity = '0';
  el.style.visibility = 'hidden';
  el.style.pointerEvents = 'none';
}

/**
 * Returns 0..1 visibility multiplier so inactive dwarf labels fade smoothly
 * when passing visually near FIORA Core, Strata, or Iris from any orbit angle.
 */
export function getHeroOcclusionFactor(
  x: number,
  y: number,
  selfId: string,
  onlyUniverse = false,
): number {
  let factor = 1;
  heroScreenPos.forEach((hero, heroId) => {
    if (heroId === selfId) return;
    if (onlyUniverse && heroId !== 'world:universe') return;
    const dx = x - hero.x;
    const isUniverseHero = heroId === 'world:universe';
    // Giant sculpture bodies sit below their header anchor; include header band for universe
    const dy = y - (hero.y + (isUniverseHero ? 16 : 115));
    const nx = dx / (isUniverseHero ? 168 : 118);
    const ny = dy / (isUniverseHero ? 88 : 138);
    const distSq = nx * nx + ny * ny;
    if (distSq < 1) {
      const floor = onlyUniverse ? 0.28 : 0;
      const fade = THREE.MathUtils.clamp((Math.sqrt(distSq) - 0.5) / 0.5, floor, 1);
      if (fade < factor) factor = fade;
    }
  });
  return factor;
}

/**
 * Projects a 3D Object3D world position directly into CSS viewport pixels
 * and mutates its registered DOM element's transform/opacity with zero
 * React re-renders and zero per-frame allocations.
 */
export function projectAnchorToDom(
  id: string,
  anchor: THREE.Object3D,
  camera: THREE.Camera,
  width: number,
  height: number,
  options: {
    opacity: number;
    visible?: boolean;
    interactive?: boolean;
    yOffsetPx?: number;
    isHero?: boolean;
    occludeBehindHeroes?: boolean;
    occludeBehindCore?: boolean;
    descriptorOpacity?: number;
  },
): void {
  const el = domRegistry.get(id);
  if (!el) return;

  anchor.getWorldPosition(_worldPos);
  _ndcPos.copy(_worldPos).project(camera);

  // Behind camera or far outside frustum
  if (_ndcPos.z < -1 || _ndcPos.z > 1) {
    heroScreenPos.delete(id);
    el.style.opacity = '0';
    el.style.visibility = 'hidden';
    el.style.pointerEvents = 'none';
    return;
  }

  const x = (_ndcPos.x * 0.5 + 0.5) * width;
  const y = (-_ndcPos.y * 0.5 + 0.5) * height + (options.yOffsetPx ?? 0);

  if (options.isHero) {
    heroScreenPos.set(id, { x, y });
  }

  let finalOpacity = options.opacity;
  if (options.occludeBehindHeroes) {
    finalOpacity *= getHeroOcclusionFactor(x, y, id, false);
  } else if (options.occludeBehindCore) {
    finalOpacity *= getHeroOcclusionFactor(x, y, id, true);
  }

  if (options.visible === false || finalOpacity <= 0.03) {
    el.style.opacity = '0';
    el.style.visibility = 'hidden';
    el.style.pointerEvents = 'none';
    return;
  }

  // Hide cleanly if projected well outside screen bounds
  if (x < -160 || x > width + 160 || y < -120 || y > height + 120) {
    el.style.opacity = '0';
    el.style.visibility = 'hidden';
    el.style.pointerEvents = 'none';
    return;
  }

  el.style.visibility = 'visible';
  el.style.opacity = finalOpacity.toFixed(3);
  if (options.descriptorOpacity !== undefined) {
    el.style.setProperty('--desc-opacity', options.descriptorOpacity.toFixed(3));
  }
  el.style.pointerEvents = options.interactive && finalOpacity > 0.16 ? 'auto' : 'none';
  el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
}

export function getDistanceToCamera(anchor: THREE.Object3D, camera: THREE.Camera): number {
  anchor.getWorldPosition(_worldPos);
  return camera.position.distanceTo(_worldPos);
}
