/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight, Play, X } from 'lucide-react';
import { useState } from 'react';
import { BRAND_ASSETS } from '../config/content.ts';
import type { DepthLevel, DestinationId } from '../config/destinations.ts';
import { DEPTH } from '../config/destinations.ts';

interface ProductTabsHeaderProps {
  productId: 'strata' | 'iris';
  eyebrow: string;
  title: string;
  accentHex: string;
  depth: number;
  videoSrc: string;
  posterSrc: string;
  onSelectDepth: (depthIndex: number) => void;
  onNavigate: (id: DestinationId, depth?: number) => void;
  onOpenVideo?: (productId: 'strata' | 'iris') => void;
}

export function ProductTabsHeader({
  productId,
  eyebrow,
  title,
  accentHex,
  depth,
  videoSrc,
  posterSrc,
  onSelectDepth,
  onNavigate,
  onOpenVideo,
}: ProductTabsHeaderProps) {
  const [showPreview, setShowPreview] = useState(false);
  const levels: DepthLevel[] = DEPTH[productId] ?? [];
  const logoSrc = productId === 'strata' ? BRAND_ASSETS.strataMark : BRAND_ASSETS.irisTile;

  const handleVideoClick = () => {
    if (onOpenVideo) {
      onOpenVideo(productId);
    } else {
      setShowPreview((v) => !v);
    }
  };

  return (
    <header className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5">
          <img
            src={logoSrc}
            alt={productId === 'strata' ? 'FIORA Strata' : 'FIORA Iris'}
            referrerPolicy="no-referrer"
            className="mt-0.5 h-7 w-7 shrink-0 rounded object-contain"
          />
          <div>
            <p
              className="font-mono text-[10px] tracking-[0.16em] uppercase"
              style={{ color: accentHex }}
            >
              {eyebrow}
            </p>
            <h1 className="mt-1 font-display text-xl leading-tight font-semibold text-[#EEF3F8] md:text-[1.45rem]">
              {title}
            </h1>
          </div>
        </div>

        {(depth > 0 || !onOpenVideo) && (
          <button
            type="button"
            onClick={handleVideoClick}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1 font-mono text-[11px] text-[#CBD8E8] transition-colors hover:border-white/35 hover:text-[#EEF3F8] focus-visible:outline-2 focus-visible:outline-[#EEF3F8]"
          >
            {showPreview ? (
              <>
                <X className="h-3 w-3" aria-hidden="true" />
                <span>Close</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" aria-hidden="true" />
                <span>Walkthrough</span>
              </>
            )}
          </button>
        )}
      </div>

      {showPreview && (
        <div className="overflow-hidden rounded-lg border border-white/15 bg-[#070D17]">
          <video
            controls
            playsInline
            preload="metadata"
            poster={posterSrc}
            src={videoSrc}
            className="aspect-video w-full object-cover"
          />
        </div>
      )}

      {/* Depth tabs synchronized 1:1 with hash route */}
      <div
        role="tablist"
        aria-label={`${productId} views`}
        className="flex flex-wrap gap-1.5 border-b border-white/10 pb-3"
      >
        {levels.map((lvl) => {
          const active = lvl.depthIndex === depth;
          return (
            <button
              key={lvl.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onSelectDepth(lvl.depthIndex)}
              className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#EEF3F8] ${
                active
                  ? 'bg-white/12 font-medium text-[#EEF3F8]'
                  : 'text-[#93A7C1] hover:bg-white/5 hover:text-[#CBD8E8]'
              }`}
              style={
                active
                  ? { boxShadow: `inset 0 -2px 0 ${accentHex}` }
                  : undefined
              }
            >
              {lvl.depthIndex === 0 ? 'Overview' : lvl.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onNavigate('contact', 0)}
          className="ml-auto inline-flex cursor-pointer items-center gap-1 font-mono text-xs transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-[#EEF3F8]"
          style={{ color: accentHex }}
        >
          <span>Talk to FIORA</span>
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
