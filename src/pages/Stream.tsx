import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { streamServers as f1Servers } from '../data/streamServers';
import { liveNetworkSources } from '../data/liveStreams';
import { getSessionMeta, isRaceSession } from '../data/sessions';
import { useSession } from '../context/SessionContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { MorphingDialog } from '../components/ui/MorphingDialog';
import { LiveDot } from '../components/ui/Badge';
import { cn } from '../lib/cn';
import {
  cricketCompetitions,
  cricketSeries,
  defaultCricketStreams,
  defaultFootballStreams,
  footballLeagues,
  footballMatches,
} from '../data/sports';

const STORAGE_KEY = 'playzet_stream_server';
/** How long to wait for a server to answer before calling it unreachable. */
const PROBE_TIMEOUT = 6000;
/** If the player never fires `load`, offer a retry instead of spinning forever. */
const LOAD_TIMEOUT = 12_000;
const CONTROLS_TIMEOUT = 3000;

type Health = 'checking' | 'reachable' | 'unreachable';

interface Source {
  id: string;
  name: string;
  url: string;
  note?: string;
}

function normalizeSources(sources: { id: string | number; name: string; url: string; language?: string; quality?: string }[]): Source[] {
  return sources.map((s) => ({
    id: String(s.id),
    name: s.name,
    url: s.url,
    note: [s.language, s.quality].filter(Boolean).join(' · ') || undefined,
  }));
}

