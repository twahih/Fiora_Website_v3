/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight } from 'lucide-react';
import { BRAND_ASSETS, FIORA_BOUNDARIES, FIORA_IDENTITY } from '../config/content.ts';
import type { DestinationId } from '../config/destinations.ts';

interface AboutPanelProps {
  onNavigate: (id: DestinationId, depth?: number) => void;
}

export function AboutPanel({ onNavigate }: AboutPanelProps) {
  return (
    <div className="space-y-5">
      <header className="space-y-2.5">
        <p className="font-mono text-xs tracking-[0.16em] text-[#93A7C1] uppercase">
          About FIORA
        </p>
        <h1 className="font-display text-2xl leading-tight font-semibold text-[#EEF3F8] md:text-[1.75rem]">
          {FIORA_IDENTITY.primaryTagline}
        </h1>
        <p className="text-sm leading-relaxed text-[#CBD8E8]">
          {FIORA_IDENTITY.corporateDefinition}
        </p>
      </header>

      {/* Dark-mode FIORA brand suite signature bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-white/12 bg-[#070D17] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <img
            src={BRAND_ASSETS.gridMark}
            alt=""
            referrerPolicy="no-referrer"
            className="h-7 w-7 object-contain"
          />
          <div className="flex flex-col">
            <img
              src={BRAND_ASSETS.wordmarkWhite}
              alt="FIORA"
              referrerPolicy="no-referrer"
              className="h-4 w-auto object-contain object-left"
            />
            <span className="mt-1 font-mono text-[8.5px] tracking-[0.16em] text-[#93A7C1] uppercase">
              Data · Models · Decisions
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3.5 border-l border-white/12 pl-3.5">
          <button
            type="button"
            onClick={() => onNavigate('strata', 0)}
            className="flex cursor-pointer flex-col items-center gap-1 transition-opacity hover:opacity-80"
          >
            <img
              src={BRAND_ASSETS.strataMark}
              alt="FIORA Strata"
              referrerPolicy="no-referrer"
              className="h-5 w-5 object-contain"
            />
            <span className="font-mono text-[9.5px] text-[#0BA6D4]">Strata</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('iris', 0)}
            className="flex cursor-pointer flex-col items-center gap-1 transition-opacity hover:opacity-80"
          >
            <img
              src={BRAND_ASSETS.irisTile}
              alt="FIORA Iris"
              referrerPolicy="no-referrer"
              className="h-5 w-5 rounded object-contain"
            />
            <span className="font-mono text-[9.5px] text-[#0DD3BC]">Iris</span>
          </button>
        </div>
      </div>

      <div className="space-y-2.5 border-t border-white/10 pt-4">
        <h2 className="font-mono text-xs tracking-[0.14em] text-[#93A7C1] uppercase">
          Focus & Boundaries
        </h2>
        <ul className="space-y-2 text-xs leading-relaxed text-[#CBD8E8]">
          {FIORA_BOUNDARIES.map((line) => (
            <li key={line}>· {line}</li>
          ))}
        </ul>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <h2 className="font-mono text-xs tracking-[0.14em] text-[#93A7C1] uppercase">
          Architecture & Data Posture
        </h2>
        <div className="grid gap-2.5 text-[11px] leading-snug text-[#CBD8E8] sm:grid-cols-2">
          <div className="rounded-md border border-white/10 bg-[#070D17] p-2.5">
            <p className="font-mono text-[10px] tracking-[0.08em] text-[#0BA6D4] uppercase">
              Strata · Institutions
            </p>
            <p className="mt-1 text-[#93A7C1]">
              Auditable rule lineage, counterfactual isolation, and structured institutional governance.
            </p>
          </div>
          <div className="rounded-md border border-white/10 bg-[#070D17] p-2.5">
            <p className="font-mono text-[10px] tracking-[0.08em] text-[#0DD3BC] uppercase">
              Iris · Physical Ops
            </p>
            <p className="mt-1 text-[#93A7C1]">
              Zero video footage stored on disk. Only anonymous counts, dwell, and alerts remain.
            </p>
          </div>
        </div>
      </div>

      <footer className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={() => onNavigate('contact', 0)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#EEF3F8] px-4 py-2 text-sm font-semibold text-[#070D17] hover:opacity-90"
        >
          <span>Talk to FIORA</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('strata', 0)}
          className="cursor-pointer rounded-md border border-white/15 px-3 py-2 font-mono text-xs text-[#0BA6D4] hover:border-[#0BA6D4]/60"
        >
          Explore Strata
        </button>

        <button
          type="button"
          onClick={() => onNavigate('iris', 0)}
          className="cursor-pointer rounded-md border border-white/15 px-3 py-2 font-mono text-xs text-[#0DD3BC] hover:border-[#0DD3BC]/60"
        >
          Explore Iris
        </button>
      </footer>
    </div>
  );
}
