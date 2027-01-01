import type { StreamSource } from './sports';

export interface LiveStreamLink {
  id: string;
  name: string;
  url: string;
  note?: string;
  tag?: string;
}

export interface LiveStreamSection {
  id: string;
  title: string;
  description: string;
  links: LiveStreamLink[];
}

/** Main live sports streaming hubs (from Champagne Wiki live-sports directory). */
export const liveNetworkSources: StreamSource[] = [
  { id: 'ls-freestreamslive', name: 'FreeStreamsLive', url: 'https://freestreams-live.my/', language: 'Multi', quality: 'HD' },
  { id: 'ls-streamfree', name: 'Streamfree', url: 'https://streamfree.top/', language: 'Multi', quality: 'HD' },
  { id: 'ls-streamfree-alt', name: 'Streamfree (Alt)', url: 'https://strmfree.link/', language: 'Multi', quality: 'HD' },
  { id: 'ls-daddylive', name: 'DaddyLive', url: 'https://thedaddy.li/', language: 'Multi', quality: 'HD' },
  { id: 'ls-daddylive-alt', name: 'DaddyLive (Alt)', url: 'https://daddylive.pk/', language: 'Multi', quality: 'HD' },
  { id: 'ls-sportsbite', name: 'SportsBite', url: 'https://sportsbite.org/', language: 'Multi', quality: 'HD' },
  { id: 'ls-streamcorner', name: 'STREAMCORNER', url: 'https://strmcrnr.st/', language: 'Multi', quality: 'HD' },
  { id: 'ls-roxiestreams', name: 'RoxieStreams', url: 'https://roxiestreams.su/', language: 'Multi', quality: 'HD' },
  { id: 'ls-roxiestreams-alt', name: 'RoxieStreams (Alt)', url: 'https://roxiestreams.cc/', language: 'Multi', quality: 'HD' },
  { id: 'ls-timstreams', name: 'TimStreams', url: 'https://tim-streams.com/', language: 'Multi', quality: 'HD' },
  { id: 'ls-bintv', name: 'BinTV', url: 'https://www.bintv.cc/', language: 'Multi', quality: 'HD' },
  { id: 'ls-sportsindx', name: 'SportsindX', url: 'https://sportsindx.st/', language: 'Multi', quality: 'HD' },
  { id: 'ls-ntvcx', name: 'NTV.cx', url: 'https://ntv.cx/', language: 'Multi', quality: 'HD' },
  { id: 'ls-ppvst', name: 'PPV.st', url: 'https://ppv.st/', language: 'Multi', quality: 'HD' },
  { id: 'ls-watchsports', name: 'WatchSports', url: 'https://watchsports.su/', language: 'Multi', quality: 'HD' },
  { id: 'ls-hoofoot', name: 'Hoofoot Live', url: 'https://hoofoot.net/', language: 'Multi', quality: 'HD' },
  { id: 'ls-fls', name: 'FLS', url: 'https://freelivesports.tv/home', language: 'Multi', quality: 'HD' },
  { id: 'ls-vipleague', name: 'VIPLeague', url: 'https://vipleague.li/', language: 'Multi', quality: 'HD' },
];

