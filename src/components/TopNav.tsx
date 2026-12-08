import { Menu, RotateCcw, X } from 'lucide-react';
import { useState } from 'react';
import { ExhibitionZone, ZONES } from '../data/kazakhContent';

const NAV_ORDER: ExhibitionZone[] = [
  'hub',
  'linux',
  'windows',
  'macos',
  'android',
  'lab',
  'compare',
  'about',
];

interface TopNavProps {
  activeZone: ExhibitionZone;
  onSelectZone: (zone: ExhibitionZone) => void;
  onResetCamera: () => void;
}

export function TopNav({ activeZone, onSelectZone, onResetCamera }: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-30 border-b border-white/12 bg-[#020308]/94">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 lg:px-6">
        <button
          type="button"
          onClick={() => {
            onSelectZone('hub');
            setMobileOpen(false);
          }}
          className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 hover:text-sky-300 transition-colors cursor-pointer"
        >
          ОПЕРАЦИЯЛЫҚ ЖҮЙЕЛЕР ӘЛЕМІ
        </button>

        <nav
          aria-label="Негізгі навигация"
          className="hidden lg:flex items-center gap-5 text-xs xl:text-sm font-medium text-slate-300"
        >
          {NAV_ORDER.map((zoneId) => {
            const isActive = activeZone === zoneId;
            return (
              <button
                key={zoneId}
                type="button"
                onClick={() => onSelectZone(zoneId)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive ? 'text-white font-semibold' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {ZONES[zoneId].navLabel}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                    style={{ backgroundColor: ZONES[zoneId].accentHex }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetCamera}
            aria-label="Камераны бастапқы күйге қайтару"
            title="Камераны қайтару (R)"
            className="flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Қалпына келтіру</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Мәзірді жабу' : 'Мәзірді ашу'}
            aria-expanded={mobileOpen}
            className="flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-slate-100 hover:bg-white/10 cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Мобильді навигация"
          className="lg:hidden border-t border-white/10 bg-[#080c15] px-4 py-3 grid grid-cols-2 gap-2"
        >
          {NAV_ORDER.map((zoneId) => {
            const isActive = activeZone === zoneId;
            return (
              <button
                key={zoneId}
                type="button"
                onClick={() => {
                  onSelectZone(zoneId);
                  setMobileOpen(false);
                }}
                className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-sky-500/20 text-white border border-sky-400/40'
                    : 'bg-white/4 text-slate-300 border border-transparent hover:bg-white/8'
                }`}
              >
                {ZONES[zoneId].navLabel}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
