/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { DEPTH, RING } from '../config/destinations.ts';
import {
  classifyDragDelta,
  classifyWheelDelta,
  GestureCooldownGate,
  shouldIgnoreKeyTarget,
} from '../input/gestureMath.ts';
import {
  AdaptiveQualityMonitor,
  CHAOS_CYCLE_SECONDS,
  computeWorldSizeForScreenFraction,
  createFragmentSpecs,
  evaluateChaosPhase,
} from '../scene/chaosCycle.ts';
import {
  getCameraPoseForState,
  getSlotAngle,
  getSlotPosition,
  getTransitionDurationMs,
  shortestAngleDelta,
} from '../scene/ringLayout.ts';
import { parseHashRoute } from '../utils/route.ts';
import type { BrowserHistoryAdapter } from './navController.ts';
import { NavController } from './navController.ts';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

function runNavChecks(): void {
  const ctrl = new NavController();

  ctrl.goTo('universe', 0);
  ctrl.prevSlot();
  assert(ctrl.getCurrent().id === 'iris', `Expected Left -> iris, got ${ctrl.getCurrent().id}`);

  ctrl.goTo('universe', 0);
  ctrl.nextSlot();
  assert(ctrl.getCurrent().id === 'strata', `Expected Right -> strata, got ${ctrl.getCurrent().id}`);

  ctrl.goTo('universe', 0);
  for (let i = 0; i < RING.length; i++) ctrl.nextSlot();
  assert(ctrl.getCurrent().id === 'universe', '7x nextSlot must wrap to universe');
  for (let i = 0; i < RING.length; i++) ctrl.prevSlot();
  assert(ctrl.getCurrent().id === 'universe', '7x prevSlot must wrap to universe');

  ctrl.goTo('strata', 0);
  ctrl.prevDepth();
  assert(ctrl.getCurrent().id === 'universe' && ctrl.getCurrent().depth === 0, 'Up at depth 0 -> universe');

  ctrl.goTo('iris', 0);
  for (let i = 0; i < DEPTH.iris.length; i++) ctrl.nextDepth();
  assert(ctrl.getCurrent().id === 'iris' && ctrl.getCurrent().depth === 0, 'Down past last -> overview');

  ctrl.goTo('strata', 3);
  ctrl.prevSlot();
  assert(ctrl.getCurrent().id === 'universe' && ctrl.getCurrent().depth === 0, 'prevSlot resets depth');

  const routes: Array<[string, string, number]> = [
    ['#/', 'universe', 0],
    ['#/strata', 'strata', 0],
    ['#/strata/liquidity', 'strata', 3],
    ['#/iris/heatmaps-alerts', 'iris', 4],
    ['#/approach/explore', 'approach', 4],
    ['#/about', 'about', 0],
    ['#/contact', 'contact', 0],
    ['#/does/not/exist', 'universe', 0],
  ];
  for (const [hash, expectedId, expectedDepth] of routes) {
    const parsed = parseHashRoute(hash);
    assert(parsed.id === expectedId && parsed.depth === expectedDepth, `Route mismatch for ${hash}`);
  }

  const stack = ['#/strata/liquidity'];
  let cursor = 0;
  let sets = 0;
  const listeners = { hashchange: new Set<() => void>(), popstate: new Set<() => void>() };
  const host: BrowserHistoryAdapter = {
    getHash: () => stack[cursor] ?? '#/',
    setHash: (h) => {
      sets += 1;
      stack.splice(cursor + 1);
      stack.push(h);
      cursor = stack.length - 1;
    },
    addListener: (e, cb) => listeners[e].add(cb),
    removeListener: (e, cb) => listeners[e].delete(cb),
  };

  const hCtrl = new NavController();
  const unbind = hCtrl.bindBrowserHistory(host);
  assert(hCtrl.getCurrent().id === 'strata' && hCtrl.getCurrent().depth === 3, 'Deep link hydrate failed');
  hCtrl.goTo('iris', 4);
  assert(host.getHash() === '#/iris/heatmaps-alerts', 'Hash sync failed');
  cursor = 0;
  for (const cb of listeners.popstate) cb();
  assert(hCtrl.getCurrent().id === 'strata' && hCtrl.getCurrent().depth === 3, 'Back replay failed');
  cursor = 1;
  for (const cb of listeners.popstate) cb();
  assert(hCtrl.getCurrent().id === 'iris' && hCtrl.getCurrent().depth === 4, 'Forward replay failed');
  assert(sets === 1, `Expected 1 push, got ${sets}`);
  unbind();
}

function runSceneAndInputChecks(): void {
  const pos = new THREE.Vector3();
  const cam = new THREE.Vector3();
  const look = new THREE.Vector3();
  getSlotPosition(0, pos);
  assert(Math.abs(pos.x) < 1e-6 && pos.z > 10, 'Universe at +Z');
  getSlotPosition(1, pos);
  assert(pos.x < -5, 'Iris left (-X)');
  getSlotPosition(6, pos);
  assert(pos.x > 5, 'Strata right (+X)');

  const delta = shortestAngleDelta(getSlotAngle(0), getSlotAngle(6));
  assert(Math.abs(delta - (Math.PI * 2) / 7) < 1e-4, 'Shortest-arc delta check');
  assert(
    getTransitionDurationMs(1, false) === 750 && getTransitionDurationMs(3, false) === 1050,
    'Transition timings 750ms/1050ms failed',
  );
  getCameraPoseForState(getSlotAngle(0), 2, cam, look);
  assert(cam.z > look.z, 'Camera looks inward');

  assert(classifyDragDelta(12, 5) === null && classifyDragDelta(80, 10) === 'prevSlot', 'Drag threshold right failed');
  assert(classifyDragDelta(-80, 10) === 'nextSlot' && classifyWheelDelta(60, 0) === 'nextSlot', 'Drag/wheel left failed');
  assert(classifyWheelDelta(0, 60) === 'nextDepth' && classifyWheelDelta(0, -60) === 'prevDepth', 'Wheel vertical depth failed');

  const gate = new GestureCooldownGate(620);
  assert(gate.tryAcquire(1000) && !gate.tryAcquire(1200) && gate.tryAcquire(1700), 'Cooldown lock check');
  assert(
    shouldIgnoreKeyTarget({ tagName: 'INPUT' }) && !shouldIgnoreKeyTarget({ tagName: 'DIV' }),
    'Input key focus guard failed',
  );

  let minVis = 1;
  let maxOrd = 0;
  for (let s = 0; s <= CHAOS_CYCLE_SECONDS; s += 0.5) {
    const p = evaluateChaosPhase(s);
    minVis = Math.min(minVis, p.visibilityFloor);
    maxOrd = Math.max(maxOrd, p.orderFactor);
  }
  assert(minVis >= 0.45 && maxOrd === 1, '16s chaos loop bounds');
  assert(createFragmentSpecs(24).length === 24, '24 fragments expected');

  const worldH = computeWorldSizeForScreenFraction(24.8, 44, 0.068);
  const visH = 2 * 24.8 * Math.tan((22 * Math.PI) / 180);
  assert(worldH / visH >= 0.06, 'Home sprites >= 6% screen height');

  const mon = new AdaptiveQualityMonitor();
  for (let i = 0; i < 60; i += 1) mon.sample(0.065);
  assert(mon.getTier() !== 'high', 'Quality step-down');
  for (let i = 0; i < 360; i += 1) mon.sample(0.016);
  assert(mon.getTier() === 'high', 'Quality recovery to high');
  console.log('M1–M4 nav, 3D ring, input & chaos checks passed.');
}

runNavChecks();
runSceneAndInputChecks();
