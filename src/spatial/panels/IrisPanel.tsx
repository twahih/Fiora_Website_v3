/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Play } from 'lucide-react';
import { useState } from 'react';
import { BRAND_ASSETS, IRIS_CARD_DIVES, PRODUCTS } from '../config/content.ts';
import type { DestinationId } from '../config/destinations.ts';
import { DEPTH } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';
import { IrisVisuals } from './IrisVisuals.tsx';
import { ProductTabsHeader } from './ProductTabsHeader.tsx';

interface IrisPanelProps {
  depth: number;
  onSelectDepth: (depthIndex: number) => void;
  onNavigate: (id: DestinationId, depth?: number) => void;
  onOpenVideo?: (productId: 'strata' | 'iris') => void;
}

const DEPTH_TO_DIVE_KEY: Record<string, string> = {
  'live-view': 'iris-cameras',
  'people-zones': 'iris-zones',
  'dwell-flow': 'iris-occupancy',
  'heatmaps-alerts': 'iris-events',
};

export function IrisPanel({
  depth,
  onSelectDepth,
  onNavigate,
  onOpenVideo,
}: IrisPanelProps) {
  const [perspective, setPerspective] = useState<'business' | 'technology'>('business');
  const product = PRODUCTS.find((p) => p.id === 'iris');
  const levels = DEPTH.iris;
  const activeLevel = levels[depth] ?? levels[0];

  if (!product) return null;

  const diveKey = DEPTH_TO_DIVE_KEY[activeLevel.id];
  const dive = diveKey ? IRIS_CARD_DIVES[diveKey] : null;

  return (
    <div className="space-y-4">
      <ProductTabsHeader
        productId="iris"
        eyebrow="FIORA Iris · Physical & Operational Analytics"
        title={dive ? dive.whatYouSeeTitle : product.headline}
        accentHex={SPATIAL_COLORS.iris}
        depth={depth}
        videoSrc={product.videoSrc}
        posterSrc={product.posterSrc}
        onSelectDepth={onSelectDepth}
        onNavigate={onNavigate}
        onOpenVideo={onOpenVideo}
      />

      {!dive ? (
        <div className="space-y-3.5">
          <button
            type="button"
            onClick={() => onOpenVideo?.('iris')}
            className="group relative block w-full cursor-pointer overflow-hidden rounded-lg border border-white/15 bg-[#070D17] text-left focus-visible:outline-2 focus-visible:outline-[#EEF3F8]"
          >
            <img
              src={BRAND_ASSETS.irisBanner}
              alt="FIORA Iris — Video Analytics from live cameras"
              referrerPolicy="no-referrer"
              className="aspect-[16/6] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <span className="inline-flex items-center gap-1.5 border-t border-white/10 bg-[#0A111E] px-3 py-1.5 font-mono text-[11px] text-[#0DD3BC]">
              <img
                src={BRAND_ASSETS.irisReticle}
                alt=""
                referrerPolicy="no-referrer"
                className="h-3.5 w-3.5 object-contain"
              />
              <Play className="h-3 w-3" aria-hidden="true" />
              <span>Watch FIORA Iris walkthrough</span>
            </span>
          </button>

          <div className="space-y-1.5 border-y border-white/10 py-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="font-mono text-lg font-semibold text-[#0DD3BC] tabular-nums">98%</p>
                <p className="font-mono text-[9px] tracking-[0.1em] text-[#93A7C1] uppercase">
                  Detection catch rate
                </p>
              </div>
              <p className="max-w-[180px] text-right font-mono text-[10px] text-[#93A7C1]">
                Edge-processed · Zero footage retained
              </p>
            </div>
            <p className="font-mono text-[9px] leading-snug text-[#7D92AD]">
              Frame-level evaluation benchmark. Raw frames discarded immediately in memory; site calibration tested in walkthrough.
            </p>
          </div>

          <p className="text-sm leading-relaxed text-[#CBD8E8]">
            {product.summary}
          </p>

          <div className="flex items-center gap-2 border-y border-white/10 py-2.5">
            <span className="font-mono text-xs text-[#93A7C1]">Perspective:</span>
            {(['business', 'technology'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPerspective(mode)}
                className={`cursor-pointer rounded-md px-3 py-1 font-mono text-xs capitalize transition-colors ${
                  perspective === mode
                    ? 'bg-[#0DD3BC] font-semibold text-[#06181A]'
                    : 'text-[#CBD8E8] hover:bg-white/5'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {perspective === 'business' ? (
            <div className="space-y-3 text-sm text-[#CBD8E8]">
              <p className="leading-relaxed">
                {product.businessPerspective.problemAddressed}
              </p>
              <ul className="space-y-1.5 border-t border-white/10 pt-3 text-xs text-[#93A7C1]">
                {product.businessPerspective.questionsAnswered.map((q) => (
                  <li key={q}>· {q}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="space-y-3 text-sm text-[#CBD8E8]">
              <p className="leading-relaxed">
                {product.technologyPerspective.processingSummary}
              </p>
              <ul className="space-y-1.5 border-t border-white/10 pt-3 text-xs text-[#93A7C1]">
                {product.technologyPerspective.modellingApproaches.map((m) => (
                  <li key={m}>· {m}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="font-mono text-xs text-[#0DD3BC]">
            {product.centralProposition}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-[#EEF3F8]">
              {dive.problemHeadline}
            </p>
            <p className="text-sm leading-relaxed text-[#CBD8E8]">
              {dive.howFioraSolves}
            </p>
            <p className="font-mono text-xs text-[#93A7C1]">
              {dive.techArchitectureNote}
            </p>
          </div>

          <IrisVisuals depthId={activeLevel.id} />
        </div>
      )}
    </div>
  );
}
