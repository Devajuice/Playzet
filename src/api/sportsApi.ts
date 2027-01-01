import type { StandingRow } from '../data/sports';

const ESPN_LEAGUE_ENDPOINTS: Record<string, string> = {
  'premier-league': '/api/espn/soccer/eng.1/standings',
  'la-liga': '/api/espn/soccer/esp.1/standings',
  'serie-a': '/api/espn/soccer/ita.1/standings',
  'bundesliga': '/api/espn/soccer/ger.1/standings',
  'mls': '/api/espn/soccer/usa.1/standings',
  'saudi-pro-league': '/api/espn/soccer/ksa.1/standings',
  'champions-league': '/api/espn/soccer/uefa.champions/standings',
};

const ESPN_SCOREBOARD_ENDPOINTS: Record<string, string> = {
  'premier-league': '/api/espn-site/soccer/eng.1/scoreboard',
  'la-liga': '/api/espn-site/soccer/esp.1/scoreboard',
  'serie-a': '/api/espn-site/soccer/ita.1/scoreboard',
  'bundesliga': '/api/espn-site/soccer/ger.1/scoreboard',
  'mls': '/api/espn-site/soccer/usa.1/scoreboard',
  'saudi-pro-league': '/api/espn-site/soccer/ksa.1/scoreboard',
  'champions-league': '/api/espn-site/soccer/uefa.champions/scoreboard',
};

