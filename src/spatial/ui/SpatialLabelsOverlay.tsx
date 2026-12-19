/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { DestinationId } from '../config/destinations.ts';
import { DEPTH, RING } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';
import { registerLabelDom } from '../scene/labelProjection.ts';
import { getDestinationAccentHex } from '../scene/ringLayout.ts';

interface SpatialLabelsOverlayProps {
  activeId: DestinationId;
  activeDepth: number;
  onSelect: (id: DestinationId, depth?: number) => void;
}

function getMetricBadge(id: DestinationId): string | undefined {
  if (id === 'strata') return '97%';
  if (id === 'iris') return '98%';
  return undefined;
}

/**
 * Single lightweight DOM overlay rendered alongside (not inside) <Canvas>.
 * Positions are mutated directly every frame via labelProjection.ts, keeping
 * typography razor-sharp, clicks responsive, and React 19 free of nested roots.
 */
export function SpatialLabelsOverlay({
  activeId,
  activeDepth,
  onSelect,
}: SpatialLabelsOverlayProps) {
  return (
    <div
      aria-label="3D universe destination labels"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none"
    >
      {/* Primary ring destination callouts */}
      {RING.map((item) => {
        const isActive = item.id === activeId;
        const isGiant = item.id === 'universe' || item.id === 'strata' || item.id === 'iris';
        const accent =
          item.id === 'universe'
            ? SPATIAL_COLORS.brandTeal
            : getDestinationAccentHex(item.id);
        const metricBadge = getMetricBadge(item.id);
        const stemHeight = isGiant ? 28 : 18;

        return (
          <button
            key={item.id}
            ref={(el) => registerLabelDom(`world:${item.id}`, el)}
            type="button"
            onClick={() => onSelect(item.id, 0)}
            className="group absolute top-0 left-0 flex cursor-pointer flex-col items-center whitespace-nowrap will-change-transform focus:outline-none"
            style={{
              opacity: 0,
              visibility: 'hidden',
              pointerEvents: 'none',
            }}
          >
            {/* Two-tier typographic instrument header (zero heavy box chrome) */}
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center gap-1.5">
                <span
                  className="font-mono text-[9px] tracking-[0.16em]"
                  style={{
                    color: isActive || isGiant ? accent : 'rgba(203, 216, 232, 0.7)',
                  }}
                >
                  {item.index}
                </span>
                <span
                  className={`font-display tracking-[0.06em] uppercase transition-colors ${
                    isGiant ? 'text-[13px] font-semibold' : 'text-[11px] font-medium'
                  }`}
                  style={{
                    color: isActive
                      ? '#EEF3F8'
                      : isGiant
                        ? '#E4EDF7'
                        : 'rgba(218, 229, 242, 0.85)',
                    textShadow: '0 2px 12px rgba(4, 9, 18, 0.95)',
                  }}
                >
                  {item.label}
                </span>
                {metricBadge && (
                  <span
                    className="rounded-sm border px-1 py-0.5 font-mono text-[9px] leading-none tracking-[0.04em]"
                    style={{
                      color: '#EEF3F8',
                      borderColor: `${accent}66`,
                      backgroundColor: 'rgba(7, 13, 23, 0.78)',
                    }}
                  >
                    {metricBadge}
                  </span>
                )}
              </div>

              <span
                className={`mt-0.5 font-mono tracking-[0.06em] transition-opacity ${
                  isGiant ? 'text-[10px]' : 'text-[9px]'
                }`}
                style={{
                  color: isActive ? 'rgba(238, 243, 248, 0.9)' : isGiant ? 'rgba(147, 167, 193, 0.8)' : 'rgba(190, 218, 240, 0.88)',
                  opacity: isGiant || isActive ? 1 : ('var(--desc-opacity, 0)' as unknown as number),
                  textShadow: '0 2px 10px rgba(4, 9, 18, 0.95)',
                }}
              >
                {item.descriptor}
              </span>
            </div>

            {/* Crisp hairline vertical leader line + anchor tick dot */}
            <div className="mt-1.5 flex flex-col items-center">
              <span
                className="block w-px transition-all duration-200 group-hover:h-8"
                style={{
                  height: `${stemHeight}px`,
                  background: `linear-gradient(to bottom, ${
                    isActive ? accent : 'rgba(203, 216, 232, 0.55)'
                  }, ${isActive || isGiant ? `${accent}22` : 'rgba(203, 216, 232, 0.08)'})`,
                }}
              />
              <span
                className="block rounded-full"
                style={{
                  width: isActive ? '5px' : '3.5px',
                  height: isActive ? '5px' : '3.5px',
                  backgroundColor: isActive || isGiant ? accent : 'rgba(203, 216, 232, 0.6)',
                  boxShadow: isActive ? `0 0 8px ${accent}` : 'none',
                }}
              />
            </div>
          </button>
        );
      })}

      {/* Orbiting depth moon contextual labels (shown on hover, selection, or active giant) */}
      {RING.map((item) => {
        const moons = (DEPTH[item.id] ?? []).slice(1);
        const accent = getDestinationAccentHex(item.id);
        const selectedColor =
          item.id === 'iris' ? SPATIAL_COLORS.irisCoreAmber : SPATIAL_COLORS.strataGraphWhite;

        return moons.map((lvl) => {
          const isSelected = activeId === item.id && activeDepth === lvl.depthIndex;
          return (
            <button
              key={`${item.id}:${lvl.id}`}
              ref={(el) => registerLabelDom(`moon:${item.id}:${lvl.depthIndex}`, el)}
              type="button"
              onClick={() => onSelect(item.id, lvl.depthIndex)}
              className="absolute top-0 left-0 flex cursor-pointer items-center gap-1.5 rounded border px-2 py-0.5 whitespace-nowrap font-mono text-[9.5px] tracking-[0.06em] transition-colors will-change-transform hover:border-white/45 focus:outline-none"
              style={{
                opacity: 0,
                visibility: 'hidden',
                pointerEvents: 'none',
                backgroundColor: isSelected ? 'rgba(9, 24, 42, 0.92)' : 'rgba(6, 13, 24, 0.78)',
                borderColor: isSelected
                  ? `${selectedColor}CC`
                  : accent === SPATIAL_COLORS.neutralLight
                    ? 'rgba(203,216,232,0.2)'
                    : `${accent}55`,
                color: isSelected
                  ? selectedColor
                  : '#EEF3F8',
                textShadow: '0 2px 10px rgba(4, 9, 18, 0.96)',
              }}
            >
              <span className="opacity-70" style={{ color: isSelected ? selectedColor : accent }}>
                0{lvl.depthIndex}
              </span>
              <span>{lvl.label}</span>
            </button>
          );
        });
      })}
    </div>
  );
}
