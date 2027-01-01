import { useState } from 'react';
import { ExternalLink, Maximize2, Play, Radio, Shield, Tv } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PageContainer } from '../components/ui/PageHeader';
import { Panel, PanelTitle } from '../components/ui/Panel';
import { liveNetworkSources, liveSportsSourceNote, liveStreamSections } from '../data/liveStreams';
import { cn } from '../lib/cn';

function streamHref(name: string, url: string): string {
  const p = new URLSearchParams();
  p.set('src', url);
  p.set('title', name);
  p.set('sport', 'live');
  return `/stream?${p.toString()}`;
}

function isDirectVideoUrl(url: string): boolean {
  try {
    const path = new URL(url).pathname.toLowerCase();
    return /\.(m3u8|mp4|webm|ogg)$/.test(path);
  } catch {
    return /\.(m3u8|mp4|webm|ogg)(\?|#|$)/i.test(url);
  }
}

export default function LiveSports() {
  useDocumentTitle('Live Sports');
  const [activeId, setActiveId] = useState(liveNetworkSources[0]?.id ?? '');
  const [playerKey, setPlayerKey] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [customUrl, setCustomUrl] = useState('');
  const [customActive, setCustomActive] = useState<{name:string; url:string} | null>(null);
  const selected = liveNetworkSources.find((s) => s.id === activeId) ?? liveNetworkSources[0];
  const active = customActive ?? selected;

  const select = (id: string) => {
    setActiveId(id);
    setCustomActive(null);
    setLoaded(false);
    setPlayerKey((k) => k + 1);
  };

  const playCustom = () => {
    const url = customUrl.trim();
    if (!url) return;
    try {
      const parsed = new URL(url);
      if (!['http:', 'https:'].includes(parsed.protocol)) return;
    } catch { return; }
    setCustomActive({ name: 'Custom embed', url: customUrl.trim() });
    setLoaded(false);
    setPlayerKey((k) => k + 1);
  };

  return (
    <PageContainer className="pt-4 sm:pt-6 lg:pt-8">
      <div className="mb-6">
        <p className="eyebrow mb-2">Playzet Sports</p>
        <h1 className="font-display text-[clamp(2rem,5vw,3.6rem)] leading-[0.92] font-black tracking-[-0.05em] text-mist-50">
          Live sports streams
        </h1>
        <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-mist-400">
          Watch live sports from around the world. Pick a network and play it right here — or open it in the full player.
        </p>
      </div>

      <section className="relative overflow-hidden rounded-2xl border border-line/12 bg-ink-850/90 p-5 shadow-[var(--shadow-lift)] sm:p-7">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_260px_at_10%_0%,rgba(184,245,0,0.16),transparent_65%),radial-gradient(500px_240px_at_90%_10%,rgba(255,59,47,0.12),transparent_60%)]"
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-f1-red/15 text-f1-red-bright shadow-lg">
              <Radio className="size-6" />
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-mist-400 uppercase">Live networks · Multi-sport</p>
              <h2 className="mt-1 font-display text-3xl font-black tracking-[-0.04em] text-mist-50 sm:text-4xl">
                Never miss a game.
              </h2>
              <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-mist-400">
                These hubs cover football, basketball, combat sports, motorsports, and more. If one source is down or geo-blocked, switch to another.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 self-start">
            <span className="inline-flex items-center gap-2 rounded-full border border-line/12 bg-ink-900/40 px-3 py-2 font-mono text-[10px] tracking-[0.1em] text-mist-300 uppercase">
              <Tv className="size-3.5 text-f1-red-bright" />
              {liveNetworkSources.length} live networks
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-line/12 bg-ink-900/40 px-3 py-2 font-mono text-[10px] tracking-[0.1em] text-mist-300 uppercase">
              <Shield className="size-3.5 text-telemetry" />
              Use an ad blocker
            </span>
          </div>
        </div>
      </section>

      {/* Embedded player */}
      <section className="mt-4">
        <Panel flush className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-line/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="min-w-0">
              <PanelTitle eyebrow="Now playing" title={active?.name ?? 'Live stream'} />
              <p className="mt-1 truncate font-mono text-[10px] text-mist-500">{active?.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {active && (
                <a
                  href={active.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 rounded-full border border-line/12 px-3 py-2 text-[10px] font-semibold tracking-[0.06em] text-mist-300 uppercase transition-all hover:border-line/25 hover:text-mist-50"
                >
                  <ExternalLink className="size-3.5" />
                  Open site
                </a>
              )}
              {active && (
                <Link
                  to={streamHref(active.name, active.url)}
                  className="inline-flex items-center gap-2 rounded-full bg-mist-50 px-3.5 py-2 text-[10px] font-semibold tracking-[0.06em] text-ink-950 uppercase transition-all hover:bg-mist-100"
                >
                  <Maximize2 className="size-3.5" />
                  Full player
                </Link>
              )}
            </div>
          </div>

          <div className="relative aspect-video w-full bg-ink-950">
            {!loaded && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-ink-950">
                <span aria-hidden className="size-10 animate-spin rounded-full border-[3px] border-f1-red/20 border-t-f1-red" />
                <div className="text-center">
                  <p className="font-display text-sm font-bold tracking-[0.1em] text-mist-200 uppercase">Loading player</p>
                  <p className="mt-1.5 font-mono text-[11px] text-mist-500">{active?.name}</p>
                </div>
              </div>
            )}
            {active && isDirectVideoUrl(active.url) ? (
              <video
                key={`${customActive ? 'custom' : selected?.id}-${playerKey}`}
                src={active.url}
                controls
                autoPlay
                playsInline
                className={cn('absolute inset-0 size-full bg-black transition-opacity duration-500', loaded ? 'opacity-100' : 'opacity-0')}
                onLoadedData={() => setLoaded(true)}
                onCanPlay={() => setLoaded(true)}
                onError={() => setLoaded(true)}
              />
            ) : active ? (
              <iframe
                key={`${customActive ? 'custom' : selected?.id}-${playerKey}`}
                src={active.url}
                title={`${active.name} player`}
                className={cn('absolute inset-0 size-full border-0 transition-opacity duration-500', loaded ? 'opacity-100' : 'opacity-0')}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="no-referrer"
                onLoad={() => setLoaded(true)}
              />
            ) : null}
          </div>

          <div className="border-t border-line/[0.06] px-5 py-4 sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <label className="min-w-0 flex-1">
                <span className="mb-1.5 block font-mono text-[9.5px] tracking-[0.14em] text-mist-500 uppercase">Custom embed / stream URL</span>
                <input
                  type="url"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') playCustom(); }}
                  placeholder="https://... (embed player or m3u8/mp4)"
                  className="h-10 w-full rounded-lg border border-line/12 bg-ink-900/50 px-3 text-[12px] text-mist-100 outline-none transition-colors placeholder:text-mist-600 focus:border-f1-red/35"
                />
              </label>
              <button
                type="button"
                onClick={playCustom}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-mist-50 px-4 text-[10px] font-semibold tracking-[0.06em] text-ink-950 uppercase transition-all hover:bg-mist-100"
              >
                <Play className="size-3.5" />
                Play embed
              </button>
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-mist-500">
              {liveSportsSourceNote} Some network homepages block embedding; paste a direct embed/player URL above for the most reliable result.
            </p>
          </div>
        </Panel>
      </section>

      {/* Source picker */}
      <section className="mt-4">
        <Panel flush className="overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-line/[0.06] px-5 py-4 sm:px-6">
            <PanelTitle eyebrow="Main event" title="Live networks" />
            <span className="font-mono text-[10px] tracking-[0.12em] text-mist-500 uppercase">Select a source to embed</span>
          </div>
          <div className="grid gap-px bg-line/[0.05] sm:grid-cols-2 xl:grid-cols-3">
            {liveNetworkSources.map((source) => {
              const isActive = !customActive && source.id === selected?.id;
              return (
                <button
                  key={source.id}
                  type="button"
                  onClick={() => select(source.id)}
                  className={cn(
                    'group flex items-center gap-4 px-5 py-4 text-left transition-colors sm:px-6',
                    isActive ? 'bg-f1-red/[0.08]' : 'bg-ink-850 hover:bg-ink-800/80',
                  )}
                >
                  <span className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors',
                    isActive ? 'border-f1-red/40 bg-f1-red/15 text-f1-red-bright' : 'border-line/10 text-mist-400 group-hover:border-line/25 group-hover:text-mist-100',
                  )}>
                    <Play className={cn('size-3.5', isActive ? 'fill-current' : 'ml-0.5')} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={cn('truncate text-[14px] font-semibold', isActive ? 'text-mist-50' : 'text-mist-100 group-hover:text-mist-50')}>
                        {source.name}
                      </span>
                      {source.quality && (
                        <span className="shrink-0 rounded-full border border-line/10 bg-veil/5 px-2 py-0.5 font-mono text-[9px] tracking-[0.08em] text-mist-400 uppercase">
                          {source.quality}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 truncate font-mono text-[10px] text-mist-500">{source.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</p>
                  </div>
                  {isActive && <span className="shrink-0 font-mono text-[9px] tracking-[0.1em] text-f1-red-bright uppercase">Playing</span>}
                </button>
              );
            })}
          </div>
        </Panel>
      </section>

      {/* Directory sections */}
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        {liveStreamSections.map((section) => (
          <Panel key={section.id} flush className="overflow-hidden">
            <div className="border-b border-line/[0.06] px-5 py-4 sm:px-6">
              <PanelTitle eyebrow="Directory" title={section.title} />
              <p className="mt-2 text-[12px] leading-relaxed text-mist-400">{section.description}</p>
            </div>
            <div className="divide-y divide-line/[0.05]">
              {section.links.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-veil/[0.03] sm:px-6"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-semibold text-mist-100 group-hover:text-mist-50">{link.name}</span>
                      {link.tag && (
                        <span className="rounded-full bg-veil/6 px-2 py-0.5 font-mono text-[9px] tracking-[0.08em] text-mist-500 uppercase">
                          {link.tag}
                        </span>
                      )}
                    </div>
                    {link.note && <p className="mt-0.5 text-[11px] text-mist-500">{link.note}</p>}
                  </div>
                  <ExternalLink className="size-3.5 shrink-0 text-mist-500 transition-colors group-hover:text-mist-200" />
                </a>
              ))}
            </div>
          </Panel>
        ))}
      </div>

      <p className="mt-4 px-1 text-[10px] leading-relaxed text-mist-600">
        Tip: for a smoother experience use a system-wide ad blocker. If a site is blocked by your ISP, a VPN may help. Playzet does not host streams — it embeds third-party sources.
      </p>
    </PageContainer>
  );
}