function isDirectVideoUrl(url: string): boolean {
  try {
    const path = new URL(url).pathname.toLowerCase();
    return /\.(m3u8|mp4|webm|ogg)$/.test(path);
  } catch {
    return /\.(m3u8|mp4|webm|ogg)(\?|#|$)/i.test(url);
  }
}

export default function Stream() {
  const [params] = useSearchParams();
  const sport = params.get('sport'); // football | cricket | f1 | null
  const leagueId = params.get('league');
  const competitionId = params.get('competition');
  const matchId = params.get('match');
  const customSrc = params.get('src');
  const titleParam = params.get('title');

  const { live, current, next } = useSession();

  const context = useMemo(() => {
    if (customSrc) {
      const isLive = sport === 'live';
      const liveSources = normalizeSources(liveNetworkSources);
      const customSource: Source = { id: 'custom', name: titleParam || 'Custom source', url: customSrc, note: isLive ? 'Live network' : 'Custom URL' };
      const sources = isLive
        ? [customSource, ...liveSources.filter((s) => s.url !== customSrc)]
        : [customSource];
      return {
        title: titleParam || 'Custom stream',
        backTo: isLive ? '/live' : '/home',
        backLabel: isLive ? 'Back to live sports' : 'Back to home',
        sources,
        mode: isLive ? ('live' as const) : ('custom' as const),
      };
    }

    if (sport === 'live') {
      const title = titleParam || 'Live Sports';
      return {
        title,
        backTo: '/live',
        backLabel: 'Back to live sports',
        sources: normalizeSources(liveNetworkSources),
        mode: 'live' as const,
        subtitle: 'Multi-sport live networks',
      };
    }

    if (sport === 'football') {
      const league = footballLeagues.find((l) => l.id === leagueId);
      const match = footballMatches.find((m) => m.id === matchId);
      const base = match?.streams?.length ? match.streams : (league ? defaultFootballStreams : defaultFootballStreams);
      const title = titleParam || (match ? `${match.home} vs ${match.away}` : league ? `${league.name} Live` : 'Football Live');
      const sources = normalizeSources(base);
      // Add a generic custom slot hint by including a couple of extra options
      return {
        title,
        backTo: league ? `/football?league=${encodeURIComponent(league.id)}` : '/football',
        backLabel: 'Back to football',
        sources,
        mode: 'football' as const,
        subtitle: league?.name,
      };
    }

    if (sport === 'cricket') {
      const comp = cricketCompetitions.find((c) => c.id === competitionId);
      const series = cricketSeries.find((s) => s.id === matchId);
      const base = series?.streams?.length ? series.streams : (comp ? defaultCricketStreams : defaultCricketStreams);
      const title = titleParam || series?.name || (comp ? `${comp.name} Live` : 'Cricket Live');
      return {
        title,
        backTo: comp ? `/cricket?competition=${encodeURIComponent(comp.id)}` : '/cricket',
        backLabel: 'Back to cricket',
        sources: normalizeSources(base),
        mode: 'cricket' as const,
        subtitle: comp?.name,
      };
    }

    // default: F1
    const session = live ?? current;
    const meta = session ? getSessionMeta(session.session_name, session.session_type) : null;
    return {
      title: titleParam || (meta ? `${meta.label} Live` : 'F1 Live'),
      backTo: '/f1',
      backLabel: 'Back to F1',
      sources: normalizeSources(f1Servers),
      mode: 'f1' as const,
      subtitle: session ? (session.circuit_short_name || session.location) : undefined,
    };
  }, [customSrc, titleParam, sport, leagueId, competitionId, matchId, live, current]);

  useDocumentTitle(context.title);

  const storageKey = `${STORAGE_KEY}_${context.mode}_${leagueId || competitionId || 'default'}`;

  const [active, setActive] = useState<Source>(() => {
    const fallback = context.sources[0]!;
    if (typeof localStorage === 'undefined') return fallback;
    const saved = localStorage.getItem(storageKey);
    return context.sources.find((s) => s.id === saved) ?? fallback;
  });

  // When context/sources change (navigation), reset active.
  useEffect(() => {
    const fallback = context.sources[0];
    if (!fallback) return;
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(storageKey) : null;
    setActive(context.sources.find((s) => s.id === saved) ?? fallback);
  }, [storageKey, context.sources]);

  const [loading, setLoading] = useState(true);
  const [stalled, setStalled] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showServers, setShowServers] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [health, setHealth] = useState<Record<string, Health>>({});

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const directVideo = isDirectVideoUrl(active.url);

  const probe = useCallback(async (servers: Source[]) => {
    setHealth(Object.fromEntries(servers.map((s) => [s.id, 'checking' as Health])));
    await Promise.all(
      servers.map(async (server) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT);
        let result: Health = 'unreachable';
        try {
          await fetch(server.url, { mode: 'no-cors', signal: controller.signal, cache: 'no-store' });
          result = 'reachable';
        } catch {
          result = 'unreachable';
        } finally {
          clearTimeout(timer);
        }
        setHealth((prev) => ({ ...prev, [server.id]: result }));
      }),
    );
  }, []);

  useEffect(() => {
    void probe(context.sources);
  }, [probe, context.sources]);

  const onlineCount = useMemo(() => Object.values(health).filter((h) => h === 'reachable').length, [health]);

  const selectServer = useCallback((server: Source) => {
    setActive(server);
    setLoading(true);
    setStalled(false);
    setShowServers(false);
    try { localStorage.setItem(storageKey, server.id); } catch { /* private mode */ }
    setToast(`Switched to ${server.name}`);
  }, [storageKey]);

  const goToNextServer = useCallback(() => {
    const index = context.sources.findIndex((s) => s.id === active.id);
    const nextServer = context.sources[(index + 1) % context.sources.length];
    if (nextServer) selectServer(nextServer);
  }, [active.id, context.sources, selectServer]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    if (controlsTimer.current) clearTimeout(controlsTimer.current);
    controlsTimer.current = setTimeout(() => setShowControls(false), CONTROLS_TIMEOUT);
  }, []);

  useEffect(() => {
    setLoading(true);
    setStalled(false);
    if (loadTimer.current) clearTimeout(loadTimer.current);
    loadTimer.current = setTimeout(() => setStalled(true), LOAD_TIMEOUT);
    return () => { if (loadTimer.current) clearTimeout(loadTimer.current); };
  }, [active.id]);

  useEffect(() => () => {
    if (controlsTimer.current) clearTimeout(controlsTimer.current);
    if (loadTimer.current) clearTimeout(loadTimer.current);
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else {
      void document.documentElement.requestFullscreen().catch(() => {
        showToast('Fullscreen blocked by the browser');
      });
    }
  }, [showToast]);

  const requestPiP = useCallback(() => {
    const direct = videoRef.current;
    if (direct) {
      if (!document.pictureInPictureEnabled) {
        showToast('Picture-in-picture is not supported in this browser');
        return;
      }
      void direct.requestPictureInPicture().catch(() => { showToast('PiP was refused for this stream'); });
      return;
    }

    const iframe = iframeRef.current;
    if (!iframe) return;
    try {
      const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
      const video = doc?.querySelector('video');
      if (!video) throw new Error('no video');
      if (!document.pictureInPictureEnabled) throw new Error('unsupported');
      void video.requestPictureInPicture().catch(() => { showToast('PiP refused by the stream host'); });
    } catch {
      showToast('PiP unavailable — the stream host is cross-origin');
    }
  }, [showToast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.key.toLowerCase()) {
        case 's': setShowServers(true); break;
        case 'h': setShowHelp((v) => !v); break;
        case 'f': toggleFullscreen(); break;
        case 'p': requestPiP(); break;
        case 'n': goToNextServer(); break;
        default: return;
      }
      resetControlsTimer();
    };
    const onMouseMove = () => resetControlsTimer();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousemove', onMouseMove);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [goToNextServer, requestPiP, resetControlsTimer, toggleFullscreen]);

  const session = live ?? current;
  const sessionMeta = session ? getSessionMeta(session.session_name, session.session_type) : null;
  const isF1 = context.mode === 'f1';

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-ink-950">
      {directVideo ? (
        <video
          ref={videoRef}
          key={active.id + active.url}
          src={active.url}
          controls
          autoPlay
          playsInline
          className={cn('absolute inset-0 size-full bg-black transition-opacity duration-500', loading || stalled ? 'opacity-0' : 'opacity-100')}
          onLoadedData={() => {
            setLoading(false);
            setStalled(false);
            if (loadTimer.current) clearTimeout(loadTimer.current);
          }}
          onCanPlay={() => {
            setLoading(false);
            setStalled(false);
            if (loadTimer.current) clearTimeout(loadTimer.current);
          }}
          onError={() => {
            setLoading(false);
            setStalled(true);
            if (loadTimer.current) clearTimeout(loadTimer.current);
          }}
        />
      ) : (
        <iframe
          ref={iframeRef}
          key={active.id + active.url}
          src={active.url}
          title={`${active.name} stream`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          onLoad={() => {
            setLoading(false);
            setStalled(false);
            if (loadTimer.current) clearTimeout(loadTimer.current);
          }}
          className={cn('absolute inset-0 size-full border-0 transition-opacity duration-500', loading || stalled ? 'opacity-0' : 'opacity-100')}
        />
      )}

      <span aria-hidden className={cn('pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-ink-950/70 to-transparent transition-opacity duration-400', showControls ? 'opacity-100' : 'opacity-0')} />
      <span aria-hidden className={cn('pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-ink-950/75 to-transparent transition-opacity duration-400', showControls ? 'opacity-100' : 'opacity-0')} />

      {loading && !stalled && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 bg-ink-950">
          <span aria-hidden className="size-12 animate-spin rounded-full border-[3px] border-f1-red/20 border-t-f1-red" />
          <div className="text-center">
            <p className="font-display text-sm font-bold tracking-[0.1em] text-mist-200 uppercase">Connecting</p>
            <p className="mt-1.5 font-mono text-[11px] text-mist-500">{active.name}</p>
          </div>
        </div>
      )}

      {stalled && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-ink-950 px-6 text-center">
          <p className="eyebrow text-sodium">Stream error</p>
          <div>
            <p className="font-display text-base font-bold text-mist-50">{active.name} isn't responding</p>
            <p className="mx-auto mt-2 max-w-sm text-[12.5px] leading-relaxed text-mist-400">
              This source took too long to start. Public stream hosts can be unreliable — try another source or paste a custom stream URL.
            </p>
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
            <ControlButton onClick={goToNextServer} label="Next source" primary />
            <ControlButton onClick={() => setShowServers(true)} label="All sources" />
            <ControlButton onClick={() => selectServer(active)} label="Retry" />
          </div>
        </div>
      )}

      {toast && (
        <div role="status" className="animate-slide-down pointer-events-none fixed top-5 left-1/2 z-60 -translate-x-1/2 rounded-xs border border-line/12 bg-ink-900/95 px-3.5 py-2 font-mono text-[11px] text-mist-100">
          {toast}
        </div>
      )}

      <div className={cn('pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-3 p-3 transition-opacity duration-400 sm:p-4', showControls ? 'opacity-100' : 'opacity-0')}>
        <div className="pointer-events-auto flex items-center gap-2">
          <OverlayLink to={context.backTo} label={context.backLabel} />
          <div className="flex items-center gap-2.5 rounded-xs border border-line/10 bg-ink-900/80 px-3 py-1.5">
            {isF1 && session && sessionMeta && isRaceSession(session.session_name, session.session_type) && <LiveDot label="On air" />}
            <span className="min-w-0">
              <span className="block truncate text-[11.5px] leading-tight font-semibold text-mist-100">{context.title}</span>
              <span className="block truncate font-mono text-[9.5px] text-mist-500">
                {context.subtitle || (isF1 && session ? (session.circuit_short_name || session.location) : 'Playzet Stream')}
              </span>
            </span>
          </div>
          {isF1 && !session && next && (
            <div className="hidden rounded-xs border border-line/10 bg-ink-900/80 px-3 py-1.5 sm:block">
              <span className="font-mono text-[9.5px] text-mist-500">Up next</span>
              <span className="ml-2 text-[11.5px] font-semibold text-mist-200">{getSessionMeta(next.session_name, next.session_type).label}</span>
            </div>
          )}
        </div>
      </div>

      <div onMouseMove={resetControlsTimer} className={cn('absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-3 bg-linear-to-t from-ink-950/90 to-transparent p-3 pt-12 transition-opacity duration-400 sm:p-4 sm:pt-16', showControls ? 'opacity-100' : 'pointer-events-none opacity-0')}>
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="hidden sm:block">
            <p className="font-mono text-[9px] tracking-[0.18em] text-mist-600 uppercase">Stream source</p>
            <p className="text-[12px] font-semibold text-mist-200">{active.name}</p>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <OverlayButton label="Next" onClick={goToNextServer} aria-label="Next source" title="Next source (N)" />
          <OverlayButton label="PiP" onClick={requestPiP} aria-label="Picture in picture" title="Picture-in-picture (P)" />
          <OverlayButton label="Full" onClick={toggleFullscreen} aria-label="Fullscreen" title="Fullscreen (F)" />
          <OverlayButton label="Keys" onClick={() => setShowHelp(true)} aria-label="Keyboard shortcuts" title="Shortcuts (H)" />
          <button
            type="button"
            onClick={() => setShowServers(true)}
            className="inline-flex h-9 items-center gap-2 rounded-xs border border-line/12 bg-ink-900/85 px-3 font-mono text-[10.5px] font-semibold tracking-[0.08em] text-mist-100 uppercase transition-colors hover:border-line/25 hover:bg-ink-850/90"
            title="Switch source (S)"
          >
            <span className="text-f1-red">●</span>
            <span className="hidden sm:inline">{active.name}</span>
            <span className="sm:hidden">Sources</span>
            {onlineCount > 0 && (
              <span className="inline-flex items-center rounded-xs bg-turf/12 px-1.5 py-0.5 text-[9px] text-turf">{onlineCount}</span>
            )}
          </button>
        </div>
      </div>

      <MorphingDialog
        open={showServers}
        onClose={() => setShowServers(false)}
        title="Select a source"
        description={onlineCount > 0 ? `${onlineCount} of ${context.sources.length} responding right now.` : 'Public stream sources are checked for reachability, not for picture quality.'}
        className="max-w-xl"
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {context.sources.map((server) => {
            const state = health[server.id] ?? 'checking';
            const isActive = server.id === active.id;
            return (
              <button
                key={server.id}
                type="button"
                onClick={() => selectServer(server)}
                aria-pressed={isActive}
                className={cn(
                  'group relative flex flex-col items-center gap-2 rounded-sm border px-3 py-4 transition-colors',
                  isActive ? 'border-f1-red/45 bg-f1-red/10' : 'border-line/8 bg-veil/[0.02] hover:border-line/20 hover:bg-veil/[0.05]',
                )}
              >
                <span className="flex items-center gap-2">
                  <span aria-hidden className={cn('size-2.5 rounded-full', state === 'reachable' && 'bg-turf', state === 'unreachable' && 'bg-f1-red', state === 'checking' && 'animate-pulse bg-mist-500')} />
                  <span className="text-[11.5px] font-semibold text-mist-100">{server.name}</span>
                </span>
                <span className={cn('font-mono text-[9px] tracking-[0.08em] uppercase', state === 'reachable' && 'text-turf', state === 'unreachable' && 'text-f1-red-bright', state === 'checking' && 'text-mist-600')}>{state}</span>
                {server.note && <span className="text-[9px] text-mist-500">{server.note}</span>}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <button type="button" onClick={() => void probe(context.sources)} className="inline-flex items-center font-mono text-[10px] tracking-[0.08em] text-mist-500 uppercase transition-colors hover:text-mist-200">
            Re-check all sources
          </button>
          <p className="text-[10px] text-mist-500">Tip: open /stream?src=YOUR_URL for a custom stream.</p>
        </div>
      </MorphingDialog>

      <MorphingDialog open={showHelp} onClose={() => setShowHelp(false)} title="Keyboard shortcuts" className="max-w-sm">
        <dl className="flex flex-col gap-2.5">
          {[
            { key: 'S', desc: 'Open the source picker' },
            { key: 'N', desc: 'Jump to the next source' },
            { key: 'F', desc: 'Toggle fullscreen' },
            { key: 'P', desc: 'Request picture-in-picture' },
            { key: 'H', desc: 'Toggle this panel' },
            { key: 'Esc', desc: 'Close a panel' },
          ].map(({ key, desc }) => (
            <div key={key} className="flex items-center gap-3">
              <dt>
                <kbd className="num inline-flex h-6 min-w-8 items-center justify-center rounded-xs border border-f1-red/30 bg-f1-red/10 px-1.5 font-mono text-[10px] font-bold text-f1-red-bright">{key}</kbd>
              </dt>
              <dd className="text-[12.5px] text-mist-300">{desc}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 border-t border-line/[0.06] pt-3 text-[11px] leading-relaxed text-mist-500">
          Picture-in-picture needs permission from the stream host's own player. If it refuses, use your browser's own picture-in-picture on the video.
        </p>
      </MorphingDialog>
    </div>
  );
}

/* ---------------------------------------------------------------------- */

function OverlayButton({ label, className, ...rest }: { label: string } & Omit<ComponentProps<'button'>, 'children'>) {
  return (
    <button
      type="button"
      className={cn('inline-flex h-9 items-center justify-center rounded-xs border border-line/12 bg-ink-900/85 px-3 font-mono text-[10.5px] font-semibold tracking-[0.06em] text-mist-100 uppercase transition-colors hover:border-line/25 hover:bg-ink-850/90', className)}
      {...rest}
    >
      {label}
    </button>
  );
}

function OverlayLink({ to, label, className }: { to: string; label: string; className?: string }) {
  return (
    <Link
      to={to}
      aria-label={label}
      title={label}
      className={cn('inline-flex h-9 items-center justify-center rounded-xs border border-line/12 bg-ink-900/85 px-3 font-mono text-[10.5px] font-semibold tracking-[0.06em] text-mist-100 uppercase transition-colors hover:border-line/25 hover:bg-ink-850/90', className)}
    >
      Back
    </Link>
  );
}

function ControlButton({ label, primary, ...rest }: { label: string; primary?: boolean } & Omit<ComponentProps<'button'>, 'children'>) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-xs border px-3 font-mono text-[10.5px] font-semibold tracking-[0.06em] uppercase transition-colors',
        primary ? 'border-f1-red/50 bg-f1-red/20 text-mist-50 hover:bg-f1-red/30' : 'border-line/12 bg-ink-900/85 text-mist-100 hover:border-line/25 hover:bg-ink-850/90',
      )}
      {...rest}
    >
      {label}
    </button>
  );
}
