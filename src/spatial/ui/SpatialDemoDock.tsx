/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChevronDown, ChevronUp, Layers, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { DestinationId } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';
import {
  computeIrisMetrics,
  computeStrataMetrics,
  STRATA_BASELINE,
  type IrisDemoState,
  type IrisDensityMode,
  type IrisLayerMode,
  type StrataDemoState,
} from '../state/demoState.ts';

interface SpatialDemoDockProps {
  activeId: DestinationId;
  strataDemo: StrataDemoState;
  irisDemo: IrisDemoState;
  onChangeStrata: (next: StrataDemoState) => void;
  onChangeIris: (next: IrisDemoState) => void;
}

const STRATA_SCENARIOS = [
  { id: 'base', label: 'Baseline', val: 0 },
  { id: 'rate', label: '+200 bps', val: 0.36 },
  { id: 'outflow', label: 'Outflow', val: 0.66 },
  { id: 'severe', label: 'Severe', val: 0.96 },
] as const;

/**
 * Collapsible executive interactive control card anchored bottom-left when
 * exploring Strata or Iris. Shows Baseline -> Scenario deltas and causal
 * narratives — strictly labeled as illustrative, non-live models.
 */
export function SpatialDemoDock({
  activeId,
  strataDemo,
  irisDemo,
  onChangeStrata,
  onChangeIris,
}: SpatialDemoDockProps) {
  const [collapsed, setCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );

  useEffect(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    setCollapsed(isMobile);
  }, [activeId]);

  if (activeId !== 'strata' && activeId !== 'iris') {
    return null;
  }

  if (activeId === 'strata') {
    const metrics = computeStrataMetrics(strataDemo.shock);
    const stressColor =
      metrics.stressLevel === 'stressed'
        ? '#F6B042'
        : metrics.stressLevel === 'elevated'
          ? '#4CD6F0'
          : SPATIAL_COLORS.brandCyan;

    if (collapsed) {
      return (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="fixed bottom-16 left-3 z-20 inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 font-mono text-[10px] tracking-[0.08em] text-[#EEF3F8] uppercase shadow-xl transition-colors hover:bg-white/10 sm:left-4"
          style={{
            backgroundColor: SPATIAL_COLORS.panelSurface,
            borderColor: `${stressColor}66`,
          }}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" style={{ color: stressColor }} aria-hidden="true" />
          <span>Scenario Lab · {metrics.label}</span>
          <ChevronUp className="h-3 w-3 text-[#93A7C1]" aria-hidden="true" />
        </button>
      );
    }

    // Scale LCR bar cleanly from 60% -> 150% so the 100% regulatory floor sits at 44.4%
    const lcrMin = 60;
    const lcrMax = 150;
    const lcrPctWidth = Math.max(0, Math.min(100, ((metrics.lcrPct - lcrMin) / (lcrMax - lcrMin)) * 100));
    const lcrFloorLeft = ((100 - lcrMin) / (lcrMax - lcrMin)) * 100;
    const lcrBaseLeft = ((STRATA_BASELINE.lcrPct - lcrMin) / (lcrMax - lcrMin)) * 100;
    const nimPctWidth = Math.max(0, Math.min(100, (metrics.nimPct / 2.6) * 100));
    const cet1PctWidth = Math.max(0, Math.min(100, (metrics.cet1BufferPp / 3.4) * 100));

    return (
      <aside
        data-spatial-panel="true"
        aria-label="Strata illustrative stress scenario"
        className="fixed bottom-16 left-3 z-20 block w-[min(328px,calc(100vw-1.5rem))] rounded-xl border p-3.5 shadow-2xl sm:left-4"
        style={{
          backgroundColor: SPATIAL_COLORS.panelSurface,
          borderColor: `${stressColor}44`,
          boxShadow: `inset 0 2px 0 ${stressColor}, 0 18px 44px rgba(3, 8, 16, 0.78)`,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[9px] tracking-[0.14em] text-[#93A7C1] uppercase">
            Illustrative · Non-live model
          </p>
          <div className="flex items-center gap-2">
            {(strataDemo.shock > 0 || strataDemo.exploded) && (
              <button
                type="button"
                onClick={() => onChangeStrata({ shock: 0, exploded: false })}
                title="Reset scenario"
                className="inline-flex cursor-pointer items-center gap-1 font-mono text-[9px] text-[#93A7C1] hover:text-[#EEF3F8]"
              >
                <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse scenario panel"
              className="inline-flex cursor-pointer items-center text-[#93A7C1] hover:text-[#EEF3F8]"
            >
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Story-driven scenario preset chips */}
        <div className="mt-2.5 grid grid-cols-4 gap-1">
          {STRATA_SCENARIOS.map((preset) => {
            const active = Math.abs(strataDemo.shock - preset.val) < 0.1;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChangeStrata({ ...strataDemo, shock: preset.val })}
                className={`cursor-pointer rounded border px-1 py-1 font-mono text-[9.5px] transition-colors ${
                  active
                    ? 'border-[#0BA6D4]/80 bg-[#0BA6D4]/18 text-[#EEF3F8]'
                    : 'border-white/10 text-[#93A7C1] hover:border-white/25 hover:text-[#EEF3F8]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Fine shock slider */}
        <div className="mt-2.5 flex items-center gap-2.5">
          <input
            id="strata-shock-range"
            aria-label="Hypothetical liquidity shock intensity"
            type="range"
            min={0}
            max={100}
            step={1}
            value={Math.round(strataDemo.shock * 100)}
            onChange={(e) =>
              onChangeStrata({
                ...strataDemo,
                shock: Number(e.target.value) / 100,
              })
            }
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/12 accent-[#0BA6D4]"
          />
          <span
            className="w-10 text-right font-mono text-[10px] font-semibold tabular-nums"
            style={{ color: stressColor }}
          >
            {Math.round(strataDemo.shock * 100)}%
          </span>
        </div>

        {/* Baseline -> Scenario comparison bars */}
        <div className="mt-3 space-y-2 border-t border-white/10 pt-2.5">
          <div>
            <div className="flex items-baseline justify-between text-[10px]">
              <span className="font-mono text-[#93A7C1]">LCR ratio</span>
              <span className="font-mono tabular-nums">
                <strong className="text-[#EEF3F8]">{metrics.lcrPct}%</strong>
                {metrics.lcrDeltaPp !== 0 && (
                  <span
                    className="ml-1.5 text-[9.5px]"
                    style={{ color: metrics.lcrPct < 100 ? '#F6B042' : '#4CD6F0' }}
                  >
                    {metrics.lcrDeltaPp} pp
                  </span>
                )}
              </span>
            </div>
            <div className="relative mt-1 h-1.5 w-full rounded-full bg-white/10">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{ width: `${lcrPctWidth}%`, backgroundColor: metrics.lcrPct < 100 ? '#F6B042' : SPATIAL_COLORS.brandCyan }}
              />
              {/* 100% regulatory minimum tick */}
              <span
                title="100% LCR floor"
                className="absolute -top-0.5 h-2.5 w-px bg-white/70"
                style={{ left: `${lcrFloorLeft}%` }}
              />
              {/* Baseline reference tick */}
              <span
                title="Baseline 138%"
                className="absolute top-0 h-1.5 w-px bg-white/35"
                style={{ left: `${lcrBaseLeft}%` }}
              />
            </div>
            <div className="mt-0.5 flex justify-between font-mono text-[8.5px] text-[#7D92AD]">
              <span>60%</span>
              <span style={{ marginLeft: '-10%' }}>100% floor</span>
              <span>base {STRATA_BASELINE.lcrPct}%</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-0.5">
            <div>
              <div className="flex items-baseline justify-between font-mono text-[10px]">
                <span className="text-[#93A7C1]">NIM</span>
                <span className="tabular-nums text-[#EEF3F8]">
                  +{metrics.nimPct.toFixed(2)}%
                  {metrics.nimDeltaPct !== 0 && (
                    <span className="ml-1 text-[9px] text-[#4CD6F0]">
                      {metrics.nimDeltaPct.toFixed(2)}
                    </span>
                  )}
                </span>
              </div>
              <div className="mt-1 h-1 w-full rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#0BA6D4]/85 transition-all duration-150"
                  style={{ width: `${nimPctWidth}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between font-mono text-[10px]">
                <span className="text-[#93A7C1]">CET1</span>
                <span
                  className="tabular-nums"
                  style={{ color: metrics.cet1BufferPp < 1.8 ? '#F6B042' : '#EEF3F8' }}
                >
                  +{metrics.cet1BufferPp.toFixed(1)} pp
                  {metrics.cet1DeltaPp !== 0 && (
                    <span className="ml-1 text-[9px] opacity-80">
                      {metrics.cet1DeltaPp.toFixed(1)}
                    </span>
                  )}
                </span>
              </div>
              <div className="mt-1 h-1 w-full rounded-full bg-white/10">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{
                    width: `${cet1PctWidth}%`,
                    backgroundColor: metrics.cet1BufferPp < 1.8 ? '#F6B042' : '#0DD3BC',
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic causal explanation */}
        <p className="mt-2.5 border-t border-white/10 pt-2 text-[11px] leading-snug text-[#CBD8E8]">
          {metrics.causalNote}
        </p>

        <button
          type="button"
          onClick={() =>
            onChangeStrata({ ...strataDemo, exploded: !strataDemo.exploded })
          }
          aria-pressed={strataDemo.exploded}
          className={`mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.06em] uppercase transition-colors ${
            strataDemo.exploded
              ? 'border-[#0BA6D4]/75 bg-[#0BA6D4]/18 text-[#EEF3F8]'
              : 'border-white/15 text-[#CBD8E8] hover:border-white/30 hover:text-[#EEF3F8]'
          }`}
        >
          <Layers className="h-3 w-3" aria-hidden="true" />
          <span>{strataDemo.exploded ? 'Collapse layers' : 'Explode system layers'}</span>
        </button>
      </aside>
    );
  }

  // Iris operational visualization dock
  const metrics = computeIrisMetrics(irisDemo.density);
  const irisAccent = metrics.alertActive ? '#F6B042' : SPATIAL_COLORS.brandTeal;

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="fixed bottom-16 left-3 z-20 inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 font-mono text-[10px] tracking-[0.08em] text-[#EEF3F8] uppercase shadow-xl transition-colors hover:bg-white/10 sm:left-4"
        style={{
          backgroundColor: SPATIAL_COLORS.panelSurface,
          borderColor: `${irisAccent}66`,
        }}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" style={{ color: irisAccent }} aria-hidden="true" />
        <span>Flow Model · {irisDemo.density}</span>
        <ChevronUp className="h-3 w-3 text-[#93A7C1]" aria-hidden="true" />
      </button>
    );
  }

  return (
    <aside
      data-spatial-panel="true"
      aria-label="Iris illustrative operational flow"
      className="fixed bottom-16 left-3 z-20 block w-[min(328px,calc(100vw-1.5rem))] rounded-xl border p-3.5 shadow-2xl sm:left-4"
      style={{
        backgroundColor: SPATIAL_COLORS.panelSurface,
        borderColor: `${irisAccent}44`,
        boxShadow: `inset 0 2px 0 ${irisAccent}, 0 18px 44px rgba(3, 8, 16, 0.78)`,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[9px] tracking-[0.14em] text-[#93A7C1] uppercase">
          Illustrative · Zero footage stored
        </p>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="Collapse operational model panel"
          className="inline-flex cursor-pointer items-center text-[#93A7C1] hover:text-[#EEF3F8]"
        >
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-2.5 flex items-center gap-1">
        {(['quiet', 'normal', 'peak'] as IrisDensityMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onChangeIris({ ...irisDemo, density: mode })}
            className={`flex-1 cursor-pointer rounded border px-2 py-1 font-mono text-[10px] capitalize transition-colors ${
              irisDemo.density === mode
                ? 'border-[#0DD3BC]/80 bg-[#0DD3BC]/18 text-[#EEF3F8]'
                : 'border-white/10 text-[#93A7C1] hover:border-white/25 hover:text-[#EEF3F8]'
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/10 pt-2">
        <span className="font-mono text-[10px] text-[#93A7C1]">View layer</span>
        <div className="flex items-center gap-1">
          {(['all', 'zones', 'flow'] as IrisLayerMode[]).map((layer) => (
            <button
              key={layer}
              type="button"
              onClick={() => onChangeIris({ ...irisDemo, layer })}
              className={`cursor-pointer rounded px-2 py-0.5 font-mono text-[10px] capitalize transition-colors ${
                irisDemo.layer === layer
                  ? 'bg-white/15 text-[#EEF3F8]'
                  : 'text-[#93A7C1] hover:text-[#EEF3F8]'
              }`}
            >
              {layer}
            </button>
          ))}
        </div>
      </div>

      {/* Zone occupancy load bars */}
      <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2.5">
        {metrics.zones.map((z) => (
          <div key={z.name} className="flex items-center gap-2">
            <span className="w-12 font-mono text-[9.5px] text-[#93A7C1]">{z.name}</span>
            <div className="h-1.5 flex-1 rounded-full bg-white/10">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${z.pct}%`,
                  backgroundColor: z.alert ? '#F6B042' : SPATIAL_COLORS.brandTeal,
                }}
              />
            </div>
            <span
              className="w-8 text-right font-mono text-[9.5px] tabular-nums"
              style={{ color: z.alert ? '#F6B042' : '#EEF3F8' }}
            >
              {z.pct}%
            </span>
          </div>
        ))}
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-white/10 pt-2">
        <div>
          <p className="font-mono text-xs font-semibold text-[#EEF3F8] tabular-nums">
            {metrics.occupancy}
          </p>
          <p className="font-mono text-[9px] text-[#93A7C1]">Occupancy</p>
        </div>
        <div>
          <p className="font-mono text-xs font-semibold text-[#EEF3F8] tabular-nums">
            {metrics.avgDwell}
          </p>
          <p className="font-mono text-[9px] text-[#93A7C1]">Avg dwell</p>
        </div>
        <div>
          <p
            className="font-mono text-[10px] leading-tight font-semibold"
            style={{ color: metrics.alertActive ? '#F6B042' : SPATIAL_COLORS.brandTeal }}
          >
            {metrics.peakZone}
          </p>
          <p className="font-mono text-[9px] text-[#93A7C1]">Status</p>
        </div>
      </div>

      <p className="mt-2 border-t border-white/10 pt-2 text-[11px] leading-snug text-[#CBD8E8]">
        {metrics.statusNote}
      </p>
    </aside>
  );
}
