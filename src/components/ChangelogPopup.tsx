import { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';

const STORAGE_KEY = 'playzet_changelog_seen_v2';

const CHANGES = [
  'Playzet rebrand: a new multi-sport home for Football, Cricket, and Formula 1.',
  'Football added: Premier League, La Liga, Serie A, Bundesliga, and MLS with league tables, fixtures, and streams.',
  'Cricket added: International Tests/ODIs/T20s and IPL sections with fixtures and tables.',
  'Live auto-updates: football standings/fixtures and cricket fixtures now refresh automatically (international-only cricket fixtures + IPL when in season).',
  'Mobile and UI improvements across the site, with F1 kept in its own dedicated section.',
];

export default function ChangelogPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const seen = localStorage.getItem(STORAGE_KEY);
      if (!seen) {
        const t = setTimeout(() => setOpen(true), 700);
        return () => clearTimeout(t);
      }
    } catch {
      // ignore
    }
  }, []);

  const close = () => {
    setOpen(false);
    try { localStorage.setItem(STORAGE_KEY, '1'); } catch { /* ignore */ }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Close changelog"
        className="absolute inset-0 bg-ink-950/55 backdrop-blur-[2px]"
        onClick={close}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="What's new in Playzet"
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-line/12 bg-ink-850/96 shadow-[0_30px_90px_-30px_rgb(0_0_0/0.8)]"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(400px_120px_at_20%_0%,var(--glow-red),transparent_70%)]" />
        <div className="relative p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-f1-red/15 text-f1-red-bright">
                <Sparkles className="size-5" />
              </div>
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-mist-400 uppercase">What’s new</p>
                <h2 className="mt-1 font-display text-2xl font-black tracking-[-0.04em] text-mist-50">Playzet updates</h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-mist-400">Major improvements across sports, fixtures, and mobile experience.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={close}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line/12 text-mist-400 transition-colors hover:border-line/25 hover:text-mist-100"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>

          <ul className="mt-5 space-y-3">
            {CHANGES.map((item) => (
              <li key={item} className="flex items-start gap-3 text-[13px] leading-relaxed text-mist-200">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-f1-red" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[10px] tracking-[0.08em] text-mist-500 uppercase">Playzet v2</p>
            <button
              type="button"
              onClick={close}
              className="inline-flex h-10 items-center justify-center rounded-full bg-mist-50 px-5 text-[11px] font-semibold tracking-[0.08em] text-ink-950 uppercase transition-all hover:bg-mist-100"
            >
              Got it
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
