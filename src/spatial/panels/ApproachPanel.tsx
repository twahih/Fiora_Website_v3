/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight } from 'lucide-react';
import { ANALYTICAL_DIMENSIONS, BRAND_ASSETS, FIORA_IDENTITY } from '../config/content.ts';
import type { DestinationId } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';

interface ApproachPanelProps {
  depth: number;
  onSelectDepth: (depthIndex: number) => void;
  onNavigate: (id: DestinationId, depth?: number) => void;
}

export function ApproachPanel({
  depth,
  onSelectDepth,
  onNavigate,
}: ApproachPanelProps) {
  const activeDim = depth > 0 ? ANALYTICAL_DIMENSIONS[depth - 1] ?? null : null;

  return (
    <div className="space-y-5">
      <header className="space-y-3">
        <p className="font-mono text-xs tracking-[0.16em] text-[#93A7C1] uppercase">
          Approach · Five Dimensions
        </p>
        <h1 className="font-display text-2xl leading-tight font-semibold text-[#EEF3F8] md:text-[1.75rem]">
          {activeDim
            ? `${activeDim.index}. ${activeDim.title}`
            : 'Observe, Represent, Understand, Explore, Decide.'}
        </h1>

        <div
          role="tablist"
          aria-label="Approach dimensions"
          className="flex flex-wrap gap-1.5 border-b border-white/10 pb-3"
        >
          <button
            role="tab"
            type="button"
            aria-selected={depth === 0}
            onClick={() => onSelectDepth(0)}
            className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
              depth === 0
                ? 'bg-white/12 font-medium text-[#EEF3F8]'
                : 'text-[#93A7C1] hover:bg-white/5 hover:text-[#CBD8E8]'
            }`}
          >
            Overview
          </button>
          {ANALYTICAL_DIMENSIONS.map((dim, idx) => {
            const active = depth === idx + 1;
            return (
              <button
                key={dim.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectDepth(idx + 1)}
                className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                  active
                    ? 'bg-white/12 font-medium text-[#EEF3F8]'
                    : 'text-[#93A7C1] hover:bg-white/5 hover:text-[#CBD8E8]'
                }`}
              >
                {dim.index} {dim.title}
              </button>
            );
          })}
        </div>
      </header>

      {!activeDim ? (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-[#CBD8E8]">
            {FIORA_IDENTITY.beyondDashboards}
          </p>
          <p className="text-xs leading-relaxed text-[#93A7C1]">
            {FIORA_IDENTITY.beyondDashboardsNote}
          </p>

          <ol className="divide-y divide-white/10 border-t border-white/10">
            {ANALYTICAL_DIMENSIONS.map((dim, idx) => (
              <li key={dim.id} className="py-2.5">
                <button
                  type="button"
                  onClick={() => onSelectDepth(idx + 1)}
                  className="flex w-full cursor-pointer items-baseline justify-between gap-4 text-left transition-colors hover:text-[#EEF3F8]"
                >
                  <span>
                    <span className="mr-2 font-mono text-xs text-[#93A7C1]">
                      {dim.index}.
                    </span>
                    <span className="font-display text-sm font-semibold text-[#EEF3F8]">
                      {dim.title}
                    </span>
                  </span>
                  <span className="truncate text-xs text-[#93A7C1]">
                    {dim.summary}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-[#CBD8E8]">
            {activeDim.summary}
          </p>

          <div className="grid gap-5 border-t border-white/10 pt-4 sm:grid-cols-2">
            <div
              className="border-t-2 pt-3"
              style={{ borderColor: SPATIAL_COLORS.brandCyan }}
            >
              <div className="flex items-center gap-2">
                <img
                  src={BRAND_ASSETS.strataMark}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-4 w-4 object-contain"
                />
                <p className="font-mono text-[11px] tracking-[0.14em] text-[#0BA6D4] uppercase">
                  In FIORA Strata
                </p>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#CBD8E8]">
                {activeDim.strataNote}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('strata', 0)}
                className="mt-2.5 inline-flex cursor-pointer items-center gap-1 font-mono text-xs text-[#0BA6D4] hover:opacity-80"
              >
                <span>Open Strata</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>

            <div
              className="border-t-2 pt-3"
              style={{ borderColor: SPATIAL_COLORS.iris }}
            >
              <div className="flex items-center gap-2">
                <img
                  src={BRAND_ASSETS.irisTile}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-4 w-4 rounded object-contain"
                />
                <p className="font-mono text-[11px] tracking-[0.14em] text-[#0DD3BC] uppercase">
                  In FIORA Iris
                </p>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#CBD8E8]">
                {activeDim.irisNote}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('iris', 0)}
                className="mt-2.5 inline-flex cursor-pointer items-center gap-1 font-mono text-xs text-[#0DD3BC] hover:opacity-80"
              >
                <span>Open Iris</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
