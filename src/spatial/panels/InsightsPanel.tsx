/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowLeft, ArrowRight, Check, Link2 } from 'lucide-react';
import { useState } from 'react';
import { INSIGHT_ARTICLES } from '../config/content.ts';
import type { DestinationId } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';

interface InsightsPanelProps {
  depth: number;
  onSelectDepth: (depthIndex: number) => void;
  onNavigate: (id: DestinationId, depth?: number) => void;
}

function getProductColor(relatedProduct: string): string {
  if (relatedProduct === 'strata') return SPATIAL_COLORS.brandCyan;
  if (relatedProduct === 'iris') return SPATIAL_COLORS.brandTeal;
  return SPATIAL_COLORS.neutralLight;
}

function getDeepLinkTarget(relatedProduct: string): {
  id: DestinationId;
  depth: number;
  label: string;
} {
  if (relatedProduct === 'strata') {
    return { id: 'strata', depth: 4, label: 'Inspect Scenario Lab' };
  }
  if (relatedProduct === 'iris') {
    return { id: 'iris', depth: 1, label: 'See Zero-Footage Pipeline' };
  }
  return { id: 'approach', depth: 0, label: 'Explore Five Dimensions' };
}

export function InsightsPanel({
  depth,
  onSelectDepth,
  onNavigate,
}: InsightsPanelProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const article = depth > 0 ? INSIGHT_ARTICLES[depth - 1] ?? null : null;

  if (!article) {
    return (
      <div className="space-y-5">
        <header className="space-y-2">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#93A7C1] uppercase">
            Insights · FIORA Research
          </p>
          <h1 className="font-display text-2xl font-semibold text-[#EEF3F8]">
            Essays on systems, institutions, and spaces.
          </h1>
          <p className="text-sm text-[#93A7C1]">
            Why reports describe what already settled, and how connected models close the loop.
          </p>
        </header>

        <div className="space-y-2.5 border-t border-white/10 pt-4">
          {INSIGHT_ARTICLES.map((item, idx) => {
            const accent = getProductColor(item.relatedProduct);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectDepth(idx + 1)}
                className="group block w-full cursor-pointer rounded-lg border border-white/10 bg-[#070D17]/80 p-3.5 text-left transition-colors hover:border-white/25 hover:bg-[#0B1424]"
                style={{ boxShadow: `inset 2px 0 0 ${accent}` }}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[10.5px]">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#7D92AD]">0{idx + 1}</span>
                    <span aria-hidden="true" className="text-white/20">·</span>
                    <span className="font-medium" style={{ color: accent }}>
                      {item.category}
                    </span>
                  </div>
                  <span className="text-[#7D92AD]">{item.readTime}</span>
                </div>
                <h2 className="mt-1.5 font-display text-[15px] font-semibold text-[#EEF3F8] transition-colors group-hover:text-white">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#CBD8E8]">
                  {item.summary}
                </p>
                <span
                  className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-[11px] transition-transform group-hover:translate-x-0.5"
                  style={{ color: accent }}
                >
                  <span>Read note</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const productColor = getProductColor(article.relatedProduct);
  const deepLink = getDeepLinkTarget(article.relatedProduct);
  const nextDepth = depth < INSIGHT_ARTICLES.length ? depth + 1 : 1;
  const nextArticle = INSIGHT_ARTICLES[nextDepth - 1];

  const handleCopyLink = () => {
    const shareUrl =
      typeof window !== 'undefined' ? window.location.href : `#/insights/${article.id}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <div className="space-y-5">
      <header className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectDepth(0)}
            className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-[#93A7C1] hover:text-[#EEF3F8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Insights</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            aria-label="Copy link to this working note"
            className="inline-flex cursor-pointer items-center gap-1 rounded border border-white/12 px-2 py-1 font-mono text-[10px] text-[#93A7C1] transition-colors hover:border-white/30 hover:text-[#EEF3F8]"
          >
            {copiedLink ? (
              <>
                <Check className="h-3 w-3 text-[#0DD3BC]" aria-hidden="true" />
                <span className="text-[#0DD3BC]">Copied</span>
              </>
            ) : (
              <>
                <Link2 className="h-3 w-3" aria-hidden="true" />
                <span>Copy link</span>
              </>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px]">
          <span className="text-[#7D92AD]">Working Note 0{depth}</span>
          <span aria-hidden="true" className="text-white/25">·</span>
          <span style={{ color: productColor }}>{article.category}</span>
          <span aria-hidden="true" className="text-white/25">·</span>
          <span className="text-[#93A7C1]">{article.readTime}</span>
          <span aria-hidden="true" className="text-white/25">·</span>
          <span className="text-[#7D92AD]">FIORA Research</span>
        </div>

        <h1 className="font-display text-2xl font-semibold text-[#EEF3F8]">
          {article.title}
        </h1>
        <p className="text-sm leading-relaxed text-[#CBD8E8]">{article.summary}</p>
      </header>

      {article.keyTakeaways.length > 0 && (
        <aside
          aria-label="Key takeaways"
          className="space-y-1.5 rounded-lg border border-white/10 bg-[#070D17] p-3"
          style={{ borderLeftWidth: '2px', borderLeftColor: productColor }}
        >
          <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase" style={{ color: productColor }}>
            Key Takeaways
          </p>
          <ul className="space-y-1.5 text-xs leading-snug text-[#CBD8E8]">
            {article.keyTakeaways.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full" style={{ backgroundColor: productColor }} aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </aside>
      )}

      <div className="space-y-4 border-t border-white/10 pt-4">
        {article.sections.map((sec) => (
          <section key={sec.heading} className="space-y-1">
            <h2 className="font-display text-sm font-semibold text-[#EEF3F8]">
              {sec.heading}
            </h2>
            <p className="text-xs leading-relaxed text-[#CBD8E8]">{sec.body}</p>
          </section>
        ))}
      </div>

      <footer className="space-y-3 border-t border-white/10 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate(deepLink.id, deepLink.depth)}
            className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs hover:opacity-80"
            style={{ color: productColor }}
          >
            <span>{deepLink.label}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('contact', 0)}
            className="cursor-pointer rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-[#EEF3F8] hover:border-white/35"
          >
            Talk to FIORA
          </button>
        </div>

        {nextArticle && (
          <button
            type="button"
            onClick={() => onSelectDepth(nextDepth)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-md border border-white/10 bg-[#070D17]/70 px-3 py-2 text-left transition-colors hover:border-white/25 hover:bg-[#0B1424]"
          >
            <div className="min-w-0">
              <p className="font-mono text-[9.5px] tracking-[0.12em] text-[#7D92AD] uppercase">
                Next note · 0{nextDepth}
              </p>
              <p className="truncate text-xs font-medium text-[#EEF3F8]">
                {nextArticle.title}
              </p>
            </div>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#93A7C1]" aria-hidden="true" />
          </button>
        )}
      </footer>
    </div>
  );
}
