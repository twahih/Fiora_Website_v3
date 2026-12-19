/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { DestinationId } from '../config/destinations.ts';
import { DEPTH, getRingItem, RING } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';
import { getDestinationAccentHex } from '../scene/ringLayout.ts';
import type { NavigationState } from '../state/navController.ts';

interface RingPagerHUDProps {
  navState: NavigationState;
  freeOrbited?: boolean;
  tourActive?: boolean;
  onStartTour?: () => void;
  onRecenter?: () => void;
  onPrevSlot: () => void;
  onNextSlot: () => void;
  onPrevDepth: () => void;
  onNextDepth: () => void;
  onSelectDestination: (id: DestinationId, depth?: number) => void;
}

export function RingPagerHUD({
  navState,
  freeOrbited = false,
  tourActive = false,
  onStartTour,
  onRecenter,
  onPrevSlot,
  onNextSlot,
  onPrevDepth,
  onNextDepth,
  onSelectDestination,
}: RingPagerHUDProps) {
  const levels = DEPTH[navState.id] ?? [];
  const accentHex = getDestinationAccentHex(navState.id);
  const currentItem = getRingItem(navState.id);

  const leftIdx = (navState.slotIndex + 1) % RING.length;
  const rightIdx = (navState.slotIndex - 1 + RING.length) % RING.length;
  const leftLabel = RING[leftIdx]?.label ?? 'Prev';
  const rightLabel = RING[rightIdx]?.label ?? 'Next';
  const hasDepth = levels.length > 1;

  return (
    <div
      data-spatial-panel="true"
      className="pointer-events-none fixed right-0 bottom-3 left-0 z-30 flex justify-center px-3"
    >
      <nav
        aria-label="Spatial pager controls"
        className="pointer-events-auto flex max-w-full flex-nowrap items-center gap-2 overflow-x-auto rounded-lg border px-2.5 py-1.5 whitespace-nowrap shadow-2xl"
        style={{
          backgroundColor: SPATIAL_COLORS.panelSurface,
          borderColor: SPATIAL_COLORS.panelBorder,
          boxShadow: `inset 0 1.5px 0 ${accentHex}88, 0 16px 40px rgba(3, 8, 16, 0.65)`,
        }}
      >
        <button
          type="button"
          onClick={onPrevSlot}
          aria-label={`Rotate left to ${leftLabel}`}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-white/15 px-2 py-1 font-mono text-[11px] text-[#CBD8E8] hover:border-white/35 hover:text-[#EEF3F8]"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">{leftLabel}</span>
        </button>

        {navState.id !== 'universe' && (
          <button
            type="button"
            onClick={() => onSelectDestination('universe', 0)}
            title="Return to FIORA Core"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-white/12 px-2 py-1 font-mono text-[11px] text-[#CBD8E8] hover:border-white/30 hover:text-[#EEF3F8]"
          >
            <Compass className="h-3 w-3" aria-hidden="true" />
            <span className="hidden md:inline">Core</span>
          </button>
        )}

        <div
          role="group"
          aria-label="Ring destinations"
          className="flex shrink-0 items-center gap-1 px-1"
        >
          {RING.map((item) => {
            const isActive = item.id === navState.id;
            const itemAccent = getDestinationAccentHex(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectDestination(item.id, 0)}
                title={item.label}
                aria-label={`Jump to ${item.label}`}
                aria-pressed={isActive}
                className={`h-2 shrink-0 cursor-pointer rounded-sm transition-all ${
                  isActive ? 'w-5' : 'w-2 opacity-45 hover:opacity-85'
                }`}
                style={{
                  backgroundColor: isActive ? itemAccent : SPATIAL_COLORS.neutral,
                }}
              />
            );
          })}
        </div>

        <span
          className="shrink-0 font-mono text-[11px] font-medium"
          style={{ color: accentHex }}
        >
          {currentItem.label}
        </span>

        {hasDepth && (
          <div className="flex shrink-0 items-center gap-1 border-l border-white/12 pl-2 font-mono text-[11px]">
            <button
              type="button"
              onClick={onPrevDepth}
              aria-label="Step shallower"
              title="Up"
              className="cursor-pointer rounded border border-white/12 p-1 text-[#CBD8E8] hover:border-white/30 hover:text-[#EEF3F8]"
            >
              <ChevronUp className="h-3 w-3" aria-hidden="true" />
            </button>
            <span className="px-0.5 text-[#EEF3F8]">
              {navState.depth + 1}/{levels.length}
            </span>
            <button
              type="button"
              onClick={onNextDepth}
              aria-label="Enter deeper level"
              title="Enter deeper"
              className="cursor-pointer rounded border border-white/12 p-1 text-[#CBD8E8] hover:border-white/30 hover:text-[#EEF3F8]"
            >
              <ChevronDown className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        )}

        {onStartTour && !tourActive && (
          <button
            type="button"
            onClick={onStartTour}
            title="Play guided overview"
            aria-label="Play guided overview"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-white/12 px-2 py-1 font-mono text-[11px] text-[#CBD8E8] hover:border-[#0DD3BC]/50 hover:text-[#EEF3F8]"
          >
            <Play className="h-3 w-3 text-[#0DD3BC]" aria-hidden="true" />
            <span className="hidden md:inline">Tour</span>
          </button>
        )}

        {freeOrbited && onRecenter && (
          <button
            type="button"
            onClick={onRecenter}
            title="Recenter 360° camera"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-white/15 px-2 py-1 font-mono text-[11px] text-[#0DD3BC] hover:border-[#0DD3BC]/50"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span className="hidden md:inline">Recenter</span>
          </button>
        )}

        <button
          type="button"
          onClick={onNextSlot}
          aria-label={`Rotate right to ${rightLabel}`}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-white/15 px-2 py-1 font-mono text-[11px] text-[#CBD8E8] hover:border-white/35 hover:text-[#EEF3F8]"
        >
          <span className="hidden sm:inline">{rightLabel}</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
