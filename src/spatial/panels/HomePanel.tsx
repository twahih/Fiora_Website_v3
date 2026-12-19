/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight } from 'lucide-react';
import { BRAND_ASSETS, FIORA_IDENTITY } from '../config/content.ts';
import type { DestinationId } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';

interface HomePanelProps {
  onNavigate: (id: DestinationId, depth?: number) => void;
}

export function HomePanel({ onNavigate }: HomePanelProps) {
  return (
    <div className="space-y-4">
      <header className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <img
              src={BRAND_ASSETS.ringMark}
              alt=""
              referrerPolicy="no-referrer"
              className="h-4 w-4 object-contain"
            />
            <p className="font-mono text-[10px] tracking-[0.14em] text-[#93A7C1] uppercase">
              FIORA · Analytics
            </p>
          </div>
          <img
            src={BRAND_ASSETS.wordmarkWhite}
            alt="FIORA"
            referrerPolicy="no-referrer"
            className="h-3.5 w-auto object-contain opacity-90"
          />
        </div>

        <h1 className="font-display text-2xl leading-tight font-semibold tracking-tight text-[#EEF3F8]">
          {FIORA_IDENTITY.primaryTagline}
        </h1>

        <p className="text-sm font-medium text-[#CBD8E8]">
          {FIORA_IDENTITY.supportingIdea}
        </p>

        <p className="text-xs leading-relaxed text-[#93A7C1]">
          Complex systems are usually seen through disconnected numbers. FIORA turns
          fragmented records and live spaces into a living 3D system you can orbit, enter,
          and test.
        </p>
      </header>

      <div className="space-y-3 border-t border-white/10 pt-3.5">
        <div
          className="border-l-2 pl-3"
          style={{ borderColor: SPATIAL_COLORS.brandCyan }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <img
                src={BRAND_ASSETS.strataMark}
                alt=""
                referrerPolicy="no-referrer"
                className="h-4 w-4 object-contain"
              />
              <h2 className="font-display text-sm font-semibold text-[#EEF3F8]">
                FIORA Strata
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('strata', 0)}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] text-[#0BA6D4] hover:opacity-80"
            >
              <span>Enter</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#CBD8E8]">
            See a bank as a living system, not disconnected reports.
          </p>
        </div>

        <div
          className="border-l-2 pl-3"
          style={{ borderColor: SPATIAL_COLORS.iris }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <img
                src={BRAND_ASSETS.irisTile}
                alt=""
                referrerPolicy="no-referrer"
                className="h-4 w-4 rounded object-contain"
              />
              <h2 className="font-display text-sm font-semibold text-[#EEF3F8]">
                FIORA Iris
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('iris', 0)}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] text-[#0DD3BC] hover:opacity-80"
            >
              <span>Enter</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#CBD8E8]">
            See a space from existing cameras — zero video stored.
          </p>
        </div>
      </div>

      <footer className="flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-3.5">
        <button
          type="button"
          onClick={() => onNavigate('contact', 0)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#EEF3F8] px-3.5 py-2 text-xs font-semibold text-[#070D17] hover:opacity-90"
        >
          <span>Talk to FIORA</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('approach', 0)}
          className="cursor-pointer rounded-md border border-white/15 px-3 py-2 text-xs font-medium text-[#CBD8E8] hover:border-white/35 hover:text-[#EEF3F8]"
        >
          Five dimensions
        </button>
      </footer>
    </div>
  );
}
