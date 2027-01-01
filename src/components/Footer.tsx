import { Link } from 'react-router-dom';

const SPORTS = [
  { to: '/football', label: 'Football' },
  { to: '/cricket', label: 'Cricket' },
  { to: '/f1', label: 'Formula 1' },
];

const FOOTBALL = [
  { to: '/football?league=premier-league', label: 'Premier League' },
  { to: '/football?league=la-liga', label: 'La Liga' },
  { to: '/football?league=serie-a', label: 'Serie A' },
  { to: '/football?league=bundesliga', label: 'Bundesliga' },
  { to: '/football?league=mls', label: 'MLS' },
];

const CRICKET = [
  { to: '/cricket?competition=international-test', label: 'Test Cricket' },
  { to: '/cricket?competition=international-odi', label: 'ODI' },
  { to: '/cricket?competition=international-t20', label: 'T20 Internationals' },
  { to: '/cricket?competition=ipl', label: 'IPL' },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-line/10 sm:mt-24">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid gap-8 rounded-2xl border border-line/10 bg-ink-850/35 p-6 backdrop-blur-sm sm:p-8 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex size-8 items-center justify-center rounded-md bg-f1-red text-[10px] font-black text-ink-950">PZ</span>
              <p className="font-display text-[20px] font-black tracking-[-0.04em] text-mist-50">Playzet</p>
            </div>
            <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-mist-400">
              Your home for live sports streams. Football leagues, international cricket, IPL, and Formula 1 — all in one fast, clean place.
            </p>
            <p className="mt-4 font-mono text-[10.5px] tracking-[0.06em] text-mist-500 uppercase">
              Playzet · Stream every sport
            </p>
          </div>

          <nav>
            <p className="eyebrow mb-3">Sports</p>
            <ul className="space-y-2">
              {SPORTS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="link-wipe inline-block text-[13px] text-mist-300 transition-colors hover:text-mist-50">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/stream" className="link-wipe inline-block text-[13px] text-mist-300 transition-colors hover:text-mist-50">
                  Live stream
                </Link>
              </li>
            </ul>
          </nav>

          <nav>
            <p className="eyebrow mb-3">Football</p>
            <ul className="space-y-2">
              {FOOTBALL.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="link-wipe inline-block text-[13px] text-mist-300 transition-colors hover:text-mist-50">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav>
            <p className="eyebrow mb-3">Cricket</p>
            <ul className="space-y-2">
              {CRICKET.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="link-wipe inline-block text-[13px] text-mist-300 transition-colors hover:text-mist-50">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-5 flex flex-col items-start justify-between gap-3 px-1 sm:flex-row sm:items-center">
          <p className="font-mono text-[10.5px] tracking-[0.04em] text-mist-500">
            F1 data by{' '}
            <a href="https://jolpi.ca/ergast/f1/" target="_blank" rel="noreferrer noopener" className="link-wipe text-mist-300">Jolpica</a>{' '}·{' '}
            <a href="https://openf1.org/" target="_blank" rel="noreferrer noopener" className="link-wipe text-mist-300">OpenF1</a>
          </p>
          <p className="font-mono text-[10.5px] text-mist-500">
            Made by{' '}
            <a href="https://github.com/Devajuice" target="_blank" rel="noreferrer noopener" className="link-wipe text-mist-100">Devajuice</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
