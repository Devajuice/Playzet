import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Play, Radio, TvMinimalPlay } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PageContainer } from '../components/ui/PageHeader';
import { Panel, PanelTitle } from '../components/ui/Panel';
import { ButtonLink } from '../components/ui/Button';
import { useSession } from '../context/SessionContext';
import { useAsync } from '../hooks/useAsync';
import { getCricketMatches, getFootballMatches } from '../api/sportsApi';
import { getSessionMeta } from '../data/sessions';
import { formatShortDate, formatTimeZoned } from '../lib/format';
import { Countdown } from '../components/ui/Countdown';
import { LiveDot } from '../components/ui/Badge';
import {
  cricketCompetitions,
  footballLeagues,
  sports,
} from '../data/sports';

export default function Home() {
  useDocumentTitle();
  const { current, live, loading } = useSession();
  const isLive = Boolean(live);
  const meta = current ? getSessionMeta(current.session_name, current.session_type) : null;

  const { data: liveFootball } = useAsync(() => getFootballMatches('premier-league'), [], { intervalMs: 60_000 });
  const { data: liveCricket } = useAsync(() => getCricketMatches('international-test'), [], { intervalMs: 60_000 });
  const featuredFootball = (liveFootball ?? []).slice(0, 4);
  const featuredCricket = (liveCricket ?? []).slice(0, 4);

  return (
    <PageContainer className="pt-4 sm:pt-6 lg:pt-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-line/12 bg-ink-850/90 shadow-[var(--shadow-lift)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_360px_at_10%_-10%,var(--glow-red),transparent_60%),radial-gradient(700px_320px_at_100%_0%,rgba(79,209,255,0.16),transparent_55%)]"
        />
        <div className="relative grid gap-8 p-5 sm:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:p-10">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-line/12 bg-ink-900/40 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] text-mist-300 uppercase">
                All sports. One place.
              </span>
              {isLive && meta && (
                <span className="inline-flex items-center gap-2 rounded-full border border-live/30 bg-live/12 px-3 py-1 text-live">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-live opacity-70" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-live" />
                  </span>
                  <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">F1 {meta.label} live</span>
                </span>
              )}
            </div>

            <h1 className="max-w-4xl font-display text-[clamp(2.4rem,7.5vw,5.4rem)] leading-[0.86] font-black tracking-[-0.06em] text-mist-50">
              Stream the
              <br />
              <span className="text-f1-red-bright">game live.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-mist-300 sm:text-[16px]">
              Playzet brings football, cricket, and Formula 1 together. Jump into live matches, follow leagues, and catch every session from one clean hub.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <ButtonLink to="/football" variant="primary" size="lg">
                <Play className="size-4" />
                Watch football
              </ButtonLink>
              <ButtonLink to="/cricket" variant="secondary" size="lg">
                <TvMinimalPlay className="size-4" />
                Cricket
              </ButtonLink>
              <ButtonLink to="/live" variant="ghost" size="lg">
                <Radio className="size-4" />
                Live sports
              </ButtonLink>
              <ButtonLink to="/f1" variant="ghost" size="lg">
                <Radio className="size-4" />
                Formula 1
              </ButtonLink>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <QuickStat label="Football" value="EPL · La Liga · Serie A · Bundesliga · MLS" to="/football" />
              <QuickStat label="Cricket" value="Tests · ODIs · T20Is · IPL" to="/cricket" />
              <QuickStat label="Formula 1" value="Live streams, results & standings" to="/f1" />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-line/10 bg-ink-900/45 p-4 backdrop-blur-sm sm:p-5">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <p className="eyebrow mb-2">Featured right now</p>
                  <p className="text-lg font-semibold tracking-tight text-mist-50">Pick a sport</p>
                  <p className="mt-1 text-[12px] text-mist-400">Live channels and match streams, ready to play.</p>
                </div>
                <div className="flex size-12 items-center justify-center rounded-xl bg-f1-red/15 text-f1-red-bright">
                  <Flame className="size-5" />
                </div>
              </div>
              <div className="grid gap-2">
                {sports.map((sport) => (
                  <Link
                    key={sport.id}
                    to={sport.id === 'f1' ? '/f1' : `/${sport.id}`}
                    className="group flex items-center gap-3 rounded-lg border border-line/8 bg-veil/[0.03] px-3 py-3 transition-all hover:border-line/18 hover:bg-veil/[0.06]"
                  >
                    <span className="flex size-9 items-center justify-center rounded-md text-[11px] font-black" style={{ backgroundColor: `${sport.color}22`, color: sport.color }}>
                      {sport.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-semibold text-mist-100 group-hover:text-mist-50">{sport.name}</span>
                      <span className="block truncate text-[11px] text-mist-500">{sport.tagline}</span>
                    </span>
                    <ArrowRight className="size-4 text-mist-500 transition-transform group-hover:translate-x-0.5 group-hover:text-mist-200" />
                  </Link>
                ))}
                <Link
                  to="/live"
                  className="group flex items-center gap-3 rounded-lg border border-line/8 bg-veil/[0.03] px-3 py-3 transition-all hover:border-line/18 hover:bg-veil/[0.06]"
                >
                  <span className="flex size-9 items-center justify-center rounded-md bg-f1-red/15 text-[11px] font-black text-f1-red-bright">
                    LV
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-mist-100 group-hover:text-mist-50">Live Sports</span>
                    <span className="block truncate text-[11px] text-mist-500">All live networks & stream hubs</span>
                  </span>
                  <ArrowRight className="size-4 text-mist-500 transition-transform group-hover:translate-x-0.5 group-hover:text-mist-200" />
                </Link>
              </div>
            </div>

            <div className="rounded-xl border border-line/10 bg-ink-900/35 p-4 backdrop-blur-sm sm:p-5">
              <p className="eyebrow mb-3">{isLive ? 'F1 on air' : 'Next F1 session'}</p>
              {loading && !current ? (
                <p className="text-sm text-mist-400">Loading session...</p>
              ) : current ? (
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-base font-semibold text-mist-50">{meta?.label ?? current.session_name}</p>
                      <p className="mt-1 text-[12px] text-mist-400">{current.location || current.circuit_short_name} · {formatShortDate(current.date_start)} · {formatTimeZoned(current.date_start)}</p>
                    </div>
                    {isLive && <LiveDot label="Live" />}
                  </div>
                  {!isLive && current.date_start && (
                    <div className="mt-4 rounded-lg border border-line/10 bg-veil/[0.03] px-4 py-3">
                      <Countdown target={current.date_start} />
                    </div>
                  )}
                  <Link to="/f1" className="link-wipe mt-4 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.06em] text-mist-300 uppercase hover:text-mist-50">
                    Open F1 hub <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              ) : (
                <p className="text-sm text-mist-400">No upcoming F1 session found.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Sport cards */}
      <section className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SportCard
          title="Football"
          description="Premier League, La Liga, Serie A, Bundesliga and MLS — all in one place."
          to="/football"
          accent="#B8F500"
          meta="5 leagues"
        />
        <SportCard
          title="Cricket"
          description="International Tests, ODIs, T20s and the IPL with match streams and tables."
          to="/cricket"
          accent="#4FD1FF"
          meta="4 competitions"
        />
        <SportCard
          title="Live Sports"
          description="Live networks for every sport — football, combat, motorsport and more, in one player."
          to="/live"
          accent="#D4FF5A"
          meta="18+ sources"
        />
        <SportCard
          title="Formula 1"
          description="The full F1 weekend experience you already know — now inside Playzet."
          to="/f1"
          accent="#FF3B2F"
          meta="Full season"
        />
      </section>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel flush className="overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-line/[0.06] px-5 py-4 sm:px-6">
            <PanelTitle eyebrow="Football" title="Featured matches" />
            <Link to="/football" className="link-wipe shrink-0 text-[11px] font-semibold tracking-[0.06em] text-mist-400 uppercase hover:text-mist-100">All leagues</Link>
          </div>
          <div className="divide-y divide-line/[0.05]">
            {featuredFootball.length === 0 ? (
              <div className="px-5 py-8 text-sm text-mist-400 sm:px-6">No live fixtures right now. Open Football to see league updates.</div>
            ) : featuredFootball.map((m) => {
              const league = footballLeagues.find((l) => l.id === m.leagueId);
              return (
                <Link key={m.id} to={`/stream?sport=football&league=${encodeURIComponent(m.leagueId)}&match=${encodeURIComponent(m.id)}&title=${encodeURIComponent(`${m.home} vs ${m.away}`)}`} className="group flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-veil/[0.03] sm:flex-row sm:items-center sm:gap-4 sm:px-6">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[9.5px] tracking-[0.14em] text-mist-500 uppercase">{league?.shortName ?? m.leagueId}</span>
                      {m.note && <span className="rounded-full bg-veil/6 px-2 py-0.5 text-[10px] text-mist-400">{m.note}</span>}
                    </div>
                    <p className="mt-1 text-[14px] font-semibold text-mist-100 group-hover:text-mist-50">
                      <span>{m.home}</span>
                      <span className="mx-2 text-mist-500">vs</span>
                      <span>{m.away}</span>
                    </p>
                    <p className="mt-1 text-[11px] text-mist-500">{m.venue}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <div className="shrink-0 sm:text-right">
                      <p className="text-[12px] font-medium text-mist-200">{formatShortDate(m.date)}</p>
                      <p className="mt-1 font-mono text-[10px] tracking-[0.08em] text-mist-500">{formatTimeZoned(m.date)}</p>
                    </div>
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line/10 text-mist-400 transition-colors group-hover:border-f1-red/30 group-hover:text-f1-red-bright">
                      <Play className="ml-0.5 size-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </Panel>

        <Panel flush className="overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-line/[0.06] px-5 py-4 sm:px-6">
            <PanelTitle eyebrow="Cricket" title="Matches & series" />
            <Link to="/cricket" className="link-wipe shrink-0 text-[11px] font-semibold tracking-[0.06em] text-mist-400 uppercase hover:text-mist-100">All cricket</Link>
          </div>
          <div className="divide-y divide-line/[0.05]">
            {featuredCricket.length === 0 ? (
              <div className="px-5 py-8 text-sm text-mist-400 sm:px-6">No live cricket fixtures right now. Open Cricket for updates.</div>
            ) : featuredCricket.map((s) => {
              const comp = ('competitionId' in s && s.competitionId) ? s.competitionId : (s.format === 'League' ? 'ipl' : `international-${String(s.format).toLowerCase()}`);
              return (
              <Link key={s.id} to={`/stream?sport=cricket&competition=${encodeURIComponent(comp)}&match=${encodeURIComponent(s.id)}&title=${encodeURIComponent(s.name)}`} className="group flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-veil/[0.03] sm:flex-row sm:items-center sm:gap-4 sm:px-6">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-line/10 bg-veil/5 px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-mist-400 uppercase">{s.format}</span>
                    <span className="font-mono text-[9.5px] tracking-[0.1em] text-mist-500 uppercase">{s.status}</span>
                  </div>
                  <p className="mt-1.5 text-[13px] font-semibold text-mist-100 group-hover:text-mist-50">{s.name}</p>
                  <p className="mt-1 text-[11px] text-mist-500">{s.venue}</p>
                </div>
                <div className="shrink-0 sm:text-right">
                  <p className="text-[12px] font-medium text-mist-200">{formatShortDate(s.date)}</p>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.08em] text-mist-500">{formatTimeZoned(s.date)}</p>
                </div>
              </Link>
              );
            })}
          </div>
        </Panel>
      </div>

      {/* League directory */}
      <section className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel flush className="overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-line/[0.06] px-5 py-4 sm:px-6">
            <PanelTitle eyebrow="Football leagues" title="Browse leagues" />
          </div>
          <div className="divide-y divide-line/[0.05]">
            {footballLeagues.map((league) => (
              <Link key={league.id} to={`/football?league=${league.id}`} className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-veil/[0.03] sm:px-6">
                <span className="flex size-10 items-center justify-center rounded-lg text-[10px] font-black text-white" style={{ backgroundColor: league.color }}>
                  {league.badge}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-mist-100 group-hover:text-mist-50">{league.name}</p>
                  <p className="mt-0.5 text-[11px] text-mist-500">{league.country} · {league.description}</p>
                </div>
                <ArrowRight className="size-4 text-mist-500 transition-transform group-hover:translate-x-0.5 group-hover:text-mist-200" />
              </Link>
            ))}
          </div>
        </Panel>

        <Panel flush className="overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-line/[0.06] px-5 py-4 sm:px-6">
            <PanelTitle eyebrow="Cricket" title="Competitions" />
          </div>
          <div className="divide-y divide-line/[0.05]">
            {cricketCompetitions.map((comp) => (
              <Link key={comp.id} to={`/cricket?competition=${comp.id}`} className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-veil/[0.03] sm:px-6">
                <span className="flex size-10 items-center justify-center rounded-lg text-[10px] font-black text-ink-950" style={{ backgroundColor: comp.color }}>
                  {comp.badge}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-mist-100 group-hover:text-mist-50">{comp.name}</p>
                  <p className="mt-0.5 text-[11px] text-mist-500">{comp.format} · {comp.description}</p>
                </div>
                <ArrowRight className="size-4 text-mist-500 transition-transform group-hover:translate-x-0.5 group-hover:text-mist-200" />
              </Link>
            ))}
          </div>
        </Panel>
      </section>
    </PageContainer>
  );
}

function QuickStat({ label, value, to }: { label: string; value: string; to: string }) {
  return (
    <Link to={to} className="group rounded-xl border border-line/10 bg-ink-900/30 px-4 py-3 transition-all hover:-translate-y-px hover:border-line/20 hover:bg-ink-900/45">
      <p className="font-mono text-[9.5px] tracking-[0.14em] text-mist-500 uppercase">{label}</p>
      <p className="mt-1.5 text-[12px] font-semibold leading-snug text-mist-200 group-hover:text-mist-50">{value}</p>
    </Link>
  );
}

function SportCard({ title, description, to, accent, meta }: { title: string; description: string; to: string; accent: string; meta: string }) {
  return (
    <Link to={to} className="group relative overflow-hidden rounded-2xl border border-line/10 bg-ink-850/70 p-5 transition-all hover:-translate-y-0.5 hover:border-line/20 hover:bg-ink-850">
      <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full opacity-20 blur-2xl transition-opacity group-hover:opacity-35" style={{ backgroundColor: accent }} />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-mist-500 uppercase">{meta}</p>
          <h2 className="mt-2 font-display text-2xl font-black tracking-[-0.04em] text-mist-50">{title}</h2>
        </div>
        <span className="flex size-10 items-center justify-center rounded-full border border-line/10 bg-veil/5 text-mist-300 transition-transform group-hover:translate-x-0.5" style={{ color: accent }}>
          <ArrowRight className="size-4" />
        </span>
      </div>
      <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-mist-400">{description}</p>
      <div className="mt-5 flex items-center gap-2 text-[11px] font-semibold tracking-[0.06em] uppercase" style={{ color: accent }}>
        <span>Explore</span>
        <ArrowRight className="size-3.5" />
      </div>
    </Link>
  );
}
