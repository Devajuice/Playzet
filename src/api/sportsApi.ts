import type { StandingRow } from '../data/sports';

const LEAGUE_ENDPOINTS: Record<string, string> = {
  'premier-league': '/api/espn/soccer/eng.1/standings',
  'la-liga': '/api/espn/soccer/esp.1/standings',
  'serie-a': '/api/espn/soccer/ita.1/standings',
  'bundesliga': '/api/espn/soccer/ger.1/standings',
  'mls': '/api/espn/soccer/usa.1/standings',
  'saudi-pro-league': '/api/espn/soccer/ksa.1/standings',
};

interface EspnStat {
  name?: string;
  displayValue?: string;
  value?: number;
}

interface EspnEntry {
  team?: { displayName?: string; shortDisplayName?: string };
  stats?: EspnStat[];
}

function stat(stats: EspnStat[] | undefined, name: string): string {
  const s = stats?.find((x) => x.name === name);
  return s?.displayValue ?? (s?.value != null ? String(s.value) : '');
}

function toInt(v: string, fallback = 0): number {
  const n = Number.parseFloat(v);
  return Number.isFinite(n) ? Math.round(n) : fallback;
}

function parseFootballStandings(entries: EspnEntry[]): StandingRow[] {
  return entries.map((e, i) => {
    const stats = e.stats ?? [];
    const gdRaw = stat(stats, 'pointDifferential');
    const gd = gdRaw.startsWith('-') || gdRaw.startsWith('+') ? gdRaw : (toInt(gdRaw) > 0 ? `+${gdRaw}` : gdRaw || '0');
    return {
      pos: i + 1,
      team: e.team?.displayName || e.team?.shortDisplayName || 'Team',
      played: toInt(stat(stats, 'gamesPlayed')),
      won: toInt(stat(stats, 'wins')),
      drawn: toInt(stat(stats, 'ties')),
      lost: toInt(stat(stats, 'losses')),
      gd,
      points: toInt(stat(stats, 'points')),
    };
  });
}

export async function getFootballStandings(leagueId: string): Promise<StandingRow[]> {
  const endpoint = LEAGUE_ENDPOINTS[leagueId];
  if (!endpoint) throw new Error('Unknown league');
  const res = await fetch(endpoint);
  if (!res.ok) throw new Error(`Standings request failed (${res.status})`);
  const data = await res.json() as { children?: Array<{ standings?: { entries?: EspnEntry[] } }> };
  const entries = data.children?.[0]?.standings?.entries ?? [];
  if (entries.length === 0) throw new Error('No standings available');
  return parseFootballStandings(entries);
}

export async function getIplStandings(): Promise<StandingRow[]> {
  const res = await fetch('/api/espn/cricket/ipl/standings');
  if (!res.ok) throw new Error(`IPL standings request failed (${res.status})`);
  const data = await res.json() as { children?: Array<{ standings?: { entries?: EspnEntry[] } }> };
  const entries = data.children?.[0]?.standings?.entries ?? [];
  if (entries.length === 0) throw new Error('No IPL standings available');
  return entries.map((e, i) => {
    const stats = e.stats ?? [];
    const played = toInt(stat(stats, 'gamesPlayed') || stat(stats, 'matchesPlayed'));
    const won = toInt(stat(stats, 'wins') || stat(stats, 'matchesWon'));
    const lost = toInt(stat(stats, 'losses') || stat(stats, 'matchesLost'));
    const points = toInt(stat(stats, 'points'));
    const nrr = stat(stats, 'pointDifferential') || stat(stats, 'nrr') || '';
    return {
      pos: i + 1,
      team: e.team?.displayName || e.team?.shortDisplayName || 'Team',
      played,
      won,
      drawn: 0,
      lost,
      gd: nrr,
      points,
      note: 'NRR',
    };
  });
}

/* ------------------------------------------------------------------ */
/* Upcoming matches / fixtures                                         */
/* ------------------------------------------------------------------ */

export interface LiveMatch {
  id: string;
  home: string;
  away: string;
  date: string;
  venue: string;
  status: 'live' | 'upcoming' | 'finished';
  score?: string;
  note?: string;
  leagueId: string;
}

const SCOREBOARD_ENDPOINTS: Record<string, string> = {
  'premier-league': '/api/espn-site/soccer/eng.1/scoreboard',
  'la-liga': '/api/espn-site/soccer/esp.1/scoreboard',
  'serie-a': '/api/espn-site/soccer/ita.1/scoreboard',
  'bundesliga': '/api/espn-site/soccer/ger.1/scoreboard',
  'mls': '/api/espn-site/soccer/usa.1/scoreboard',
  'saudi-pro-league': '/api/espn-site/soccer/ksa.1/scoreboard',
};

interface EspnCompetitor {
  homeAway?: string;
  team?: { displayName?: string; shortDisplayName?: string };
  score?: string;
}

