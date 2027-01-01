import { useAsync } from '../hooks/useAsync';
import { getFootballMatches, getFootballStandings } from '../api/sportsApi';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarClock, Play, Trophy } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PageContainer } from '../components/ui/PageHeader';
import { Panel, PanelTitle } from '../components/ui/Panel';
import { footballLeagues, footballStandings } from '../data/sports';
import { formatShortDate, formatTimeZoned } from '../lib/format';
import { cn } from '../lib/cn';

export default function Football() {
  useDocumentTitle('Football');
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('league') || footballLeagues[0]?.id || 'premier-league';
  const league = (footballLeagues.find((l) => l.id === selectedId) ?? footballLeagues[0])!;

  const { data: liveMatches, loading: matchesLoading } = useAsync(
    () => getFootballMatches(league.id),
    [league.id],
    { intervalMs: 60_000 },
  );
  const matches = (liveMatches && liveMatches.length > 0) ? liveMatches : [];
  const { data: liveStandings, loading: standingsLoading } = useAsync(
    () => getFootballStandings(league.id),
    [league.id],
    { intervalMs: 5 * 60_000 },
  );
  const standings = liveStandings ?? footballStandings[league.id] ?? [];

  return (
    <PageContainer className="pt-4 sm:pt-6 lg:pt-8">
      <div className="mb-6">
        <p className="eyebrow mb-2">Playzet Sports</p>
        <h1 className="font-display text-[clamp(2rem,5vw,3.6rem)] leading-[0.92] font-black tracking-[-0.05em] text-mist-50">
          Football
        </h1>
        <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-mist-400">
          Follow the biggest leagues in the world. Pick a league, check the table, and jump straight into a live stream.
        </p>
      </div>

      {/* League selector */}
      <div className="mb-4 flex flex-wrap gap-2">
        {footballLeagues.map((l) => {
          const active = l.id === league.id;
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => setParams({ league: l.id })}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] font-semibold tracking-[0.04em] uppercase transition-all',
                active
                  ? 'border-line/20 bg-mist-50 text-ink-950'
                  : 'border-line/10 bg-ink-850/50 text-mist-300 hover:border-line/20 hover:text-mist-50',
              )}
            >
              <span className="size-2 rounded-full" style={{ backgroundColor: l.color }} />
              {l.shortName}
            </button>
          );
        })}
      </div>

      {/* League hero */}
      <section className="relative overflow-hidden rounded-2xl border border-line/12 bg-ink-850/90 p-5 shadow-[var(--shadow-lift)] sm:p-7">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60" style={{ background: `radial-gradient(700px 260px at 10% 0%, ${league.color}33, transparent 65%)` }} />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-xl text-sm font-black text-white shadow-lg" style={{ backgroundColor: league.color }}>
              {league.badge}
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-mist-400 uppercase">{league.country} · {league.format}</p>
              <h2 className="mt-1 font-display text-3xl font-black tracking-[-0.04em] text-mist-50 sm:text-4xl">{league.name}</h2>
              <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-mist-400">{league.description}</p>
            </div>
          </div>
          <Link
            to={`/stream?sport=football&league=${encodeURIComponent(league.id)}&title=${encodeURIComponent(league.name + ' Live')}`}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-mist-50 px-5 text-[11px] font-semibold tracking-[0.08em] text-ink-950 uppercase transition-all hover:-translate-y-px hover:bg-mist-100"
          >
            <Play className="size-4" />
            Watch {league.shortName}
          </Link>
        </div>
      </section>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        {/* Matches table */}
        <Panel flush className="overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-line/[0.06] px-5 py-4 sm:px-6">
            <PanelTitle eyebrow={league.shortName} title="Matches" />
            <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-mist-500 uppercase">
              <CalendarClock className="size-3.5" />
              {matchesLoading ? 'Updating…' : 'Live fixtures'}
            </span>
          </div>
          {matches.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-mist-400">{matchesLoading ? 'Loading fixtures…' : 'No upcoming fixtures found right now. Check back soon — this updates automatically.'}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px]">
                <thead>
                  <tr className="border-b border-line/[0.06] text-left">
                    <th className="px-5 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase sm:px-6">Match</th>
                    <th className="px-4 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">Date</th>
                    <th className="px-4 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">Venue</th>
                    <th className="px-5 py-3 text-right font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase sm:px-6">Stream</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/[0.05]">
                  {matches.map((m) => (
                    <tr key={m.id} className="group transition-colors hover:bg-veil/[0.025]">
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex flex-col">
                          <span className="text-[13px] font-semibold text-mist-100">
                            {m.home} <span className="mx-1.5 text-mist-500">{('score' in m && m.score) ? m.score : 'vs'}</span> {m.away}
                          </span>
                          <div className="mt-1 flex items-center gap-2">
                            {m.note && <span className="text-[11px] text-mist-500">{m.note}</span>}
                            {'status' in m && m.status === 'live' && <span className="rounded-full bg-live/12 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.08em] text-live uppercase">Live</span>}
                            {'status' in m && m.status === 'finished' && <span className="rounded-full bg-veil/8 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.08em] text-mist-400 uppercase">FT</span>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-[12px] text-mist-200">{formatShortDate(m.date)}</div>
                        <div className="mt-0.5 font-mono text-[10px] tracking-[0.06em] text-mist-500">{formatTimeZoned(m.date)}</div>
                      </td>
                      <td className="px-4 py-4 text-[12px] text-mist-400">{m.venue}</td>
                      <td className="px-5 py-4 text-right sm:px-6">
                        <Link
                          to={`/stream?sport=football&league=${encodeURIComponent(league.id)}&match=${encodeURIComponent(m.id)}&title=${encodeURIComponent(`${m.home} vs ${m.away}`)}`}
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

        {/* Standings table */}
        <Panel flush className="overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-line/[0.06] px-5 py-4 sm:px-6">
            <PanelTitle eyebrow={league.shortName} title="League table" />
            <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-mist-500 uppercase">
              <Trophy className="size-3.5" />
              {standingsLoading && !liveStandings ? 'Updating…' : liveStandings ? 'Live standings' : 'Standings'}
            </span>
          </div>
          {standings.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-mist-400">Standings will appear here.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px]">
                <thead>
                  <tr className="border-b border-line/[0.06] text-left">
                    <th className="px-5 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase sm:px-6">#</th>
                    <th className="px-4 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">Team</th>
                    <th className="px-3 py-3 text-center font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">P</th>
                    <th className="px-3 py-3 text-center font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">GD</th>
                    <th className="px-5 py-3 text-right font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase sm:px-6">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/[0.05]">
                  {standings.map((row) => (
                    <tr key={row.pos} className="transition-colors hover:bg-veil/[0.025]">
                      <td className="px-5 py-3.5 sm:px-6">
                        <span className={cn('inline-flex size-6 items-center justify-center rounded-md font-mono text-[11px] font-semibold', row.pos <= 4 ? 'bg-f1-red/12 text-f1-red-bright' : 'text-mist-400')}>
                          {row.pos}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="text-[13px] font-semibold text-mist-100">{row.team}</span>
                          {row.form && (
                            <span className="hidden items-center gap-1 md:inline-flex">
                              {row.form.map((f, i) => (
                                <span key={i} className={cn('flex size-4 items-center justify-center rounded-[3px] text-[8px] font-bold',
                                  f === 'W' ? 'bg-turf/15 text-turf' : f === 'D' ? 'bg-sodium/15 text-sodium' : 'bg-live/15 text-live'
                                )}>{f}</span>
                              ))}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-center font-mono text-[12px] text-mist-300">{row.played}</td>
                      <td className="px-3 py-3.5 text-center font-mono text-[12px] text-mist-300">{row.gd}</td>
                      <td className="px-5 py-3.5 text-right font-mono text-[13px] font-bold text-mist-50 sm:px-6">{row.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="border-t border-line/[0.06] px-5 py-3 sm:px-6">
            <p className="text-[10px] leading-relaxed text-mist-500">{liveStandings ? 'Standings update automatically.' : 'Showing fallback standings while live data loads.'}</p>
          </div>
        </Panel>
      </div>

      {/* All leagues overview table */}
      <section className="mt-4">
        <Panel flush className="overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-line/[0.06] px-5 py-4 sm:px-6">
            <PanelTitle eyebrow="Directory" title="All football leagues" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-line/[0.06] text-left">
                  <th className="px-5 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase sm:px-6">League</th>
                  <th className="px-4 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">Country</th>
                  <th className="px-4 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">Format</th>
                  <th className="px-4 py-3 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase">Coverage</th>
                  <th className="px-5 py-3 text-right font-mono text-[9.5px] font-semibold tracking-[0.14em] text-mist-500 uppercase sm:px-6">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/[0.05]">
                {footballLeagues.map((l) => (
                  <tr key={l.id} className="transition-colors hover:bg-veil/[0.025]">
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-md text-[10px] font-black text-white" style={{ backgroundColor: l.color }}>{l.badge}</span>
                        <div>
                          <p className="text-[13px] font-semibold text-mist-100">{l.name}</p>
                          <p className="text-[11px] text-mist-500">{l.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-[12px] text-mist-300">{l.country}</td>
                    <td className="px-4 py-4 text-[12px] text-mist-300">{l.format}</td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-turf/20 bg-turf/10 px-2.5 py-1 font-mono text-[9.5px] font-semibold tracking-[0.08em] text-turf uppercase">
                        <span className="size-1.5 rounded-full bg-turf" />
                        Streams available
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right sm:px-6">
                      <button
                        type="button"
                        onClick={() => setParams({ league: l.id })}
                        className="text-[11px] font-semibold tracking-[0.06em] text-mist-300 uppercase transition-colors hover:text-mist-50"
                      >
                        View table
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </section>
    </PageContainer>
  );
}