const FOTMOB_LEAGUE_IDS: Record<string, number> = {
  'premier-league': 47,
  'la-liga': 87,
  'serie-a': 55,
  'bundesliga': 54,
  'mls': 130,
  'saudi-pro-league': 536,
  'champions-league': 42,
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

function parseEspnStandingsResponse(data: { children?: Array<{ standings?: { entries?: EspnEntry[] } }> }): StandingRow[] {
  const entries = data.children?.flatMap((child) => child.standings?.entries ?? []) ?? [];
  if (entries.length === 0) throw new Error('No standings available');
  // If multiple groups (e.g. UCL), they were flattened; de-dupe by team+pos-like sequence by keeping order.
  const rows = parseFootballStandings(entries);
  // Keep it reasonable for group formats.
  return rows.slice(0, 32);
}

async function getEspnFootballStandings(leagueId: string): Promise<StandingRow[]> {
  const endpoint = ESPN_LEAGUE_ENDPOINTS[leagueId];
  if (!endpoint) throw new Error('Unknown league');
  const res = await fetch(endpoint);
  if (!res.ok) throw new Error(`Standings request failed (${res.status})`);
  const data = await res.json() as { children?: Array<{ standings?: { entries?: EspnEntry[] } }> };
  return parseEspnStandingsResponse(data);
}

/* ------------------------------------------------------------------ */
/* FotMob (unofficial API, best-effort with ESPN fallback)             */
/* ------------------------------------------------------------------ */

interface FotmobTableRow {
  idx?: number;
  name?: string;
  shortName?: string;
  played?: number;
  wins?: number;
  draws?: number;
  losses?: number;
  goalConDiff?: number;
  pts?: number;
}

interface FotmobLeagueResponse {
  table?: Array<{
    data?: {
      table?: { all?: FotmobTableRow[]; tables?: Array<{ all?: FotmobTableRow[] }> };
      tables?: Array<{ table?: { all?: FotmobTableRow[] }; all?: FotmobTableRow[] }>;
    };
  }>;
  matches?: {
    allMatches?: FotmobMatch[];
    data?: { allMatches?: FotmobMatch[] };
  };
  fixtures?: {
    allMatches?: FotmobMatch[];
  };
}

interface FotmobMatch {
  id?: string | number;
  pageUrl?: string;
  home?: { id?: number; name?: string; shortName?: string; score?: number | string };
  away?: { id?: number; name?: string; shortName?: string; score?: number | string };
  status?: {
    utcTime?: string;
    finished?: boolean;
    started?: boolean;
    cancelled?: boolean;
    scoreStr?: string;
    reason?: { short?: string; long?: string };
    liveTime?: { short?: string; long?: string };
  };
  timeTS?: number;
}

function fotmobLeagueUrl(leagueId: number): string {
  return `/api/fotmob/leagues?id=${leagueId}&ccode3=INT`;
}

function formatGd(value: number | undefined): string {
  if (value == null || !Number.isFinite(value)) return '0';
  if (value > 0) return `+${value}`;
  return String(value);
}

function parseFotmobStandings(data: FotmobLeagueResponse): StandingRow[] {
  const tableBlock = data.table?.[0]?.data;
  const all =
    tableBlock?.table?.all ??
    tableBlock?.table?.tables?.flatMap((t) => t.all ?? []) ??
    tableBlock?.tables?.flatMap((t) => t.table?.all ?? t.all ?? []) ??
    [];

  if (!all.length) throw new Error('No FotMob standings available');

  return all.slice(0, 32).map((row, i) => ({
    pos: row.idx ?? i + 1,
    team: row.name || row.shortName || 'Team',
    played: row.played ?? 0,
    won: row.wins ?? 0,
    drawn: row.draws ?? 0,
    lost: row.losses ?? 0,
    gd: formatGd(row.goalConDiff),
    points: row.pts ?? 0,
  }));
}

function fotmobMatchStatus(m: FotmobMatch): 'live' | 'upcoming' | 'finished' {
  const s = m.status;
  if (s?.cancelled) return 'finished';
  if (s?.finished) return 'finished';
  if (s?.started && !s?.finished) return 'live';
  return 'upcoming';
}

function parseFotmobMatches(data: FotmobLeagueResponse, leagueId: string): LiveMatch[] {
  const matches =
    data.matches?.allMatches ??
    data.matches?.data?.allMatches ??
    data.fixtures?.allMatches ??
    [];

  if (!matches.length) throw new Error('No FotMob fixtures available');

  const mapped = matches.map((m) => {
    const status = fotmobMatchStatus(m);
    const homeScore = m.home?.score;
    const awayScore = m.away?.score;
    const scoreStr = m.status?.scoreStr;
    const score =
      status !== 'upcoming'
        ? (scoreStr && scoreStr.includes('-')
            ? scoreStr.replace(/\s*-\s*/, ' - ')
            : (homeScore != null && awayScore != null ? `${homeScore} - ${awayScore}` : undefined))
        : undefined;

    const date = m.status?.utcTime
      ? new Date(m.status.utcTime).toISOString()
      : (m.timeTS ? new Date(m.timeTS).toISOString() : new Date().toISOString());

    const note = m.status?.reason?.short || m.status?.liveTime?.short || undefined;

    return {
      id: String(m.id ?? `${leagueId}-${date}-${m.home?.name}-${m.away?.name}`),
      home: m.home?.name || m.home?.shortName || 'Home',
      away: m.away?.name || m.away?.shortName || 'Away',
      date,
      venue: '',
      status,
      score,
      note,
      leagueId,
    } satisfies LiveMatch;
  });

  const cutoff = Date.now() - 2 * 24 * 3600_000;
  const filtered = mapped
    .filter((m) => {
      const t = new Date(m.date).getTime();
      return m.status === 'live' || m.status === 'upcoming' || t >= cutoff;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (filtered.length === 0) throw new Error('No FotMob fixtures available');
  return filtered.slice(0, 20);
}

async function getFotmobLeagueData(leagueId: string): Promise<FotmobLeagueResponse> {
  const fotmobId = FOTMOB_LEAGUE_IDS[leagueId];
  if (!fotmobId) throw new Error('Unknown FotMob league');
  const res = await fetch(fotmobLeagueUrl(fotmobId), {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`FotMob request failed (${res.status})`);
  return await res.json() as FotmobLeagueResponse;
}

export async function getFootballStandings(leagueId: string): Promise<StandingRow[]> {
  // Prefer FotMob (requested), fall back to ESPN for reliability.
  try {
    const data = await getFotmobLeagueData(leagueId);
    return parseFotmobStandings(data);
  } catch {
    return getEspnFootballStandings(leagueId);
  }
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

async function getEspnFootballMatches(leagueId: string): Promise<LiveMatch[]> {
  const endpoint = ESPN_SCOREBOARD_ENDPOINTS[leagueId];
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

export async function getFootballMatches(leagueId: string): Promise<LiveMatch[]> {
  // Prefer FotMob (requested), fall back to ESPN for reliability.
  try {
    const data = await getFotmobLeagueData(leagueId);
    return parseFotmobMatches(data, leagueId);
  } catch {
    return getEspnFootballMatches(leagueId);
  }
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

/* ------------------------------------------------------------------ */
/* Crex (goscorer/crickapi) - primary cricket source                  */
/* ------------------------------------------------------------------ */

interface CrexMatch {
  b?: string; // team 1 key
  c?: string; // team 2 key
  q?: string; // series key (prefixed with ^)
  e?: string; // match label
  fo?: string; // format
  ti?: number; // start time ms
  d?: number; // status indicator
  ifs?: string; // status flag
  res?: string; // result
  v?: string; // venue key
  g?: number; // gender (1 male, 0 female)
  j?: string; k?: string; l?: string; m?: string; // innings scores
}

interface CrexMappingItem {
  f_key?: string;
  n?: string;
  sn?: string;
  tour?: number;
}

interface CrexMappingResponse {
  p?: CrexMappingItem[];
  t?: CrexMappingItem[];
  v?: CrexMappingItem[];
  s?: CrexMappingItem[];
  u?: CrexMappingItem[];
}

function cleanSeriesKey(key: string | undefined): string {
  return (key || '').replace(/^\^/, '').trim();
}

function mapCrexStatus(m: CrexMatch): 'live' | 'upcoming' | 'finished' {
  const res = (m.res || '').trim();
  const ifs = (m.ifs || '').toUpperCase();
  const d = Number(m.d || 0);
  if (ifs === 'L' || ifs === 'LIVE') return 'live';
  if (d === 1 && !res) return 'upcoming';
  if (res) return 'finished';
  if (d >= 2) return 'finished';
  return 'upcoming';
}

function normalizeCrexFormat(fo: string | undefined): string {
  const t = (fo || '').toLowerCase();
  if (t.includes('t20')) return 'T20';
  if (t.includes('odi') || t.includes('one day') || t.includes('list a')) return 'ODI';
  if (t.includes('test') || t.includes('multi day')) return 'Test';
  return fo || 'Match';
}

function isIplSeriesName(name: string): boolean {
  return /indian premier league|\bipl\b/i.test(name);
}

function isInternationalSeries(name: string, tour: number | undefined): boolean {
  if (tour === 1) return true;
  return /world cup|\bwtc\b|world test championship|asia cup|champions trophy|\bicc\b|test series|odi series|t20i series/i.test(name);
}

function crexCompetitionId(format: string, seriesName: string): string {
  if (isIplSeriesName(seriesName)) return 'ipl';
  if (format === 'Test') return 'international-test';
  if (format === 'ODI') return 'international-odi';
  return 'international-t20';
}

async function fetchCrexMapping(matches: Record<string, CrexMatch>): Promise<CrexMappingResponse> {
  const series = new Set<string>();
  const teams = new Set<string>();
  const venues = new Set<string>();
  for (const m of Object.values(matches)) {
    const s = cleanSeriesKey(m.q);
    if (s) series.add(s);
    if (m.b) teams.add(m.b);
    if (m.c) teams.add(m.c);
    if (m.v) venues.add(m.v);
  }
  const body = {
    s: Array.from(series),
    t: Array.from(teams),
    v: Array.from(venues),
    p: [],
    u: [],
    lc: 'en',
  };
  const res = await fetch('/api/crex-map/mapping/getHomeMapData', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Crex mapping failed (${res.status})`);
  return await res.json() as CrexMappingResponse;
}

function indexMapping(items: CrexMappingItem[] | undefined): Map<string, CrexMappingItem> {
  const map = new Map<string, CrexMappingItem>();
  for (const item of items ?? []) {
    if (item.f_key) map.set(item.f_key, item);
  }
  return map;
}

async function getCrexCricketMatches(competitionId: string): Promise<LiveCricketMatch[]> {
  const res = await fetch('/api/crex/getLiveMatches', { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Crex matches request failed (${res.status})`);
  const data = await res.json() as Record<string, CrexMatch>;
  if (!data || typeof data !== 'object') throw new Error('Invalid Crex response');

  const mapping = await fetchCrexMapping(data);
  const seriesMap = indexMapping(mapping.s);
  const teamMap = indexMapping(mapping.t);
  const venueMap = indexMapping(mapping.v);

  const out: LiveCricketMatch[] = [];
  for (const [id, m] of Object.entries(data)) {
    if (!m || typeof m !== 'object') continue;
    const seriesKey = cleanSeriesKey(m.q);
    const series = seriesMap.get(seriesKey);
    const seriesName = series?.n || series?.sn || seriesKey;
    const format = normalizeCrexFormat(m.fo);
    const isIpl = isIplSeriesName(seriesName);
    const isIntl = isInternationalSeries(seriesName, series?.tour);

    if (!isIpl && !isIntl) continue;
    // Only international + IPL
    const compId = crexCompetitionId(format, seriesName);
    if (competitionId === 'ipl' && !isIpl) continue;
    if (competitionId !== 'ipl') {
      if (isIpl) continue;
      if (competitionId === 'international-test' && compId !== 'international-test') continue;
      if (competitionId === 'international-odi' && compId !== 'international-odi') continue;
      if (competitionId === 'international-t20' && compId !== 'international-t20') continue;
    }

    const home = teamMap.get(m.b || '');
    const away = teamMap.get(m.c || '');
    const venue = venueMap.get(m.v || '');
    const homeName = home?.n || home?.sn || m.b || 'TBA';
    const awayName = away?.n || away?.sn || m.c || 'TBA';
    const teams = `${homeName} vs ${awayName}`;
    const name = seriesName && m.e ? `${seriesName} - ${m.e}` : (seriesName || teams);
    const result = (m.res || '').trim() || undefined;
    const status = mapCrexStatus(m);

    out.push({
      id: `crex-${id}`,
      name,
      teams,
      date: m.ti ? new Date(m.ti).toISOString() : new Date().toISOString(),
      venue: venue?.n || '',
      status,
      result,
      format: isIpl ? 'T20' : format,
      competitionId: compId,
    });
  }

  const filtered = out
    .filter((m) => {
      if (m.status === 'live' || m.status === 'upcoming') return true;
      const t = new Date(m.date).getTime();
      return t >= Date.now() - 3 * 24 * 3600_000;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (filtered.length === 0) throw new Error('No Crex fixtures available');
  return filtered.slice(0, 30);
}

async function getEspnCricketMatches(competitionId: string): Promise<LiveCricketMatch[]> {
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

export async function getCricketMatches(competitionId: string): Promise<LiveCricketMatch[]> {
  // Prefer Crex (requested) for international + IPL; fall back to ESPN.
  try {
    return await getCrexCricketMatches(competitionId);
  } catch {
    return getEspnCricketMatches(competitionId);
  }
}
