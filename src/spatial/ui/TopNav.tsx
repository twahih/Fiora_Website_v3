/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BookOpen, Menu, Search, X } from 'lucide-react';
import { useState } from 'react';
import { BRAND_ASSETS } from '../config/content.ts';
import type { DestinationId } from '../config/destinations.ts';
import { SPATIAL_COLORS } from '../config/theme.ts';

interface TopNavProps {
  activeId: DestinationId;
  onNavigate: (id: DestinationId) => void;
  onOpenSearch?: () => void;
  onToggleReading?: () => void;
  isReadingOpen?: boolean;
}

const PRIMARY_ITEMS: Array<{ id: DestinationId; label: string; href: string }> = [
  { id: 'universe', label: 'Home', href: '#/' },
  { id: 'approach', label: 'Approach', href: '#/approach' },
  { id: 'strata', label: 'Strata', href: '#/strata' },
  { id: 'iris', label: 'Iris', href: '#/iris' },
  { id: 'insights', label: 'Insights', href: '#/insights' },
  { id: 'about', label: 'About', href: '#/about' },
];

function getUnderlineColor(id: DestinationId): string {
  if (id === 'strata') return SPATIAL_COLORS.brandCyan;
  if (id === 'iris') return SPATIAL_COLORS.brandTeal;
  return SPATIAL_COLORS.text;
}

export function TopNav({
  activeId,
  onNavigate,
  onOpenSearch,
  onToggleReading,
  isReadingOpen = false,
}: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: DestinationId,
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className="fixed top-0 right-0 left-0 z-30 border-b border-white/10"
      style={{ backgroundColor: 'rgba(7, 13, 23, 0.94)' }}
    >
      <div className="mx-auto flex h-14 w-full max-w-[1440px] min-w-0 items-center justify-between gap-3 px-4 whitespace-nowrap sm:px-5 lg:px-6">
        <a
          href="#/"
          onClick={(e) => handleLinkClick(e, 'universe')}
          aria-current={activeId === 'universe' ? 'page' : undefined}
          aria-label="FIORA Home"
          className="inline-flex shrink-0 items-center gap-2 rounded py-1 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EEF3F8]"
        >
          <img
            src={BRAND_ASSETS.wordmarkWhite}
            alt="FIORA"
            referrerPolicy="no-referrer"
            className="h-5 w-auto object-contain"
          />
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:flex xl:gap-7">
          {PRIMARY_ITEMS.map((item) => {
            const isActive = activeId === item.id && !isReadingOpen;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EEF3F8] ${
                  isActive ? 'text-[#EEF3F8]' : 'text-[#93A7C1] hover:text-[#CBD8E8]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-1 left-0 h-0.5 rounded-full"
                    style={{ backgroundColor: getUnderlineColor(item.id) }}
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search site"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1.5 font-mono text-xs text-[#CBD8E8] transition-colors hover:border-white/30 hover:text-[#EEF3F8] focus-visible:outline-2 focus-visible:outline-[#EEF3F8]"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Search</span>
            </button>
          )}

          {onToggleReading && (
            <button
              type="button"
              onClick={onToggleReading}
              aria-pressed={isReadingOpen}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#EEF3F8] ${
                isReadingOpen
                  ? 'border-[#EEF3F8] bg-white/12 text-[#EEF3F8]'
                  : 'border-white/15 text-[#CBD8E8] hover:border-white/30 hover:text-[#EEF3F8]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Reading</span>
            </button>
          )}

          <a
            href="#/contact"
            onClick={(e) => handleLinkClick(e, 'contact')}
            aria-current={activeId === 'contact' ? 'page' : undefined}
            className={`shrink-0 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EEF3F8] ${
              activeId === 'contact'
                ? 'border-[#EEF3F8] bg-[#EEF3F8] text-[#070D17]'
                : 'border-white/15 bg-white/5 text-[#EEF3F8] hover:border-white/30 hover:bg-white/10'
            }`}
          >
            Contact
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border border-white/15 p-1.5 text-[#CBD8E8] hover:text-[#EEF3F8] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="flex flex-wrap gap-3 border-t border-white/10 px-5 py-3 lg:hidden"
          style={{ backgroundColor: 'rgba(7, 13, 23, 0.98)' }}
        >
          {PRIMARY_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  isActive ? 'bg-white/12 text-[#EEF3F8]' : 'text-[#93A7C1]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}
