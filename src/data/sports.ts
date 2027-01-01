export type SportId = 'football' | 'cricket' | 'f1';

export interface StreamSource {
  id: string;
  name: string;
  url: string;
  language?: string;
  quality?: string;
}

export interface League {
  id: string;
  sport: SportId;
  name: string;
  shortName: string;
  country: string;
  color: string;
  description: string;
  badge: string;
  format?: string;
}

export interface Match {
  id: string;
  sport: SportId;
  leagueId: string;
  home: string;
  away: string;
  homeBadge?: string;
  awayBadge?: string;
  date: string; // ISO
  venue: string;
  status: 'live' | 'upcoming' | 'finished';
  score?: string;
  note?: string;
  streams: StreamSource[];
}

export interface StandingRow {
  pos: number;
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gd?: string;
  points: number;
  form?: string[];
  note?: string;
}

export interface CricketSeries {
  id: string;
  name: string;
  format: 'Test' | 'ODI' | 'T20' | 'League';
  teams: string;
  date: string;
  venue: string;
  status: 'live' | 'upcoming' | 'finished';
  result?: string;
  streams: StreamSource[];
}

export const sports: { id: SportId; name: string; tagline: string; color: string; icon: string }[] = [
  { id: 'football', name: 'Football', tagline: 'Leagues, derbies, matchday streams', color: '#B8F500', icon: 'football' },
  { id: 'cricket', name: 'Cricket', tagline: 'Internationals, Tests, T20s & IPL', color: '#4FD1FF', icon: 'cricket' },
  { id: 'f1', name: 'Formula 1', tagline: 'Every session, live timing & results', color: '#FF3B2F', icon: 'f1' },
];

export const footballLeagues: League[] = [
  { id: 'premier-league', sport: 'football', name: 'Premier League', shortName: 'EPL', country: 'England', color: '#3D195B', description: 'England’s top flight — the most-watched league in the world.', badge: 'PL', format: 'League' },
  { id: 'la-liga', sport: 'football', name: 'La Liga', shortName: 'LaLiga', country: 'Spain', color: '#FF4B44', description: 'Spanish primera división — technique, rivalry, and El Clásico.', badge: 'LL', format: 'League' },
  { id: 'serie-a', sport: 'football', name: 'Serie A', shortName: 'Serie A', country: 'Italy', color: '#008FD7', description: 'Italy’s top league — tactics, history, and iconic clubs.', badge: 'SA', format: 'League' },
  { id: 'bundesliga', sport: 'football', name: 'Bundesliga', shortName: 'BUN', country: 'Germany', color: '#D20515', description: 'German top flight — intensity, fans, and relentless pace.', badge: 'BL', format: 'League' },
  { id: 'mls', sport: 'football', name: 'Major League Soccer', shortName: 'MLS', country: 'USA', color: '#1A3D6E', description: 'North America’s premier soccer league — growing fast.', badge: 'MLS', format: 'League' },
  { id: 'saudi-pro-league', sport: 'football', name: 'Saudi Pro League', shortName: 'SPL', country: 'Saudi Arabia', color: '#1A8F4C', description: 'Saudi Arabia’s top flight — star power and a new era of football.', badge: 'SPL', format: 'League' },
  { id: 'champions-league', sport: 'football', name: 'UEFA Champions League', shortName: 'UCL', country: 'Europe', color: '#2A4FA0', description: "Europe's elite club competition — where the best meet.", badge: 'UCL', format: 'Cup' },
];

export const cricketCompetitions: League[] = [
  { id: 'international-t20', sport: 'cricket', name: 'T20 Internationals', shortName: 'T20I', country: 'International', color: '#4FD1FF', description: 'The fastest international format — big hits, big moments.', badge: 'T20', format: 'International' },
  { id: 'international-odi', sport: 'cricket', name: 'One Day Internationals', shortName: 'ODI', country: 'International', color: '#7CFFB2', description: '50-over internationals — strategy meets power.', badge: 'ODI', format: 'International' },
  { id: 'international-test', sport: 'cricket', name: 'Test Cricket', shortName: 'TEST', country: 'International', color: '#F5D76E', description: 'The longest format — pure cricketing drama.', badge: 'TEST', format: 'International' },
  { id: 'ipl', sport: 'cricket', name: 'Indian Premier League', shortName: 'IPL', country: 'India', color: '#2E5BFF', description: 'The world’s biggest T20 league.', badge: 'IPL', format: 'League' },
];

