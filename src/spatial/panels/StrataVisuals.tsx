/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { SPATIAL_COLORS } from '../config/theme.ts';

interface StrataVisualsProps {
  depthId: string;
}

export function StrataVisuals({ depthId }: StrataVisualsProps) {
  const [rateShockBps, setRateShockBps] = useState<number>(100);
  const [inflowDelayDays, setInflowDelayDays] = useState<number>(5);

  if (depthId === 'core-model') {
    const chain = ['Customer Cohort', 'Product Rules', 'Accounts', 'Ledger State', 'Treasury Risk'];
    return (
      <div className="space-y-3 border-t border-white/10 pt-4">
        <p className="font-mono text-[11px] tracking-[0.14em] text-[#93A7C1] uppercase">
          Illustrative Blueprint Ontology Path
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {chain.map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <span
                className="rounded border px-2.5 py-1 font-mono text-xs text-[#EEF3F8]"
                style={{
                  borderColor: i === 4 ? SPATIAL_COLORS.brandCyan : 'rgba(238,243,248,0.16)',
                  backgroundColor: 'rgba(7, 13, 23, 0.72)',
                }}
              >
                {step}
              </span>
              {i < chain.length - 1 && (
                <span className="font-mono text-xs text-[#0BA6D4]" aria-hidden="true">
                  →
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (depthId === 'balance-sheet') {
    const buckets = [
      { label: 'Overnight & Short Tenor', assetPct: 62, liabilityPct: 74 },
      { label: '1–3 Year Maturity', assetPct: 48, liabilityPct: 38 },
      { label: 'Longer Horizon & Capital', assetPct: 34, liabilityPct: 24 },
    ];
    return (
      <div className="space-y-3 border-t border-white/10 pt-4">
        <p className="font-mono text-[11px] tracking-[0.14em] text-[#93A7C1] uppercase">
          Illustrative Maturity Ladder (Assets vs Liabilities)
        </p>
        <div className="space-y-2.5">
          {buckets.map((b) => (
            <div key={b.label} className="space-y-1">
              <div className="flex justify-between text-xs text-[#CBD8E8]">
                <span>{b.label}</span>
                <span className="font-mono text-[11px] text-[#93A7C1]">Illustrative</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="h-2 overflow-hidden rounded-sm bg-white/8">
                  <div
                    className="h-full rounded-sm"
                    style={{ width: `${b.assetPct}%`, backgroundColor: SPATIAL_COLORS.brandCyan }}
                  />
                </div>
                <div className="h-2 overflow-hidden rounded-sm bg-white/8">
                  <div
                    className="h-full rounded-sm bg-[#93A7C1]"
                    style={{ width: `${b.liabilityPct}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (depthId === 'liquidity') {
    return (
      <div className="space-y-3 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[#93A7C1] uppercase">
            Illustrative Liquidity Corridor
          </p>
          <span className="font-mono text-xs text-[#E59A38]">124% baseline vs 108% stressed</span>
        </div>
        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-xs text-[#CBD8E8]">
              <span>Baseline Buffer</span>
              <span className="font-mono">124% (Illustrative)</span>
            </div>
            <div className="mt-1 h-2 rounded-sm bg-white/8">
              <div className="h-full w-[82%] rounded-sm bg-[#93A7C1]" />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs text-[#CBD8E8]">
              <span>Delayed Cohort Inflows</span>
              <span className="font-mono text-[#E59A38]">108% (Illustrative)</span>
            </div>
            <div className="mt-1 h-2 rounded-sm bg-white/8">
              <div
                className="h-full w-[68%] rounded-sm"
                style={{ backgroundColor: SPATIAL_COLORS.strata }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Risk & Scenario Lab interactive counterfactual explorer
  const lcrDelta = -Math.round((rateShockBps * 0.04 + inflowDelayDays * 1.3) * 10) / 10;
  const projectedLcr = Math.max(92, Math.round((124 + lcrDelta) * 10) / 10);
  const churnShift = Math.round((rateShockBps / 100) * 1.4 * 10) / 10;

  return (
    <div className="space-y-4 border-t border-white/10 pt-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] tracking-[0.14em] text-[#0BA6D4] uppercase">
          Scenario Lab · Illustrative Counterfactual
        </p>
        <span className="font-mono text-xs text-[#CBD8E8]">
          Projected LCR: {projectedLcr}%
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5 text-xs text-[#CBD8E8]">
          <span className="flex justify-between font-mono">
            <span>Rate shock</span>
            <span className="text-[#E59A38]">+{rateShockBps} bps</span>
          </span>
          <input
            type="range"
            min={0}
            max={300}
            step={25}
            value={rateShockBps}
            onChange={(e) => setRateShockBps(Number(e.target.value))}
            className="w-full accent-[#0BA6D4]"
          />
        </label>

        <label className="block space-y-1.5 text-xs text-[#CBD8E8]">
          <span className="flex justify-between font-mono">
            <span>Inflow delay</span>
            <span className="text-[#E59A38]">{inflowDelayDays} days</span>
          </span>
          <input
            type="range"
            min={0}
            max={14}
            step={1}
            value={inflowDelayDays}
            onChange={(e) => setInflowDelayDays(Number(e.target.value))}
            className="w-full accent-[#0BA6D4]"
          />
        </label>
      </div>

      <p className="font-mono text-xs text-[#93A7C1]">
        Illustrative impact vs 124% baseline: LCR {lcrDelta >= 0 ? `+${lcrDelta}` : lcrDelta}% ·
        Deposit sensitivity +{churnShift}%
      </p>
    </div>
  );
}