/** Extra directory sections from Champagne Wiki (external references). */
export const liveStreamSections: LiveStreamSection[] = [
  {
    id: 'schedules',
    title: 'Schedules & broadcasters',
    description: 'Find which channel is broadcasting a game, then jump back to a live stream.',
    links: [
      { id: 'liveonsat', name: 'LiveOnSat', url: 'https://www.liveonsat.com/', note: 'Satellite TV listings', tag: 'TV guide' },
      { id: 'livematchguide', name: 'LiveMatchGuide', url: 'https://www.livematchguide.com/', note: 'Global broadcast guide', tag: 'Guide' },
      { id: 'wheresthematch', name: 'WherestheMatch', url: 'https://www.wheresthematch.com/', note: 'UK TV guide', tag: 'UK' },
      { id: 'sportbusy', name: 'SportBusy', url: 'https://www.sportbusy.com/', note: 'Live scores + TV', tag: 'Scores' },
      { id: 'flashscore', name: 'FlashScore', url: 'https://www.flashscore.com/', note: 'Live schedules & scores', tag: 'Scores' },
      { id: 'thesportsdb', name: 'TheSportsDB', url: 'https://www.thesportsdb.com/browse_tv', note: 'TV database', tag: 'Database' },
      { id: 'sofascore', name: 'SofaScore', url: 'https://www.sofascore.com/tv-schedule', note: 'Scores + channels', tag: 'Scores' },
    ],
  },
  {
    id: 'vod-football',
    title: 'Football replays & VODs',
    description: 'Missed the match? Catch full replays and highlights on demand.',
    links: [
      { id: 'footballia', name: 'Footballia', url: 'https://footballia.net/', note: 'Classic & full matches', tag: 'Archive' },
      { id: 'fullmatchshows', name: 'FullMatchShows', url: 'https://fullmatchshows.com/', note: 'Full match replays', tag: 'Replays' },
      { id: 'footballorigin', name: 'FootballOrigin', url: 'https://www.footballorgin.com/', note: 'Match replays', tag: 'Replays' },
      { id: 'dasfootball', name: 'DasFootball', url: 'https://dasfootball.com/', note: 'Football VODs', tag: 'VOD' },
      { id: 'timesoccertv', name: 'Time Soccer TV', url: 'https://timesoccertv.com/', note: 'Schedules & replays', tag: 'TV' },
      { id: 'soccerfull', name: 'SoccerFull', url: 'https://soccerfull.net/', note: 'Full matches', tag: 'Replays' },
      { id: 'hoofoot', name: 'HooFoot', url: 'https://hoofoot.net/', note: 'Highlights & goals', tag: 'Highlights' },
    ],
  },
  {
    id: 'vod-combat',
    title: 'Combat sports replays',
    description: 'MMA, boxing, and wrestling replays and archives.',
    links: [
      { id: 'watchwrestling-eu', name: 'Watch-Wrestling.eu', url: 'https://watch-wrestling.eu/', note: 'Wrestling replays', tag: 'Wrestling' },
      { id: 'watchwrestling-ae', name: 'WatchWrestling.ae', url: 'https://watchwrestling.ae/', note: 'Wrestling replays', tag: 'Wrestling' },
      { id: '1max', name: '1Max', url: 'https://1max.top/', note: 'Combat sports', tag: 'Combat' },
      { id: 'allthebestfights', name: 'AllTheBestFights', url: 'https://www.allthebestfights.com/', note: 'Fight replays', tag: 'Fights' },
      { id: 'watchprowrestling', name: 'WatchProWrestling', url: 'https://watchprowrestling.store/', note: 'Pro wrestling', tag: 'Wrestling' },
      { id: 'allwrestling24', name: 'AllWrestling24', url: 'https://allwrestling24.com/', note: 'Wrestling archive', tag: 'Wrestling' },
    ],
  },
  {
    id: 'vod-motorsport',
    title: 'Motorsport & other replays',
    description: 'F1, MotoGP, NASCAR, NFL, NBA and more on demand.',
    links: [
      { id: 'f1fullraces', name: 'F1 Full Races', url: 'https://f1fullraces.net/', note: 'Full F1 race replays', tag: 'F1' },
      { id: 'fullraces', name: 'FullRaces', url: 'https://fullraces.com/', note: 'Motorsport replays', tag: 'Motorsport' },
      { id: 'overtakefans', name: 'OvertakeFans', url: 'https://overtakefans.com/', note: 'F1 & motorsport', tag: 'F1' },
      { id: 'nascarclassics', name: 'Nascar Classics', url: 'https://classics.nascar.com/', note: 'Classic NASCAR races', tag: 'NASCAR' },
      { id: 'basketballvideo', name: 'Basketball Video', url: 'https://basketball-video.com/', note: 'NBA & basketball', tag: 'Basketball' },
      { id: 'nflreplays', name: 'NFL Replays', url: 'https://nfl-replays.com/', note: 'NFL game replays', tag: 'NFL' },
      { id: 'mlblive', name: 'MLBLive', url: 'https://mlblive.net/', note: 'Baseball streams/replays', tag: 'MLB' },
      { id: 'rugby24', name: 'Rugby24', url: 'https://rugby24.net/', note: 'Rugby replays', tag: 'Rugby' },
      { id: 'sportsreplay', name: 'SportsReplay', url: 'https://watchreplay.net/', note: 'Multi-sport replays', tag: 'Multi' },
    ],
  },
];

export const liveSportsSourceNote =
  'Stream sources curated from the Champagne Wiki live-sports directory. Availability depends on the source and your region/network.';