/* Default sports stream channels. These are configurable sources shown in the player. */
export const defaultFootballStreams: StreamSource[] = [
  { id: 'fb-fsl', name: 'FreeStreamsLive', url: 'https://freestreams-live.my/', language: 'Multi', quality: 'HD' },
  { id: 'fb-daddy', name: 'DaddyLive', url: 'https://thedaddy.li/', language: 'Multi', quality: 'HD' },
  { id: 'fb-sportsbite', name: 'SportsBite', url: 'https://sportsbite.org/', language: 'Multi', quality: 'HD' },
  { id: 'fb-roxie', name: 'RoxieStreams', url: 'https://roxiestreams.su/', language: 'Multi', quality: 'HD' },
  { id: 'fb-vipleague', name: 'VIPLeague', url: 'https://vipleague.li/', language: 'Multi', quality: 'HD' },
  { id: 'fb-streamfree', name: 'Streamfree', url: 'https://streamfree.top/', language: 'Multi', quality: 'HD' },
  { id: 'fb-1', name: 'LiveTV', url: 'https://livetv.sx/enx/', language: 'Multi', quality: 'HD' },
  { id: 'fb-2', name: 'VIPRow Football', url: 'https://www.viprow.nu/sports-football-online', language: 'Multi', quality: 'HD' },
];

export const defaultCricketStreams: StreamSource[] = [
  { id: 'cr-fsl', name: 'FreeStreamsLive', url: 'https://freestreams-live.my/', language: 'Multi', quality: 'HD' },
  { id: 'cr-daddy', name: 'DaddyLive', url: 'https://thedaddy.li/', language: 'Multi', quality: 'HD' },
  { id: 'cr-sportsbite', name: 'SportsBite', url: 'https://sportsbite.org/', language: 'Multi', quality: 'HD' },
  { id: 'cr-roxie', name: 'RoxieStreams', url: 'https://roxiestreams.su/', language: 'Multi', quality: 'HD' },
  { id: 'cr-vipleague', name: 'VIPLeague', url: 'https://vipleague.li/', language: 'Multi', quality: 'HD' },
  { id: 'cr-streamfree', name: 'Streamfree', url: 'https://streamfree.top/', language: 'Multi', quality: 'HD' },
  { id: 'cr-1', name: 'LiveTV', url: 'https://livetv.sx/enx/', language: 'Multi', quality: 'HD' },
  { id: 'cr-2', name: 'VIPRow Cricket', url: 'https://www.viprow.nu/sports-cricket-online', language: 'Multi', quality: 'HD' },
];

function mkFootballStreams(league: string): StreamSource[] {
  return defaultFootballStreams.map((s) => ({ ...s, id: `${league}-${s.id}` }));
}

function mkCricketStreams(name: string): StreamSource[] {
  return defaultCricketStreams.map((s) => ({ ...s, id: `${name}-${s.id}` }));
}

