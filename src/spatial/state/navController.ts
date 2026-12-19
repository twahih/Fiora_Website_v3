/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { DestinationId } from '../config/destinations.ts';
import { DEPTH, isDestinationId, RING } from '../config/destinations.ts';
import { normalizeHash, parseHashRoute } from '../utils/route.ts';

export type NavDirection = 'left' | 'right' | 'deeper' | 'shallower' | 'direct' | 'history';

export interface NavigationState {
  id: DestinationId;
  slotIndex: number;
  depth: number;
  route: string;
  direction: NavDirection;
  slotDistance: number;
}

export interface BrowserHistoryAdapter {
  getHash: () => string;
  setHash: (hash: string) => void;
  addListener: (event: 'hashchange' | 'popstate', cb: () => void) => void;
  removeListener: (event: 'hashchange' | 'popstate', cb: () => void) => void;
}

type Listener = (state: NavigationState) => void;

export class NavController {
  private currentSlotIndex = 0;
  private currentDepthIndex = 0;
  private lastDirection: NavDirection = 'direct';
  private lastSlotDistance = 0;
  private listeners: Set<Listener> = new Set();
  private syncTimerOrLock = false;

  public getRingIndex(id: string): number {
    const idx = RING.findIndex((r) => r.id === id);
    return idx >= 0 ? idx : 0;
  }

  public nextSlot(): void {
    // Stepping Right from Universe (0) goes to Strata (6), wrapping through Approach -> ... -> Iris -> Universe.
    const prevIdx = this.currentSlotIndex;
    this.currentSlotIndex = (this.currentSlotIndex - 1 + RING.length) % RING.length;
    this.currentDepthIndex = 0;
    this.lastDirection = 'right';
    this.lastSlotDistance = this.computeShortestSlotDistance(prevIdx, this.currentSlotIndex);
    this.notify();
  }

  public prevSlot(): void {
    // Stepping Left from Universe (0) goes to Iris (1), wrapping through Insights -> ... -> Strata -> Universe.
    const prevIdx = this.currentSlotIndex;
    this.currentSlotIndex = (this.currentSlotIndex + 1) % RING.length;
    this.currentDepthIndex = 0;
    this.lastDirection = 'left';
    this.lastSlotDistance = this.computeShortestSlotDistance(prevIdx, this.currentSlotIndex);
    this.notify();
  }

  public nextDepth(): void {
    const ringItem = RING[this.currentSlotIndex];
    const levels = DEPTH[ringItem.id] ?? [];
    if (levels.length <= 1) return;

    if (this.currentDepthIndex < levels.length - 1) {
      this.currentDepthIndex += 1;
    } else {
      this.currentDepthIndex = 0;
    }
    this.lastDirection = 'deeper';
    this.lastSlotDistance = 0;
    this.notify();
  }

  public prevDepth(): void {
    const ringItem = RING[this.currentSlotIndex];
    if (this.currentDepthIndex > 0) {
      this.currentDepthIndex -= 1;
      this.lastDirection = 'shallower';
      this.lastSlotDistance = 0;
      this.notify();
      return;
    }

    if (ringItem.id !== 'universe') {
      const prevIdx = this.currentSlotIndex;
      this.currentSlotIndex = 0;
      this.currentDepthIndex = 0;
      this.lastDirection = 'shallower';
      this.lastSlotDistance = this.computeShortestSlotDistance(prevIdx, 0);
      this.notify();
    }
  }

  public goTo(id: string, depth = 0, direction: NavDirection = 'direct'): void {
    const safeId: DestinationId = isDestinationId(id) ? id : 'universe';
    const prevIdx = this.currentSlotIndex;
    const slotIdx = this.getRingIndex(safeId);
    const levels = DEPTH[safeId] ?? [];
    const safeDepth = Math.max(0, Math.min(levels.length - 1, depth));

    this.currentSlotIndex = slotIdx;
    this.currentDepthIndex = safeDepth;
    this.lastDirection = direction;
    this.lastSlotDistance = this.computeShortestSlotDistance(prevIdx, slotIdx);
    this.notify();
  }

  public goToRoute(rawHash: string, direction: NavDirection = 'direct'): void {
    const parsed = parseHashRoute(rawHash);
    this.goTo(parsed.id, parsed.depth, direction);
  }

  public getCurrent(): NavigationState {
    const ringItem = RING[this.currentSlotIndex];
    const levels = DEPTH[ringItem.id] ?? [];
    const depthItem = levels[this.currentDepthIndex] ?? levels[0];

    return {
      id: ringItem.id,
      slotIndex: this.currentSlotIndex,
      depth: this.currentDepthIndex,
      route: depthItem ? depthItem.route : ringItem.route,
      direction: this.lastDirection,
      slotDistance: this.lastSlotDistance,
    };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getCurrent());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public bindBrowserHistory(adapter?: BrowserHistoryAdapter): () => void {
    const host: BrowserHistoryAdapter | null =
      adapter ??
      (typeof window !== 'undefined'
        ? {
            getHash: () => window.location.hash,
            setHash: (hash: string) => {
              if (normalizeHash(window.location.hash) !== normalizeHash(hash)) {
                window.location.hash = hash;
              }
            },
            addListener: (evt, cb) => window.addEventListener(evt, cb),
            removeListener: (evt, cb) => window.removeEventListener(evt, cb),
          }
        : null);

    if (!host) return () => {};

    const syncFromHost = () => {
      if (this.syncTimerOrLock) return;
      const parsed = parseHashRoute(host.getHash());
      const cur = this.getCurrent();
      if (cur.id !== parsed.id || cur.depth !== parsed.depth) {
        this.syncTimerOrLock = true;
        try {
          this.goTo(parsed.id, parsed.depth, 'history');
        } finally {
          this.syncTimerOrLock = false;
        }
      }
      if (normalizeHash(host.getHash()) !== normalizeHash(parsed.route)) {
        host.setHash(parsed.route);
      }
    };

    // Hydrate initial deep link immediately
    if (host.getHash()) {
      syncFromHost();
    }

    const unsubscribe = this.subscribe((state) => {
      if (this.syncTimerOrLock) return;
      if (normalizeHash(host.getHash()) !== normalizeHash(state.route)) {
        this.syncTimerOrLock = true;
        try {
          host.setHash(state.route);
        } finally {
          this.syncTimerOrLock = false;
        }
      }
    });

    host.addListener('hashchange', syncFromHost);
    host.addListener('popstate', syncFromHost);

    return () => {
      unsubscribe();
      host.removeListener('hashchange', syncFromHost);
      host.removeListener('popstate', syncFromHost);
    };
  }

  private computeShortestSlotDistance(fromIdx: number, toIdx: number): number {
    const diff = Math.abs(toIdx - fromIdx);
    return Math.min(diff, RING.length - diff);
  }

  private notify(): void {
    const state = this.getCurrent();
    for (const listener of this.listeners) {
      listener(state);
    }
  }
}

export const navController = new NavController();

export const nextSlot = () => navController.nextSlot();
export const prevSlot = () => navController.prevSlot();
export const nextDepth = () => navController.nextDepth();
export const prevDepth = () => navController.prevDepth();
export const goTo = (id: string, depth = 0) => navController.goTo(id, depth);
export const goToRoute = (hash: string) => navController.goToRoute(hash);
export const getCurrent = () => navController.getCurrent();
export const subscribe = (listener: Listener) => navController.subscribe(listener);
export const bindBrowserHistory = (adapter?: BrowserHistoryAdapter) =>
  navController.bindBrowserHistory(adapter);