interface EspnCompetition {
  venue?: { fullName?: string };
  competitors?: EspnCompetitor[];
  status?: { type?: { name?: string; state?: string; completed?: boolean; description?: string } };
  notes?: Array<{ headline?: string }>;
  class?: { eventType?: string; generalClassCard?: string; name?: string; internationalClassId?: string };
  description?: string;
  shortDescription?: string;
}

interface EspnEvent {
  id?: string;
  name?: string;
  shortName?: string;
  date?: string;
  competitions?: EspnCompetition[];
  status?: { type?: { name?: string; state?: string; completed?: boolean } };
}

function mapStatus(name?: string, state?: string, completed?: boolean): 'live' | 'upcoming' | 'finished' {
  if (completed) return 'finished';
  if (state === 'in' || name === 'STATUS_IN_PROGRESS' || name === 'STATUS_HALFTIME') return 'live';
  if (state === 'post' || name === 'STATUS_FINAL' || name === 'STATUS_FULL_TIME') return 'finished';
  return 'upcoming';
}

function parseFootballEvents(events: EspnEvent[], leagueId: string): LiveMatch[] {
  return events.map((e) => {
    const comp = e.competitions?.[0];
    const competitors = comp?.competitors ?? [];
    const home = competitors.find((c) => c.homeAway === 'home');
    const away = competitors.find((c) => c.homeAway === 'away');
    const status = mapStatus(comp?.status?.type?.name, comp?.status?.type?.state, comp?.status?.type?.completed);
    const score = (home?.score != null && away?.score != null && status !== 'upcoming')
      ? `${home.score} - ${away.score}`
      : undefined;
    const note = comp?.notes?.[0]?.headline;
    return {
      id: e.id || `${leagueId}-${e.date}-${e.name}`,
      home: home?.team?.displayName || home?.team?.shortDisplayName || 'Home',
      away: away?.team?.displayName || away?.team?.shortDisplayName || 'Away',
      date: e.date || new Date().toISOString(),
      venue: comp?.venue?.fullName || '',
      status,
      score,
      note,
      leagueId,
    };
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

function yyyymmdd(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

async function fetchScoreboardEvents(endpoint: string, date?: string): Promise<EspnEvent[]> {
  const url = date ? `${endpoint}?dates=${date}` : endpoint;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json() as { events?: EspnEvent[]; leagues?: Array<{ calendar?: string[] }> };
  return data.events ?? [];
}

export async function getFootballMatches(leagueId: string): Promise<LiveMatch[]> {
  const endpoint = SCOREBOARD_ENDPOINTS[leagueId];
  if (!endpoint) throw new Error('Unknown league');

  const res = await fetch(endpoint);
  if (!res.ok) throw new Error(`Matches request failed (${res.status})`);
  const data = await res.json() as { events?: EspnEvent[]; leagues?: Array<{ calendar?: string[] }> };
  const calendar = data.leagues?.[0]?.calendar ?? [];

  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  const upcomingDates = calendar
    .map((d) => new Date(d))
    .filter((d) => d >= new Date(today.getTime() - 24 * 3600_000))
    .slice(0, 6)
    .map((d) => yyyymmdd(d));

  if (upcomingDates.length === 0) {
    const events = data.events ?? [];
    if (events.length === 0) throw new Error('No fixtures available');
    return parseFootballEvents(events, leagueId);
  }

  const results = await Promise.all(upcomingDates.map((d) => fetchScoreboardEvents(endpoint, d)));
  const byId = new Map<string, EspnEvent>();
  for (const ev of [...(data.events ?? []), ...results.flat()]) {
    const id = ev.id || `${ev.date}-${ev.name}`;
    byId.set(id, ev);
  }

  const matches = parseFootballEvents(Array.from(byId.values()), leagueId);
  const cutoff = Date.now() - 2 * 24 * 3600_000;
  const filtered = matches.filter((m) => {
    const t = new Date(m.date).getTime();
    return m.status === 'live' || m.status === 'upcoming' || t >= cutoff;
  });
  if (filtered.length === 0) throw new Error('No fixtures available');
  return filtered.slice(0, 20);
}

export interface LiveCricketMatch {
  id: string;
  name: string;
  teams: string;
  date: string;
  venue: string;
  status: 'live' | 'upcoming' | 'finished';
  result?: string;
  format: string;
  competitionId: string;
}

interface ScorepanelResponse {
  scores?: Array<{
    leagues?: Array<{ id?: string; name?: string; slug?: string }>;
    events?: EspnEvent[];
  }>;
}

function normalizeCricketFormat(text: string | undefined): string {
  const t = (text || '').toLowerCase();
  if (t.includes('t20')) return 'T20';
  if (t.includes('odi') || t.includes('one day')) return 'ODI';
  if (t.includes('test')) return 'Test';
  if (t.includes('ipl') || t.includes('indian premier')) return 'League';
  return 'Match';
}

function extractCricketFormat(event: EspnEvent): string {
  const comp = event.competitions?.[0];
  const fromClass = comp?.class?.eventType || comp?.class?.generalClassCard || comp?.class?.name;
  return normalizeCricketFormat(fromClass || event.name);
}

function isInternationalEvent(e: EspnEvent): boolean {
  const comp = e.competitions?.[0];
  const cls: any = comp?.class;
  const intlId = String(cls?.internationalClassId ?? '').trim();
  // Explicit domestic marker from ESPN.
  if (intlId === '0') return false;
  if (intlId !== '') return true;

  // Unknown class: be conservative.
  const type = String(cls?.eventType ?? '').toUpperCase();
  const name = String(cls?.name ?? '').toLowerCase();
  if (type === 'T20I' || type === 'ODI' || type === 'TEST') return true;
  if (name.includes('international')) return true;

  const text = `${e.name || ''} ${comp?.description || ''}`.toLowerCase();
  if (/\b(t20i|one[- ]day international|odi series|test match)\b/.test(text)) return true;
  return false;
}

function isIplEvent(e: EspnEvent): boolean {
  const text = `${e.name || ''} ${e.competitions?.[0]?.description || ''}`.toLowerCase();
  return /indian premier league|\bipl\b/.test(text);
}

function parseCricketEvents(events: EspnEvent[], competitionId: string): LiveCricketMatch[] {
  return events.map((e) => {
    const comp = e.competitions?.[0];
    const competitors = comp?.competitors ?? [];
    const home = competitors.find((c) => c.homeAway === 'home')?.team?.displayName || competitors[0]?.team?.displayName || '';
    const away = competitors.find((c) => c.homeAway === 'away')?.team?.displayName || competitors[1]?.team?.displayName || '';
    const teams = home && away ? `${home} vs ${away}` : (e.shortName || e.name || 'Match');
    const status = mapStatus(comp?.status?.type?.name, comp?.status?.type?.state, comp?.status?.type?.completed);
    const result = comp?.status?.type?.description || e.shortName;
    const format = extractCricketFormat(e);
    return {
      id: e.id || `${competitionId}-${e.date}-${e.name}`,
      name: e.name || teams,
      teams,
      date: e.date || new Date().toISOString(),
      venue: comp?.venue?.fullName || '',
      status,
      result,
      format,
      competitionId,
    };
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

async function fetchScorepanelEvents(): Promise<EspnEvent[]> {
  const res = await fetch('/api/espn-site/cricket/scorepanel');
  if (!res.ok) return [];
  const data = await res.json() as ScorepanelResponse;
  const events: EspnEvent[] = [];
  for (const block of data.scores ?? []) {
    for (const ev of block.events ?? []) {
      events.push(ev);
    }
  }
  return events.filter((e) => e && e.name && e.date);
}

async function fetchLeagueScoreboard(leagueId: string): Promise<EspnEvent[]> {
  const res = await fetch(`/api/espn-site/cricket/${leagueId}/scoreboard`);
  if (!res.ok) return [];
  const data = await res.json() as { events?: EspnEvent[] };
  return (data.events ?? []).filter((e) => e && e.name && e.date);
}

export async function getCricketMatches(competitionId: string): Promise<LiveCricketMatch[]> {
  // Scorepanel is the most reliable live source for current/upcoming cricket.
  const scorepanelEvents = await fetchScorepanelEvents();

  // Also try league-specific feeds for key competitions.
  const leagueIds: Record<string, string[]> = {
    'international-test': ['19430'],
    'ipl': ['8048'],
    'international-t20': [],
    'international-odi': [],
  };
  const extraIds = leagueIds[competitionId] ?? [];
  const extraResults = await Promise.all(extraIds.map((id) => fetchLeagueScoreboard(id)));
  const all = [...scorepanelEvents, ...extraResults.flat()];

  const byId = new Map<string, EspnEvent>();
  for (const e of all) byId.set(e.id || `${e.date}-${e.name}`, e);

  // Keep only international fixtures and IPL.
  const filteredEvents = Array.from(byId.values()).filter((e) => isInternationalEvent(e) || isIplEvent(e));
  const parsed = parseCricketEvents(filteredEvents, competitionId);

  // Filter by requested type.
  const isIpl = (m: LiveCricketMatch) => /ipl|indian premier/i.test(m.name);
  const isTest = (m: LiveCricketMatch) => m.format === 'Test';
  const isOdi = (m: LiveCricketMatch) => m.format === 'ODI';
  const isT20 = (m: LiveCricketMatch) => m.format === 'T20';

  if (competitionId === 'ipl') {
    // Only show IPL when season/fixtures are actually present.
    return parsed.filter(isIpl);
  }
  if (competitionId === 'international-test') return parsed.filter((m) => isTest(m) && !isIpl(m));
  if (competitionId === 'international-odi') return parsed.filter((m) => isOdi(m) && !isIpl(m));
  if (competitionId === 'international-t20') return parsed.filter((m) => isT20(m) && !isIpl(m));

  return parsed;
}