/* Sample / showcase fixtures. Dates are relative-ish examples; UI handles display gracefully. */
export const footballMatches: Match[] = [
  { id: 'pl-1', sport: 'football', leagueId: 'premier-league', home: 'Arsenal', away: 'Manchester City', date: '2027-01-03T17:30:00Z', venue: 'Emirates Stadium', status: 'upcoming', streams: mkFootballStreams('EPL') },
  { id: 'pl-2', sport: 'football', leagueId: 'premier-league', home: 'Liverpool', away: 'Chelsea', date: '2027-01-04T16:30:00Z', venue: 'Anfield', status: 'upcoming', streams: mkFootballStreams('EPL') },
  { id: 'pl-3', sport: 'football', leagueId: 'premier-league', home: 'Manchester United', away: 'Tottenham', date: '2027-01-05T20:00:00Z', venue: 'Old Trafford', status: 'upcoming', streams: mkFootballStreams('EPL') },
  { id: 'laliga-1', sport: 'football', leagueId: 'la-liga', home: 'Real Madrid', away: 'Barcelona', date: '2027-01-03T20:00:00Z', venue: 'Santiago Bernabéu', status: 'upcoming', note: 'El Clásico', streams: mkFootballStreams('LaLiga') },
  { id: 'laliga-2', sport: 'football', leagueId: 'la-liga', home: 'Atlético Madrid', away: 'Sevilla', date: '2027-01-04T18:30:00Z', venue: 'Metropolitano', status: 'upcoming', streams: mkFootballStreams('LaLiga') },
  { id: 'seriea-1', sport: 'football', leagueId: 'serie-a', home: 'Inter', away: 'AC Milan', date: '2027-01-04T19:45:00Z', venue: 'San Siro', status: 'upcoming', note: 'Derby della Madonnina', streams: mkFootballStreams('SerieA') },
  { id: 'seriea-2', sport: 'football', leagueId: 'serie-a', home: 'Juventus', away: 'Napoli', date: '2027-01-05T17:00:00Z', venue: 'Allianz Stadium', status: 'upcoming', streams: mkFootballStreams('SerieA') },
  { id: 'bundes-1', sport: 'football', leagueId: 'bundesliga', home: 'Bayern Munich', away: 'Borussia Dortmund', date: '2027-01-03T17:30:00Z', venue: 'Allianz Arena', status: 'upcoming', note: 'Der Klassiker', streams: mkFootballStreams('Bundesliga') },
  { id: 'bundes-2', sport: 'football', leagueId: 'bundesliga', home: 'Bayer Leverkusen', away: 'RB Leipzig', date: '2027-01-04T14:30:00Z', venue: 'BayArena', status: 'upcoming', streams: mkFootballStreams('Bundesliga') },
  { id: 'mls-1', sport: 'football', leagueId: 'mls', home: 'Inter Miami', away: 'LA Galaxy', date: '2027-01-04T00:30:00Z', venue: 'Chase Stadium', status: 'upcoming', streams: mkFootballStreams('MLS') },
  { id: 'mls-2', sport: 'football', leagueId: 'mls', home: 'LAFC', away: 'Seattle Sounders', date: '2027-01-05T03:00:00Z', venue: 'BMO Stadium', status: 'upcoming', streams: mkFootballStreams('MLS') },
  { id: 'spl-1', sport: 'football', leagueId: 'saudi-pro-league', home: 'Al Hilal', away: 'Al Nassr', date: '2027-01-04T17:00:00Z', venue: 'Kingdom Arena', status: 'upcoming', note: 'Riyadh Derby', streams: mkFootballStreams('SPL') },
  { id: 'spl-2', sport: 'football', leagueId: 'saudi-pro-league', home: 'Al Ahli', away: 'Al Ittihad', date: '2027-01-05T17:00:00Z', venue: 'King Abdullah Sports City', status: 'upcoming', note: 'Jeddah Derby', streams: mkFootballStreams('SPL') },
  { id: 'ucl-1', sport: 'football', leagueId: 'champions-league', home: 'Real Madrid', away: 'Manchester City', date: '2027-01-06T20:00:00Z', venue: 'Santiago Bernabéu', status: 'upcoming', note: 'League phase', streams: mkFootballStreams('UCL') },
  { id: 'ucl-2', sport: 'football', leagueId: 'champions-league', home: 'Bayern Munich', away: 'Paris Saint-Germain', date: '2027-01-07T20:00:00Z', venue: 'Allianz Arena', status: 'upcoming', note: 'League phase', streams: mkFootballStreams('UCL') },
];

