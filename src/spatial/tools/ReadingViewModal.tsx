/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight, Play, X } from 'lucide-react';
import { useEffect } from 'react';
import {
  ANALYTICAL_DIMENSIONS,
  BRAND_ASSETS,
  FIORA_BOUNDARIES,
  FIORA_IDENTITY,
  INSIGHT_ARTICLES,
  PRODUCTS,
} from '../config/content.ts';
import type { DestinationId } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';

interface ReadingViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateIn3D: (id: DestinationId, depth?: number) => void;
  onOpenVideo: (productId: 'strata' | 'iris') => void;
}

export function ReadingViewModal({
  isOpen,
  onClose,
  onNavigateIn3D,
  onOpenVideo,
}: ReadingViewModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const open3D = (id: DestinationId, depth = 0) => {
    onNavigateIn3D(id, depth);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="FIORA 2D Reading view"
      className="fixed inset-0 z-40 overflow-y-auto px-4 pt-20 pb-16"
      style={{ backgroundColor: SPATIAL_COLORS.fieldBg }}
    >
      <div className="mx-auto max-w-3xl space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="mb-2 flex items-center gap-2.5">
              <img
                src={BRAND_ASSETS.gridMark}
                alt=""
                referrerPolicy="no-referrer"
                className="h-5 w-5 object-contain"
              />
              <img
                src={BRAND_ASSETS.wordmarkWhite}
                alt="FIORA"
                referrerPolicy="no-referrer"
                className="h-5 w-auto object-contain"
              />
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#EEF3F8]">
              {FIORA_IDENTITY.primaryTagline}
            </h1>
            <p className="mt-1 text-base text-[#CBD8E8]">
              {FIORA_IDENTITY.supportingIdea}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/20 px-3.5 py-2 font-mono text-xs text-[#EEF3F8] hover:border-white/40"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to 3D Universe</span>
          </button>
        </div>

        <section className="space-y-6">
          <h2 className="font-mono text-xs tracking-[0.16em] text-[#93A7C1] uppercase">
            Products
          </h2>
          <div className="grid gap-8 md:grid-cols-2">
            {PRODUCTS.map((p) => (
              <div
                key={p.id}
                className="space-y-3 border-t-2 pt-4"
                style={{ borderColor: p.accentHex }}
              >
                <div className="flex items-center gap-2.5">
                  <img
                    src={p.logoSrc}
                    alt={p.fullName}
                    referrerPolicy="no-referrer"
                    className="h-6 w-6 rounded object-contain"
                  />
                  <p className="font-mono text-xs uppercase" style={{ color: p.accentHex }}>
                    {p.fullName}
                  </p>
                </div>
                <img
                  src={p.id === 'iris' ? BRAND_ASSETS.irisBanner : p.posterSrc}
                  alt={p.headline}
                  referrerPolicy="no-referrer"
                  className="aspect-video w-full rounded-md border border-white/10 object-cover"
                />
                <h3 className="font-display text-xl font-semibold text-[#EEF3F8]">
                  {p.headline}
                </h3>
                <p className="text-sm leading-relaxed text-[#CBD8E8]">{p.summary}</p>
                <div className="flex flex-wrap gap-3 pt-1 font-mono text-xs">
                  <button
                    type="button"
                    onClick={() => open3D(p.id as DestinationId, 0)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[#EEF3F8] hover:opacity-80"
                    style={{ color: p.accentHex }}
                  >
                    <span>Inspect in 3D</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenVideo(p.id as 'strata' | 'iris')}
                    className="inline-flex cursor-pointer items-center gap-1 text-[#CBD8E8] hover:text-[#EEF3F8]"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Walkthrough</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 border-t border-white/10 pt-8">
          <h2 className="font-mono text-xs tracking-[0.16em] text-[#93A7C1] uppercase">
            Five Dimensions of FIORA Approach
          </h2>
          <div className="divide-y divide-white/10">
            {ANALYTICAL_DIMENSIONS.map((d, i) => (
              <div key={d.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <div>
                  <span className="mr-2 font-mono text-xs text-[#93A7C1]">{d.index}.</span>
                  <span className="font-display text-sm font-semibold text-[#EEF3F8]">
                    {d.title}
                  </span>
                  <p className="mt-1 text-xs text-[#CBD8E8]">{d.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => open3D('approach', i + 1)}
                  className="cursor-pointer font-mono text-xs text-[#93A7C1] hover:text-[#EEF3F8]"
                >
                  Open in 3D →
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 border-t border-white/10 pt-8">
          <h2 className="font-mono text-xs tracking-[0.16em] text-[#93A7C1] uppercase">
            Insights & Boundaries
          </h2>
          <div className="space-y-3">
            {INSIGHT_ARTICLES.map((art, i) => (
              <div key={art.id} className="flex items-baseline justify-between gap-4">
                <span className="text-sm text-[#EEF3F8]">{art.title}</span>
                <button
                  type="button"
                  onClick={() => open3D('insights', i + 1)}
                  className="cursor-pointer font-mono text-xs text-[#93A7C1] hover:text-[#EEF3F8]"
                >
                  Read →
                </button>
              </div>
            ))}
          </div>
          <ul className="space-y-1.5 border-t border-white/10 pt-4 text-xs text-[#93A7C1]">
            {FIORA_BOUNDARIES.map((b) => (
              <li key={b}>· {b}</li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <div className="flex items-center gap-2.5 rounded-lg border border-white/12 bg-[#0B1424] px-4 py-2.5">
              <img
                src={BRAND_ASSETS.gridMark}
                alt=""
                referrerPolicy="no-referrer"
                className="h-6 w-6 object-contain"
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

            <button
              type="button"
              onClick={() => open3D('contact', 0)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#EEF3F8] px-5 py-2.5 text-sm font-semibold text-[#070D17]"
            >
              <span>Talk to FIORA</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
