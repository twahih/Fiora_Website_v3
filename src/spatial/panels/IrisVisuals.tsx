/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { SPATIAL_COLORS } from '../config/theme.ts';

interface IrisVisualsProps {
  depthId: string;
}

const ZONES = [
  { id: 'doorway', name: 'Doorway Line', metric: '42 crossings / 15m (Illustrative)', load: 55 },
  { id: 'lobby', name: 'Waiting Zone A', metric: '11 occupants · 3.1m dwell (Illustrative)', load: 74 },
  { id: 'desks', name: 'Service Counters', metric: '4 active · 2.2m turnaround (Illustrative)', load: 48 },
];

export function IrisVisuals({ depthId }: IrisVisualsProps) {
  const [selectedZone, setSelectedZone] = useState(ZONES[0].id);
  const [alertLimit, setAlertLimit] = useState(12);

  if (depthId === 'live-view') {
    const stages = ['Camera Feed (RTSP/IP)', 'Detect & Track', 'Structured Counts', 'Frame Discarded'];
    return (
      <div className="space-y-3 border-t border-white/10 pt-4">
        <p className="font-mono text-[11px] tracking-[0.14em] text-[#93A7C1] uppercase">
          Zero-Footage Privacy Pipeline (Illustrative)
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {stages.map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <span
                className="rounded border px-2.5 py-1 font-mono text-xs text-[#EEF3F8]"
                style={{
                  borderColor: i === 3 ? SPATIAL_COLORS.iris : 'rgba(238,243,248,0.16)',
                  backgroundColor: 'rgba(7, 13, 23, 0.72)',
                }}
              >
                {step}
              </span>
              {i < stages.length - 1 && (
                <span className="font-mono text-xs text-[#0DD3BC]" aria-hidden="true">
                  →
                </span>
              )}
            </div>
          ))}
        </div>
        <p className="font-mono text-xs text-[#0DD3BC]">
          0 raw frames retained on disk · structured telemetry only
        </p>
      </div>
    );
  }

  if (depthId === 'people-zones') {
    const active = ZONES.find((z) => z.id === selectedZone) ?? ZONES[0];
    return (
      <div className="space-y-3 border-t border-white/10 pt-4">
        <p className="font-mono text-[11px] tracking-[0.14em] text-[#93A7C1] uppercase">
          Interactive Spatial Zones · Illustrative
        </p>
        <div className="flex flex-wrap gap-2">
          {ZONES.map((zone) => {
            const on = zone.id === selectedZone;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedZone(zone.id)}
                className={`cursor-pointer rounded border px-3 py-1.5 font-mono text-xs transition-colors ${
                  on
                    ? 'border-[#0DD3BC] bg-[#0DD3BC]/15 text-[#EEF3F8]'
                    : 'border-white/12 text-[#93A7C1] hover:text-[#CBD8E8]'
                }`}
              >
                {zone.name}
              </button>
            );
          })}
        </div>
        <p className="font-mono text-xs text-[#0DD3BC]">{active.metric}</p>
      </div>
    );
  }

  if (depthId === 'dwell-flow') {
    const slots = [
      { label: '09:00 Baseline', minutes: 2.4, pct: 42 },
      { label: '13:15 Surge', minutes: 5.1, pct: 86 },
      { label: '14:00 Rebalanced', minutes: 2.9, pct: 50 },
    ];
    return (
      <div className="space-y-3 border-t border-white/10 pt-4">
        <p className="font-mono text-[11px] tracking-[0.14em] text-[#93A7C1] uppercase">
          Illustrative Dwell & Flow Windows
        </p>
        <div className="space-y-2">
          {slots.map((slot) => (
            <div key={slot.label} className="space-y-1">
              <div className="flex justify-between text-xs text-[#CBD8E8]">
                <span>{slot.label}</span>
                <span className="font-mono text-[#0DD3BC]">{slot.minutes} min (Illustrative)</span>
              </div>
              <div className="h-2 rounded-sm bg-white/8">
                <div
                  className="h-full rounded-sm"
                  style={{ width: `${slot.pct}%`, backgroundColor: SPATIAL_COLORS.iris }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Heatmaps & Alerts threshold simulator
  const currentSimulatedOccupancy = 14;
  const breached = currentSimulatedOccupancy > alertLimit;

  return (
    <div className="space-y-4 border-t border-white/10 pt-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] tracking-[0.14em] text-[#0DD3BC] uppercase">
          Zone Threshold Simulator · Illustrative
        </p>
        <span
          className="font-mono text-xs"
          style={{ color: breached ? SPATIAL_COLORS.strata : SPATIAL_COLORS.iris }}
        >
          {breached ? 'Threshold Alert Triggered' : 'Within Comfort Limit'}
        </span>
      </div>

      <label className="block space-y-1.5 text-xs text-[#CBD8E8]">
        <span className="flex justify-between font-mono">
          <span>Lane alert limit (simulated occupancy: 14)</span>
          <span className="text-[#0DD3BC]">{alertLimit} people</span>
        </span>
        <input
          type="range"
          min={6}
          max={20}
          step={1}
          value={alertLimit}
          onChange={(e) => setAlertLimit(Number(e.target.value))}
          className="w-full accent-[#0DD3BC]"
        />
      </label>
    </div>
  );
}