export const footballStandings: Record<string, StandingRow[]> = {
  'premier-league': [
    { pos: 1, team: 'Arsenal', played: 18, won: 12, drawn: 5, lost: 1, gd: '+15', points: 41 },
    { pos: 2, team: 'Manchester City', played: 18, won: 10, drawn: 5, lost: 3, gd: '+12', points: 35 },
    { pos: 3, team: 'Brighton & Hove Albion', played: 18, won: 10, drawn: 4, lost: 4, gd: '+25', points: 34 },
    { pos: 4, team: 'Liverpool', played: 18, won: 9, drawn: 6, lost: 3, gd: '+10', points: 33 },
    { pos: 5, team: 'Leeds United', played: 18, won: 8, drawn: 6, lost: 4, gd: '+13', points: 30 },
    { pos: 6, team: 'Brentford', played: 18, won: 7, drawn: 8, lost: 3, gd: '+14', points: 29 },
    { pos: 7, team: 'Chelsea', played: 18, won: 9, drawn: 2, lost: 7, gd: '+7', points: 29 },
    { pos: 8, team: 'Aston Villa', played: 18, won: 7, drawn: 7, lost: 4, gd: '+5', points: 28 },
  ],
  'la-liga': [
    { pos: 1, team: 'Barcelona', played: 18, won: 13, drawn: 3, lost: 2, gd: '+30', points: 42, form: ['W','W','W','D','W'] },
    { pos: 2, team: 'Real Madrid', played: 18, won: 12, drawn: 4, lost: 2, gd: '+24', points: 40, form: ['W','D','W','W','L'] },
    { pos: 3, team: 'Atlético Madrid', played: 18, won: 11, drawn: 5, lost: 2, gd: '+17', points: 38, form: ['D','W','W','D','W'] },
    { pos: 4, team: 'Athletic Club', played: 18, won: 9, drawn: 6, lost: 3, gd: '+10', points: 33, form: ['W','D','D','W','L'] },
    { pos: 5, team: 'Villarreal', played: 18, won: 8, drawn: 6, lost: 4, gd: '+6', points: 30, form: ['D','W','L','W','D'] },
  ],
  'serie-a': [
    { pos: 1, team: 'Napoli', played: 18, won: 13, drawn: 3, lost: 2, gd: '+20', points: 42, form: ['W','W','D','W','W'] },
    { pos: 2, team: 'Inter', played: 18, won: 12, drawn: 4, lost: 2, gd: '+22', points: 40, form: ['W','W','W','L','D'] },
    { pos: 3, team: 'Atalanta', played: 18, won: 11, drawn: 4, lost: 3, gd: '+18', points: 37, form: ['W','D','W','W','L'] },
    { pos: 4, team: 'Juventus', played: 18, won: 9, drawn: 8, lost: 1, gd: '+14', points: 35, form: ['D','D','W','D','W'] },
    { pos: 5, team: 'AC Milan', played: 18, won: 9, drawn: 5, lost: 4, gd: '+9', points: 32, form: ['L','W','W','D','W'] },
  ],
  'bundesliga': [
    { pos: 1, team: 'Bayern Munich', played: 16, won: 12, drawn: 3, lost: 1, gd: '+34', points: 39, form: ['W','W','W','D','W'] },
    { pos: 2, team: 'Bayer Leverkusen', played: 16, won: 10, drawn: 5, lost: 1, gd: '+18', points: 35, form: ['W','D','W','W','D'] },
    { pos: 3, team: 'RB Leipzig', played: 16, won: 9, drawn: 3, lost: 4, gd: '+8', points: 30, form: ['L','W','W','D','W'] },
    { pos: 4, team: 'Eintracht Frankfurt', played: 16, won: 8, drawn: 4, lost: 4, gd: '+10', points: 28, form: ['W','L','W','D','W'] },
    { pos: 5, team: 'Borussia Dortmund', played: 16, won: 8, drawn: 4, lost: 4, gd: '+6', points: 28, form: ['D','W','L','W','W'] },
  ],
  'mls': [
    { pos: 1, team: 'Inter Miami', played: 20, won: 13, drawn: 4, lost: 3, gd: '+20', points: 43, form: ['W','W','D','W','W'] },
    { pos: 2, team: 'LA Galaxy', played: 20, won: 12, drawn: 5, lost: 3, gd: '+16', points: 41, form: ['W','D','W','W','L'] },
    { pos: 3, team: 'LAFC', played: 20, won: 11, drawn: 5, lost: 4, gd: '+12', points: 38, form: ['W','L','W','D','W'] },
    { pos: 4, team: 'Columbus Crew', played: 20, won: 10, drawn: 6, lost: 4, gd: '+9', points: 36, form: ['D','W','D','W','W'] },
    { pos: 5, team: 'Seattle Sounders', played: 20, won: 9, drawn: 6, lost: 5, gd: '+7', points: 33, form: ['W','D','L','W','D'] },
  ],
  'saudi-pro-league': [
    { pos: 1, team: 'Al Hilal', played: 17, won: 14, drawn: 2, lost: 1, gd: '+32', points: 44, form: ['W','W','W','D','W'] },
    { pos: 2, team: 'Al Nassr', played: 17, won: 12, drawn: 3, lost: 2, gd: '+24', points: 39, form: ['W','W','L','W','W'] },
    { pos: 3, team: 'Al Ahli', played: 17, won: 11, drawn: 3, lost: 3, gd: '+18', points: 36, form: ['W','D','W','W','L'] },
    { pos: 4, team: 'Al Ittihad', played: 17, won: 9, drawn: 4, lost: 4, gd: '+10', points: 31, form: ['D','W','L','W','D'] },
    { pos: 5, team: 'Al Ettifaq', played: 17, won: 8, drawn: 5, lost: 4, gd: '+6', points: 29, form: ['W','D','D','W','L'] },
  ],
  'champions-league': [
    { pos: 1, team: 'Liverpool', played: 6, won: 5, drawn: 0, lost: 1, gd: '+10', points: 15 },
    { pos: 2, team: 'Barcelona', played: 6, won: 5, drawn: 0, lost: 1, gd: '+11', points: 15 },
    { pos: 3, team: 'Arsenal', played: 6, won: 4, drawn: 1, lost: 1, gd: '+9', points: 13 },
    { pos: 4, team: 'Bayer Leverkusen', played: 6, won: 4, drawn: 1, lost: 1, gd: '+7', points: 13 },
    { pos: 5, team: 'Inter', played: 6, won: 4, drawn: 1, lost: 1, gd: '+6', points: 13 },
    { pos: 6, team: 'Real Madrid', played: 6, won: 4, drawn: 0, lost: 2, gd: '+6', points: 12 },
    { pos: 7, team: 'Bayern Munich', played: 6, won: 4, drawn: 0, lost: 2, gd: '+5', points: 12 },
    { pos: 8, team: 'AC Milan', played: 6, won: 4, drawn: 0, lost: 2, gd: '+4', points: 12 },
  ],
};

