/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { DestinationId } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';
import { searchSpatialCatalog } from './searchIndex.ts';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (id: DestinationId, depth: number) => void;
}

const QUICK_CHIPS = ['Scenario Lab', 'Liquidity', 'Zero footage', 'Zones', 'Essays'];

function getResultAccent(id: DestinationId, section: string): string {
  if (id === 'strata' || section.includes('Strata')) return SPATIAL_COLORS.brandCyan;
  if (id === 'iris' || section.includes('Iris')) return SPATIAL_COLORS.brandTeal;
  return SPATIAL_COLORS.neutralLight;
}

export function SearchModal({ isOpen, onClose, onSelect }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);

  const results = useMemo(() => searchSpatialCatalog(query, 8), [query]);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setSelectedIndex(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    itemRefs.current[selectedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => (results.length > 0 ? (i + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) =>
          results.length > 0 ? (i - 1 + results.length) % results.length : 0,
        );
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        const picked = results[selectedIndex];
        onSelect(picked.id, picked.depth);
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, results, selectedIndex, onClose, onSelect]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search FIORA destinations and insights"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-20 sm:pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border shadow-2xl"
        style={{
          backgroundColor: SPATIAL_COLORS.panelSurface,
          borderColor: SPATIAL_COLORS.panelBorder,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[#93A7C1]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Strata, Iris, Liquidity, Zones, Essays..."
            className="w-full bg-transparent text-sm text-[#EEF3F8] placeholder:text-[#93A7C1]/60 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="cursor-pointer font-mono text-[10px] text-[#7D92AD] hover:text-[#EEF3F8]"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="cursor-pointer rounded p-1 text-[#93A7C1] hover:text-[#EEF3F8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {!query && (
          <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 px-4 py-2">
            <span className="mr-1 font-mono text-[9.5px] tracking-[0.12em] text-[#7D92AD] uppercase">
              Jump to
            </span>
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setQuery(chip);
                  inputRef.current?.focus();
                }}
                className="cursor-pointer rounded border border-white/12 px-2 py-0.5 font-mono text-[10px] text-[#CBD8E8] transition-colors hover:border-white/30 hover:bg-white/8 hover:text-[#EEF3F8]"
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        <ul className="max-h-80 divide-y divide-white/8 overflow-y-auto">
          {results.length === 0 ? (
            <li className="px-4 py-8 text-center font-mono text-xs text-[#93A7C1]">
              No matching pages for &ldquo;{query}&rdquo;. Try &ldquo;strata&rdquo;,
              &ldquo;iris&rdquo;, &ldquo;liquidity&rdquo;, or &ldquo;observe&rdquo;.
            </li>
          ) : (
            results.map((item, idx) => {
              const active = idx === selectedIndex;
              const accent = getResultAccent(item.id, item.section);
              return (
                <li
                  key={item.key}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => {
                      onSelect(item.id, item.depth);
                      onClose();
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-2.5 text-left transition-colors ${
                      active ? 'bg-white/10' : 'hover:bg-white/5'
                    }`}
                    style={active ? { boxShadow: `inset 2px 0 0 ${accent}` } : undefined}
                  >
                    <div className="min-w-0">
                      <p
                        className="font-mono text-[9.5px] tracking-[0.14em] uppercase"
                        style={{ color: active ? accent : '#8BA0BC' }}
                      >
                        {item.section}
                      </p>
                      <p className="mt-0.5 truncate font-display text-sm font-semibold text-[#EEF3F8]">
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-[#CBD8E8]">{item.summary}</p>
                    </div>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 transition-transform"
                      style={{
                        color: active ? accent : '#7D92AD',
                        transform: active ? 'translateX(2px)' : undefined,
                      }}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-white/10 bg-[#070D17]/75 px-4 py-2 font-mono text-[9.5px] text-[#7D92AD]">
          <span>↑↓ Navigate · ↵ Open · Esc Close</span>
          <span>{results.length} {results.length === 1 ? 'result' : 'results'}</span>
        </div>
      </div>
    </div>
  );
}
