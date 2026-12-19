/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight, PanelRightClose, PanelRightOpen, Play } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BRAND_ASSETS, FIORA_IDENTITY } from '../config/content.ts';
import type { DestinationId } from '../config/destinations.ts';
import { SPATIAL_COLORS, SPATIAL_TIMINGS } from '../config/theme.ts';
import { getDestinationAccentHex } from '../scene/ringLayout.ts';
import type { NavigationState } from '../state/navController.ts';

interface PanelStageProps {
  navState: NavigationState;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate: (id: DestinationId, depth?: number) => void;
  onStartTour?: () => void;
  tourActive?: boolean;
  hasInteracted: boolean;
  renderContent: (id: DestinationId, depth: number) => ReactNode;
}

export function PanelStage({
  navState,
  collapsed,
  onToggleCollapse,
  onNavigate,
  onStartTour,
  tourActive = false,
  hasInteracted,
  renderContent,
}: PanelStageProps) {
  const [displayed, setDisplayed] = useState<{ id: DestinationId; depth: number }>({
    id: navState.id,
    depth: navState.depth,
  });
  const [phase, setPhase] = useState<'visible' | 'fading-out'>('visible');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (displayed.id === navState.id && displayed.depth === navState.depth) {
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (reducedMotion) {
      setDisplayed({ id: navState.id, depth: navState.depth });
      setPhase('visible');
      return;
    }

    setPhase('fading-out');
    timerRef.current = window.setTimeout(() => {
      setDisplayed({ id: navState.id, depth: navState.depth });
      setPhase('visible');
      timerRef.current = null;
    }, SPATIAL_TIMINGS.crossfadeOutMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [navState.id, navState.depth, displayed.id, displayed.depth]);

  const isVisible = phase === 'visible';
  const accentHex = getDestinationAccentHex(displayed.id);

  // During guided tour playback, yield the full viewport to the 3D scene & caption bar
  if (tourActive) {
    return null;
  }

  // UNOBSTRUCTED HOME VIEW (`/`): Split top-left / top-right corners keeping center sky completely open
  if (displayed.id === 'universe') {
    return (
      <main
        id="main-content"
        className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-4 pt-[68px] pb-18 sm:px-6 lg:px-8"
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0px)' : 'translateY(8px)',
          transition: isVisible
            ? `opacity ${SPATIAL_TIMINGS.crossfadeInMs}ms ease-out, transform ${SPATIAL_TIMINGS.crossfadeInMs}ms ease-out`
            : `opacity ${SPATIAL_TIMINGS.crossfadeOutMs}ms ease-in, transform ${SPATIAL_TIMINGS.crossfadeOutMs}ms ease-in`,
        }}
      >
        {/* Split corner header: identity top-left, metrics + actions top-right, center corridor open */}
        <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-start">
          {/* Top-left editorial identity */}
          <section
            aria-label="FIORA overview"
            className="pointer-events-auto flex max-w-xs flex-col items-start space-y-1.5 text-left md:max-w-sm"
          >
            <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#93A7C1] uppercase">
              FIORA · Institutional &amp; Operational Analytics
            </p>

            <h1
              className="font-display text-2xl leading-[1.06] font-semibold tracking-tight text-[#EEF3F8] sm:text-3xl lg:text-[2.15rem]"
              style={{ textShadow: '0 4px 22px rgba(4, 9, 18, 0.94)' }}
            >
              {FIORA_IDENTITY.primaryTagline}
            </h1>

            <p
              className="text-[12px] leading-snug text-[#CBD8E8] sm:text-[12.5px]"
              style={{ textShadow: '0 2px 14px rgba(4, 9, 18, 0.96)' }}
            >
              Banks via <span className="font-medium text-[#EEF3F8]">Strata</span> · Physical ops
              via <span className="font-medium text-[#EEF3F8]">Iris</span> — zero footage stored.
            </p>
          </section>

          {/* Top-right proof strip & enterprise actions */}
          <section
            aria-label="Key metrics and navigation"
            className="pointer-events-auto flex flex-col items-start space-y-2 sm:items-end sm:text-right"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-base font-semibold text-[#0BA6D4] tabular-nums">
                  97%
                </span>
                <span className="font-mono text-[9px] tracking-[0.1em] text-[#93A7C1] uppercase">
                  Strata accuracy
                </span>
              </div>
              <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-base font-semibold text-[#0DD3BC] tabular-nums">
                  98%
                </span>
                <span className="font-mono text-[9px] tracking-[0.1em] text-[#93A7C1] uppercase">
                  Iris catch rate
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <button
                type="button"
                onClick={() => onNavigate('strata', 0)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold text-[#EEF3F8] transition-colors hover:bg-[#0BA6D4]/15"
                style={{
                  backgroundColor: 'rgba(7, 13, 23, 0.86)',
                  borderColor: 'rgba(11, 166, 212, 0.55)',
                }}
              >
                <img
                  src={BRAND_ASSETS.strataMark}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-3.5 w-3.5 object-contain"
                />
                <span>Explore Strata</span>
                <ArrowRight className="h-3 w-3 text-[#0BA6D4]" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('iris', 0)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold text-[#EEF3F8] transition-colors hover:bg-[#0DD3BC]/15"
                style={{
                  backgroundColor: 'rgba(7, 13, 23, 0.86)',
                  borderColor: 'rgba(13, 211, 188, 0.55)',
                }}
              >
                <img
                  src={BRAND_ASSETS.irisTile}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-3.5 w-3.5 rounded-sm object-contain"
                />
                <span>Explore Iris</span>
                <ArrowRight className="h-3 w-3 text-[#0DD3BC]" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:justify-end">
              {onStartTour && (
                <button
                  type="button"
                  onClick={onStartTour}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/20 px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-[#EEF3F8] uppercase transition-colors hover:border-white/40 hover:bg-white/10"
                  style={{ backgroundColor: 'rgba(7, 13, 23, 0.82)' }}
                >
                  <Play className="h-3 w-3 text-[#0DD3BC]" aria-hidden="true" />
                  <span>Overview</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onNavigate('contact', 0)}
                className="cursor-pointer font-mono text-[11px] text-[#CBD8E8] transition-colors hover:text-[#EEF3F8]"
                style={{ textShadow: '0 2px 10px rgba(4, 9, 18, 0.95)' }}
              >
                Book walkthrough →
              </button>
            </div>
          </section>
        </div>

        {/* Subtle dismissible orientation cue in bottom-left */}
        <p
          aria-hidden={hasInteracted}
          className="font-mono text-[10px] tracking-[0.12em] text-[#93A7C1] uppercase transition-opacity duration-500"
          style={{
            opacity: hasInteracted ? 0 : 0.78,
            textShadow: '0 2px 10px rgba(4, 9, 18, 0.95)',
          }}
        >
          Drag to orbit · Scroll to zoom · Click any world
        </p>
      </main>
    );
  }

  // INNER DESTINATIONS: Disciplined right-hand brief with instant collapse/expand
  if (collapsed) {
    return (
      <main
        id="main-content"
        className="pointer-events-none fixed inset-0 z-20 flex items-start justify-end px-4 pt-18"
      >
        <button
          type="button"
          onClick={onToggleCollapse}
          className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-[11px] text-[#EEF3F8] shadow-xl transition-colors hover:bg-white/10"
          style={{
            backgroundColor: SPATIAL_COLORS.panelSurface,
            borderColor: `${accentHex}66`,
          }}
        >
          <PanelRightOpen className="h-3.5 w-3.5" style={{ color: accentHex }} aria-hidden="true" />
          <span>Open brief</span>
        </button>
      </main>
    );
  }

  return (
    <main
      id="main-content"
      className="pointer-events-none fixed inset-0 z-20 flex items-center justify-end pr-2.5 pl-2.5 pt-16 pb-16 sm:pr-4 md:pr-5"
    >
      <article
        data-spatial-panel="true"
        aria-live="polite"
        className="pointer-events-auto ml-auto flex max-h-[calc(100vh-8.5rem)] w-full max-w-[330px] flex-col overflow-hidden rounded-xl border shadow-2xl sm:max-w-[356px] lg:max-w-[382px]"
        style={{
          backgroundColor: SPATIAL_COLORS.panelSurface,
          borderColor: SPATIAL_COLORS.panelBorder,
          boxShadow: `inset 0 2px 0 ${accentHex}, 0 24px 60px rgba(3, 8, 16, 0.72), 0 0 28px ${accentHex}14`,
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0px)' : 'translateY(6px)',
          transition: isVisible
            ? `opacity ${SPATIAL_TIMINGS.crossfadeInMs}ms ease-out, transform ${SPATIAL_TIMINGS.crossfadeInMs}ms ease-out`
            : `opacity ${SPATIAL_TIMINGS.crossfadeOutMs}ms ease-in, transform ${SPATIAL_TIMINGS.crossfadeOutMs}ms ease-in`,
        }}
      >
        <div
          className="flex shrink-0 items-center justify-end border-b border-white/10 px-4 py-2.5 md:px-5"
          style={{
            backgroundColor: SPATIAL_COLORS.panelSurface,
            boxShadow: `inset 0 2px 0 ${accentHex}`,
          }}
        >
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Hide panel to inspect 3D view"
            className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] tracking-[0.08em] text-[#93A7C1] uppercase transition-colors hover:text-[#EEF3F8]"
          >
            <span>Hide brief</span>
            <PanelRightClose className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div
          data-spatial-scroll="true"
          className="min-h-0 flex-1 overflow-y-auto p-4 pt-3.5 md:p-5 md:pt-4"
        >
          {renderContent(displayed.id, displayed.depth)}
        </div>
      </article>
    </main>
  );
}
