/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Clock, RotateCcw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PRODUCTS } from '../config/content.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';

interface VideoWalkthroughModalProps {
  productId: 'strata' | 'iris' | null;
  onClose: () => void;
}

function formatSeconds(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function VideoWalkthroughModal({
  productId,
  onClose,
}: VideoWalkthroughModalProps) {
  const product = productId ? PRODUCTS.find((p) => p.id === productId) ?? null : null;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [mutedFallback, setMutedFallback] = useState(false);
  const [useFallbackSrc, setUseFallbackSrc] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!product) return;
    setActiveChapterIdx(0);
    setMutedFallback(false);
    setUseFallbackSrc(false);
    setLoadFailed(false);

    const video = videoRef.current;
    if (video) {
      video.play().catch(() => {
        video.muted = true;
        setMutedFallback(true);
        video.play().catch(() => {});
      });
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const src = useFallbackSrc && product.videoFallbackSrc
    ? product.videoFallbackSrc
    : product.videoSrc;

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    const t = v.currentTime;
    const idx = product.chapters.findIndex((c, i) => {
      const next = product.chapters[i + 1];
      return next ? t >= c.time && t < next.time : t >= c.time;
    });
    if (idx !== -1) setActiveChapterIdx(idx);
  };

  const jumpTo = (sec: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = sec;
    v.play().catch(() => {});
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${product.fullName} walkthrough video`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border p-5 shadow-2xl md:p-6"
        style={{
          backgroundColor: SPATIAL_COLORS.panelSurface,
          borderColor: SPATIAL_COLORS.panelBorder,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="mb-4 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            {product.logoSrc && (
              <img
                src={product.logoSrc}
                alt={product.fullName}
                referrerPolicy="no-referrer"
                className="mt-0.5 h-8 w-8 shrink-0 rounded object-contain"
              />
            )}
            <div>
              <p
                className="font-mono text-xs tracking-[0.14em] uppercase"
                style={{ color: product.accentHex }}
              >
                {product.fullName} · Walkthrough
              </p>
              <h2 className="mt-0.5 font-display text-xl font-semibold text-[#EEF3F8]">
                {product.headline}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video walkthrough"
            className="cursor-pointer rounded border border-white/15 p-1.5 text-[#CBD8E8] hover:border-white/35"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-2">
            <div className="relative overflow-hidden rounded-lg border border-white/15 bg-[#070D17]">
              <video
                ref={videoRef}
                controls
                playsInline
                poster={product.posterSrc}
                src={src}
                onTimeUpdate={handleTimeUpdate}
                onError={() => {
                  if (!useFallbackSrc && product.videoFallbackSrc) {
                    setUseFallbackSrc(true);
                  } else {
                    setLoadFailed(true);
                  }
                }}
                className="aspect-video w-full object-cover"
              />
            </div>
            {mutedFallback && (
              <p className="font-mono text-[11px] text-[#93A7C1]">
                Started muted due to browser playback policy — use video controls to unmute.
              </p>
            )}
            {loadFailed && (
              <button
                type="button"
                onClick={() => {
                  setLoadFailed(false);
                  videoRef.current?.load();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs hover:opacity-85"
                style={{ color: product.accentHex }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry video</span>
              </button>
            )}
          </div>

          <div className="space-y-2">
            <p className="flex items-center gap-1.5 font-mono text-xs text-[#93A7C1]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chapters</span>
            </p>
            <ul className="max-h-72 space-y-1 overflow-y-auto pr-1">
              {product.chapters.map((ch, idx) => {
                const active = idx === activeChapterIdx;
                return (
                  <li key={`${ch.time}-${ch.title}`}>
                    <button
                      type="button"
                      onClick={() => jumpTo(ch.time)}
                      className={`w-full cursor-pointer rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                        active ? 'bg-white/12 text-[#EEF3F8]' : 'text-[#93A7C1] hover:bg-white/5 hover:text-[#CBD8E8]'
                      }`}
                    >
                      <span className="mr-2 font-mono text-[11px]" style={{ color: product.accentHex }}>
                        {formatSeconds(ch.time)}
                      </span>
                      <span className="font-medium">{ch.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
