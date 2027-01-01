import { useAsync } from '../hooks/useAsync';
import { getCricketMatches, getIplStandings } from '../api/sportsApi';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarClock, Play, Trophy } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PageContainer } from '../components/ui/PageHeader';
import { Panel, PanelTitle } from '../components/ui/Panel';
import { cricketCompetitions, iplStandings } from '../data/sports';
import { formatShortDate, formatTimeZoned } from '../lib/format';
import { cn } from '../lib/cn';

export default function Cricket() {
  useDocumentTitle('Cricket');
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('competition') || cricketCompetitions[0]?.id || 'international-t20';
  const competition = (cricketCompetitions.find((c) => c.id === selectedId) ?? cricketCompetitions[0])!;

  const { data: liveMatches, loading: matchesLoading } = useAsync(
    () => getCricketMatches(competition.id),
    [competition.id],
    { intervalMs: 60_000 },
  );
  const filteredSeries = (liveMatches && liveMatches.length > 0) ? liveMatches : [];

  const showIplTable = competition.id === 'ipl';
  const { data: liveIplStandings, loading: iplLoading } = useAsync(
    async () => (showIplTable ? getIplStandings() : []),
    [showIplTable],
    { intervalMs: 5 * 60_000 },
  );
  const iplRows = (showIplTable && liveIplStandings && liveIplStandings.length > 0) ? liveIplStandings : iplStandings;

  return (
    <PageContainer className="pt-4 sm:pt-6 lg:pt-8">
      <div className="mb-6">
        <p className="eyebrow mb-2">Playzet Sports</p>
        <h1 className="font-display text-[clamp(2rem,5vw,3.6rem)] leading-[0.92] font-black tracking-[-0.05em] text-mist-50">
          Cricket
        </h1>
        <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-mist-400">
          International cricket and league action — Tests, ODIs, T20s, and the IPL. Pick a competition and go live.
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {cricketCompetitions.map((c) => {
          const active = c.id === competition.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setParams({ competition: c.id })}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] font-semibold tracking-[0.04em] uppercase transition-all',
                active
                  ? 'border-line/20 bg-mist-50 text-ink-950'
                  : 'border-line/10 bg-ink-850/50 text-mist-300 hover:border-line/20 hover:text-mist-50',
              )}
            >
              <span className="size-2 rounded-full" style={{ backgroundColor: c.color }} />
              {c.shortName}
            </button>
          );
        })}
      </div>

      <section className="relative overflow-hidden rounded-2xl border border-line/12 bg-ink-850/90 p-5 shadow-[var(--shadow-lift)] sm:p-7">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60" style={{ background: `radial-gradient(700px 260px at 10% 0%, ${competition.color}33, transparent 65%)` }} />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-xl text-[11px] font-black text-ink-950 shadow-lg" style={{ backgroundColor: competition.color }}>
              {competition.badge}
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-mist-400 uppercase">{competition.country} · {competition.format}</p>
              <h2 className="mt-1 font-display text-3xl font-black tracking-[-0.04em] text-mist-50 sm:text-4xl">{competition.name}</h2>
              <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-mist-400">{competition.description}</p>
            </div>
          </div>
          <Link
            to={`/stream?sport=cricket&competition=${encodeURIComponent(competition.id)}&title=${encodeURIComponent(competition.name + ' Live')}`}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-mist-50 px-5 text-[11px] font-semibold tracking-[0.08em] text-ink-950 uppercase transition-all hover:-translate-y-px hover:bg-mist-100"
          >
            <Play className="size-4" />
            Watch {competition.shortName}
          </Link>
        </div>
      </section>

      <div className={cn('mt-4 grid gap-4', showIplTable ? 'xl:grid-cols-[1.1fr_0.9fr]' : 'grid-cols-1')}>
        <Panel flush className="overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-line/[0.06] px-5 py-4 sm:px-6">
            <PanelTitle eyebrow={competition.shortName} title={showIplTable ? 'IPL fixtures' : 'Matches & series'} />
            <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-mist-500 uppercase">
              <CalendarClock className="size-3.5" />
              {matchesLoading ? 'Updating…' : 'Live schedule'}
            </span>
          </div>
          {filteredSeries.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-mist-400">{matchesLoading ? 'Loading fixtures…' : 'No live fixtures found right now. This section updates automatically when matches are available.'}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px]">
                <thead>
                  <tr className="border-b border-line/[0.06] text-left">
                    <th className="px-5 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase sm:px-6">Match / Series</th>
                    <th className="px-4 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">Format</th>
                    <th className="px-4 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">Date</th>
                    <th className="px-4 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">Venue</th>
                    <th className="px-5 py-3 text-right font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase sm:px-6">Stream</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/[0.05]">
                  {filteredSeries.map((s) => (
                    <tr key={s.id} className="group transition-colors hover:bg-veil/[0.025]">
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex flex-col">
                          <span className="text-[13px] font-semibold text-mist-100">{s.name}</span>
                          <span className="mt-1 text-[11px] text-mist-500">{s.teams}{s.result ? ` · ${s.result}` : ''}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex rounded-full border border-line/10 bg-veil/5 px-2 py-0.5 font-mono text-[9px] tracking-[0.1em] text-mist-300 uppercase">{s.format}</span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-[12px] text-mist-200">{formatShortDate(s.date)}</div>
                        <div className="mt-0.5 font-mono text-[10px] tracking-[0.06em] text-mist-500">{formatTimeZoned(s.date)}</div>
                      </td>
                      <td className="px-4 py-4 text-[12px] text-mist-400">{s.venue}</td>
                      <td className="px-5 py-4 text-right sm:px-6">
                        <Link
                          to={`/stream?sport=cricket&competition=${encodeURIComponent(competition.id)}&match=${encodeURIComponent(s.id)}&title=${encodeURIComponent(s.name)}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line/12 px-3 py-1.5 text-[10px] font-semibold tracking-[0.06em] text-mist-200 uppercase transition-all hover:border-f1-red/30 hover:text-f1-red-bright"
                        >
                          <Play className="size-3" />
                          Watch
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        {showIplTable && (
          <Panel flush className="overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-line/[0.06] px-5 py-4 sm:px-6">
              <PanelTitle eyebrow="IPL" title="Points table" />
              <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-mist-500 uppercase">
                <Trophy className="size-3.5" />
                {iplLoading && !(Array.isArray(liveIplStandings) && liveIplStandings.length > 0) ? 'Updating…' : (Array.isArray(liveIplStandings) && liveIplStandings.length > 0) ? 'Live standings' : 'Standings'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px]">
                <thead>
                  <tr className="border-b border-line/[0.06] text-left">
                    <th className="px-5 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase sm:px-6">#</th>
                    <th className="px-4 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">Team</th>
                    <th className="px-3 py-3 text-center font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">P</th>
                    <th className="px-3 py-3 text-center font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">W-L</th>
                    <th className="px-5 py-3 text-right font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase sm:px-6">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/[0.05]">
                  {iplRows.map((row) => (
                    <tr key={row.pos} className="transition-colors hover:bg-veil/[0.025]">
                      <td className="px-5 py-3.5 sm:px-6">
                        <span className={cn('inline-flex size-6 items-center justify-center rounded-md font-mono text-[11px] font-semibold', row.pos <= 4 ? 'bg-f1-red/12 text-f1-red-bright' : 'text-mist-400')}>
                          {row.pos}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-[13px] font-semibold text-mist-100">{row.team}</td>
                      <td className="px-3 py-3.5 text-center font-mono text-[12px] text-mist-300">{row.played}</td>
                      <td className="px-3 py-3.5 text-center font-mono text-[12px] text-mist-300">{row.won}-{row.lost}</td>
                      <td className="px-5 py-3.5 text-right font-mono text-[13px] font-bold text-mist-50 sm:px-6">{row.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-line/[0.06] px-5 py-3 sm:px-6">
              <p className="text-[10px] leading-relaxed text-mist-500">{Array.isArray(liveIplStandings) && liveIplStandings.length > 0 ? 'Points table updates automatically.' : 'Showing fallback points table while live data loads.'}</p>
            </div>
          </Panel>
        )}
      </div>

      {/* All competitions table */}
      <section className="mt-4">
        <Panel flush className="overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-line/[0.06] px-5 py-4 sm:px-6">
            <PanelTitle eyebrow="Directory" title="All cricket competitions" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-line/[0.06] text-left">
                  <th className="px-5 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase sm:px-6">Competition</th>
                  <th className="px-4 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">Type</th>
                  <th className="px-4 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">Region</th>
                  <th className="px-4 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">Coverage</th>
                  <th className="px-5 py-3 text-right font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase sm:px-6">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/[0.05]">
                {cricketCompetitions.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-veil/[0.025]">
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-md text-[10px] font-black text-ink-950" style={{ backgroundColor: c.color }}>{c.badge}</span>
                        <div>
                          <p className="text-[13px] font-semibold text-mist-100">{c.name}</p>
                          <p className="text-[11px] text-mist-500">{c.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-[12px] text-mist-300">{c.format}</td>
                    <td className="px-4 py-4 text-[12px] text-mist-300">{c.country}</td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-turf/20 bg-turf/10 px-2.5 py-1 font-mono text-[9.5px] font-semibold tracking-[0.08em] text-turf uppercase">
                        <span className="size-1.5 rounded-full bg-turf" />
                        Streams available
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right sm:px-6">
                      <button
                        type="button"
                        onClick={() => setParams({ competition: c.id })}
                        className="text-[11px] font-semibold tracking-[0.06em] text-mist-300 uppercase transition-colors hover:text-mist-50"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </section>

      <section className="mt-4">
        <Panel flush className="overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-line/[0.06] px-5 py-4 sm:px-6">
            <PanelTitle eyebrow="ICC" title="Cricket rankings" />
            <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-mist-500 uppercase">
              <Trophy className="size-3.5" />
              Standings
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px]">
              <thead>
                <tr className="border-b border-line/[0.06] text-left">
                  <th className="px-5 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase sm:px-6">Format</th>
                  <th className="px-4 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">Top teams</th>
                  <th className="px-5 py-3 text-right font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase sm:px-6">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/[0.05]">
                {[
                  { format: 'Test', teams: 'Australia, India, South Africa, England, New Zealand' },
                  { format: 'ODI', teams: 'India, New Zealand, Australia, Sri Lanka, Pakistan' },
                  { format: 'T20I', teams: 'India, Australia, England, New Zealand, West Indies' },
                ].map((row) => (
                  <tr key={row.format} className="transition-colors hover:bg-veil/[0.025]">
                    <td className="px-5 py-4 sm:px-6">
                      <span className="inline-flex rounded-full border border-line/10 bg-veil/5 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] text-mist-200 uppercase">{row.format}</span>
                    </td>
                    <td className="px-4 py-4 text-[13px] text-mist-200">{row.teams}</td>
                    <td className="px-5 py-4 text-right sm:px-6">
                      <a href="https://www.espncricinfo.com/rankings/icc-team-ranking" target="_blank" rel="noreferrer noopener" className="text-[11px] font-semibold tracking-[0.06em] text-mist-300 uppercase transition-colors hover:text-mist-50">
                        View on Cricinfo
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-line/[0.06] px-5 py-3 sm:px-6">
            <p className="text-[10px] leading-relaxed text-mist-500">Rankings summary shown for quick reference. For full live ICC rankings, use the Cricinfo link.</p>
          </div>
        </Panel>
      </section>
    </PageContainer>
  );
}
