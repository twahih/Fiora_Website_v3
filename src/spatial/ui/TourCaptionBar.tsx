/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  X,
} from 'lucide-react';
import type { TourStop } from '../config/tour.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';

interface TourCaptionBarProps {
  stop: TourStop;
  stopIndex: number;
  totalStops: number;
  playing: boolean;
  progress: number;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onExit: () => void;
  onBookWalkthrough: () => void;
}

/**
 * Restrained bottom-center narrated caption bar displayed only during the
 * guided executive tour. Avoids backdrop-blur over WebGL and keeps the 3D
 * sculptures unobstructed above.
 */
export function TourCaptionBar({
  stop,
  stopIndex,
  totalStops,
  playing,
  progress,
  onTogglePlay,
  onPrev,
  onNext,
  onExit,
  onBookWalkthrough,
}: TourCaptionBarProps) {
  const isFinal = stopIndex === totalStops - 1;

  return (
    <aside
      data-spatial-panel="true"
      aria-label="Guided overview tour"
      aria-live="polite"
      className="fixed right-3 bottom-16 left-3 z-30 mx-auto max-w-xl overflow-hidden rounded-xl border shadow-2xl"
      style={{
        backgroundColor: SPATIAL_COLORS.panelSurface,
        borderColor: `${stop.accent}44`,
        boxShadow: '0 20px 50px rgba(3, 8, 16, 0.78)',
      }}
    >
      {/* Thin linear progress indicator */}
      <div className="h-[2px] w-full bg-white/10">
        <div
          className="h-full transition-[width] duration-100 ease-linear"
          style={{
            width: `${Math.max(0, Math.min(100, progress * 100))}%`,
            backgroundColor: stop.accent,
          }}
        />
      </div>

      <div className="space-y-2.5 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="font-mono text-[10px] tracking-[0.14em] uppercase"
                style={{ color: stop.accent }}
              >
                {stop.eyebrow}
              </span>
              {stop.badge && (
                <span
                  className="rounded-sm border px-1.5 py-0.5 font-mono text-[9px] tracking-[0.04em] text-[#EEF3F8]"
                  style={{
                    borderColor: `${stop.accent}55`,
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  }}
                >
                  {stop.badge}
                </span>
              )}
            </div>

            <h2 className="font-display text-base leading-snug font-semibold text-[#EEF3F8]">
              {stop.title}
            </h2>
            <p className="text-xs leading-relaxed text-[#CBD8E8]">
              {stop.caption}
            </p>
          </div>

          <button
            type="button"
            onClick={onExit}
            aria-label="Exit guided tour"
            className="shrink-0 cursor-pointer rounded border border-white/12 p-1 text-[#93A7C1] transition-colors hover:border-white/30 hover:text-[#EEF3F8]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              disabled={stopIndex === 0}
              aria-label="Previous tour stop"
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-white/15 px-2 py-1 font-mono text-[10px] text-[#CBD8E8] transition-colors hover:border-white/35 hover:text-[#EEF3F8] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-3 w-3" aria-hidden="true" />
              <span>Prev</span>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={playing ? 'Pause tour' : 'Resume tour'}
              className="inline-flex cursor-pointer items-center gap-1 rounded border px-2.5 py-1 font-mono text-[10px] text-[#EEF3F8] transition-colors hover:bg-white/10"
              style={{ borderColor: `${stop.accent}66` }}
            >
              {playing ? (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Resume</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onNext}
              aria-label={isFinal ? 'Finish tour' : 'Next tour stop'}
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-white/15 px-2 py-1 font-mono text-[10px] text-[#CBD8E8] transition-colors hover:border-white/35 hover:text-[#EEF3F8]"
            >
              <span>{isFinal ? 'Finish' : 'Next'}</span>
              <ChevronRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>

          {isFinal ? (
            <button
              type="button"
              onClick={onBookWalkthrough}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-[#EEF3F8] px-3 py-1 font-mono text-[10px] font-semibold text-[#070D17] hover:opacity-90"
            >
              <span>Book walkthrough</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          ) : (
            <span className="font-mono text-[9px] tracking-[0.08em] text-[#93A7C1] uppercase">
              Drag anytime to pause &amp; explore
            </span>
          )}
        </div>
      </div>
    </aside>
  );
}