export const cricketSeries: CricketSeries[] = [
  { id: 't20-1', name: 'India vs Australia T20I Series', format: 'T20', teams: 'India vs Australia', date: '2027-01-04T13:30:00Z', venue: 'Wankhede Stadium, Mumbai', status: 'upcoming', streams: mkCricketStreams('T20I') },
  { id: 't20-2', name: 'England vs South Africa T20I', format: 'T20', teams: 'England vs South Africa', date: '2027-01-05T18:00:00Z', venue: 'The Oval, London', status: 'upcoming', streams: mkCricketStreams('T20I') },
  { id: 'odi-1', name: 'India vs New Zealand ODI Series', format: 'ODI', teams: 'India vs New Zealand', date: '2027-01-06T08:00:00Z', venue: 'Eden Gardens, Kolkata', status: 'upcoming', streams: mkCricketStreams('ODI') },
  { id: 'odi-2', name: 'Australia vs Pakistan ODI', format: 'ODI', teams: 'Australia vs Pakistan', date: '2027-01-07T03:30:00Z', venue: 'MCG, Melbourne', status: 'upcoming', streams: mkCricketStreams('ODI') },
  { id: 'test-1', name: 'The Ashes: England vs Australia', format: 'Test', teams: 'England vs Australia', date: '2027-01-08T10:30:00Z', venue: 'SCG, Sydney', status: 'upcoming', result: '5-match series', streams: mkCricketStreams('Test') },
  { id: 'test-2', name: 'India vs South Africa Test Series', format: 'Test', teams: 'India vs South Africa', date: '2027-01-10T04:00:00Z', venue: 'Newlands, Cape Town', status: 'upcoming', result: '2-match series', streams: mkCricketStreams('Test') },
  { id: 'ipl-1', name: 'Mumbai Indians vs Chennai Super Kings', format: 'League', teams: 'MI vs CSK', date: '2027-01-05T14:00:00Z', venue: 'Wankhede Stadium, Mumbai', status: 'upcoming', streams: mkCricketStreams('IPL') },
  { id: 'ipl-2', name: 'Royal Challengers Bengaluru vs Kolkata Knight Riders', format: 'League', teams: 'RCB vs KKR', date: '2027-01-06T14:00:00Z', venue: 'M. Chinnaswamy Stadium, Bengaluru', status: 'upcoming', streams: mkCricketStreams('IPL') },
  { id: 'ipl-3', name: 'Delhi Capitals vs Rajasthan Royals', format: 'League', teams: 'DC vs RR', date: '2027-01-07T14:00:00Z', venue: 'Arun Jaitley Stadium, Delhi', status: 'upcoming', streams: mkCricketStreams('IPL') },
];

export const iplStandings: StandingRow[] = [
  { pos: 1, team: 'Kolkata Knight Riders', played: 10, won: 7, drawn: 0, lost: 3, gd: '+1.12', points: 14, note: 'NRR' },
  { pos: 2, team: 'Mumbai Indians', played: 10, won: 7, drawn: 0, lost: 3, gd: '+0.84', points: 14, note: 'NRR' },
  { pos: 3, team: 'Rajasthan Royals', played: 10, won: 6, drawn: 0, lost: 4, gd: '+0.45', points: 12, note: 'NRR' },
  { pos: 4, team: 'Royal Challengers Bengaluru', played: 10, won: 6, drawn: 0, lost: 4, gd: '+0.22', points: 12, note: 'NRR' },
  { pos: 5, team: 'Chennai Super Kings', played: 10, won: 5, drawn: 0, lost: 5, gd: '-0.10', points: 10, note: 'NRR' },
  { pos: 6, team: 'Delhi Capitals', played: 10, won: 4, drawn: 0, lost: 6, gd: '-0.38', points: 8, note: 'NRR' },
];

export function getLeague(id: string): League | undefined {
  return [...footballLeagues, ...cricketCompetitions].find((l) => l.id === id);
}

export function getMatchesForLeague(leagueId: string): Match[] {
  return footballMatches.filter((m) => m.leagueId === leagueId);
}
