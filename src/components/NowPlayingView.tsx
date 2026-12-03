import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Heart,
  Loader2,
  MoreVertical,
  Music,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { AppStrings } from '../i18n/translations';
import { formatDurationMs } from '../services/lrcParser';
import { LyricLine, LyricsFilterMode, RepeatMode, Song } from '../types/music';
import { GlassThemePalette, Music26Icon } from './themes';

interface NowPlayingViewProps {
  song: Song;
  isPlaying: boolean;
  positionMs: number;
  durationMs: number;
  shuffle: boolean;
  repeat: RepeatMode;
  isFavorite: boolean;
  tilt8DEnabled: boolean;
  lyrics: LyricLine[];
  lyricsLoading: boolean;
  lyricsFromCache: boolean;
  lyricsSource: 'synced' | 'embedded' | 'plain' | 'none';
  lyricsFilter: LyricsFilterMode;
  strings: AppStrings;
  palette: GlassThemePalette;
  onSelectLyricsFilter: (mode: LyricsFilterMode) => void;
  onCollapse: () => void;
  onOpenMenu: () => void;
  onSeek: (ms: number) => void;
  onTogglePlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onToggleFavorite: () => void;
}

export const NowPlayingView: React.FC<NowPlayingViewProps> = ({
  song,
  isPlaying,
  positionMs,
  durationMs,
  shuffle,
  repeat,
  isFavorite,
  tilt8DEnabled,
  lyrics,
  lyricsLoading,
  lyricsFromCache,
  lyricsSource,
  lyricsFilter,
  strings,
  palette,
  onSelectLyricsFilter,
  onCollapse,
  onOpenMenu,
  onSeek,
  onTogglePlayPause,
  onPrev,
  onNext,
  onToggleShuffle,
  onCycleRepeat,
  onToggleFavorite,
}) => {
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [isDraggingSeek, setIsDraggingSeek] = useState(false);
  const [seekPreviewMs, setSeekPreviewMs] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLButtonElement | null>(null);
  const pointerDragging = useRef(false);
  const baseOrientation = useRef<{ beta: number; gamma: number } | null>(null);

  // Mobile gyroscope tilt listener (DeviceOrientationEvent)
  useEffect(() => {
    if (!tilt8DEnabled) {
      setTilt({ rx: 0, ry: 0 });
      baseOrientation.current = null;
      return;
    }

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (pointerDragging.current) return;
      if (e.beta === null || e.gamma === null) return;

      if (!baseOrientation.current) {
        baseOrientation.current = { beta: e.beta, gamma: e.gamma };
      }

      const dBeta = e.beta - baseOrientation.current.beta;
      const dGamma = e.gamma - baseOrientation.current.gamma;
      const targetRx = Math.max(-12, Math.min(12, -dBeta * 0.35));
      const targetRy = Math.max(-12, Math.min(12, dGamma * 0.35));
      setTilt((prev) => ({
        rx: prev.rx + (targetRx - prev.rx) * 0.2,
        ry: prev.ry + (targetRy - prev.ry) * 0.2,
      }));
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [tilt8DEnabled]);

  const activeIndex = useMemo(() => {
    let found = -1;
    for (let i = 0; i < lyrics.length; i++) {
      const ts = lyrics[i].timestampMs;
      if (ts !== null && ts <= positionMs) {
        found = i;
      }
    }
    return found;
  }, [lyrics, positionMs]);

  useEffect(() => {
    if (activeLineRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeIndex]);

  const effectiveDuration = Math.max(1, durationMs || song.durationMs || 1);
  const displayedPos = isDraggingSeek ? seekPreviewMs : positionMs;

  const glassClass = palette.isLight ? 'liquid-glass-light' : 'liquid-glass';

  return (
    <div className="h-full w-full flex flex-col px-4 pt-3 pb-5 max-w-md mx-auto select-none">
      {/* Top Bar: Collapse + Compact 48x48px spinning vinyl disc + Title/Artist + Menu */}
      <header className="flex items-center gap-3 py-1.5 shrink-0">
        <button
          onClick={onCollapse}
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border transition-transform active:scale-95 ${glassClass}`}
          style={{
            backgroundColor: palette.glassBg,
            borderColor: palette.borderColor,
            color: palette.textPrimary,
          }}
          aria-label="Back"
        >
          <ChevronDown className="w-5 h-5" />
        </button>

        {/* Compact 48x48px spinning vinyl disc */}
        <div
          className={`w-12 h-12 rounded-full bg-zinc-950 border border-white/25 flex items-center justify-center shrink-0 relative overflow-hidden ${
            isPlaying ? 'animate-vinyl-spin' : ''
          }`}
        >
          {song.albumArtUrl ? (
            <img
              src={song.albumArtUrl}
              alt={song.album}
              className="w-7 h-7 rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <Music26Icon size={26} />
          )}
          <div className="absolute w-2 h-2 rounded-full bg-black border border-white/40" />
        </div>

        <div className="min-w-0 flex-1">
          <h2
            className="text-[15px] font-bold truncate"
            style={{ color: palette.textPrimary }}
          >
            {song.title}
          </h2>
          <p
            className="text-xs truncate"
            style={{ color: palette.textSecondary }}
          >
            {song.artist}
          </p>
        </div>

        <button
          onClick={onOpenMenu}
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border transition-transform active:scale-95 ${glassClass}`}
          style={{
            backgroundColor: palette.glassBg,
            borderColor: palette.borderColor,
            color: palette.textPrimary,
          }}
          aria-label="Menu"
        >
          <MoreVertical className="w-5 h-5" />
        </button>
      </header>

      {/* Center Stage: 8D Liquid Glass Spatial Lyrics Window */}
      <div
        ref={stageRef}
        className="flex-1 my-3 min-h-0 relative"
        style={{ perspective: '1000px' }}
        onPointerMove={(e) => {
          if (!tilt8DEnabled) return;
          if (e.pointerType === 'touch' && e.buttons === 0) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          pointerDragging.current = true;
          setTilt({
            rx: Math.max(-14, Math.min(14, -ny * 20)),
            ry: Math.max(-14, Math.min(14, nx * 20)),
          });
        }}
        onPointerUp={() => {
          pointerDragging.current = false;
          setTilt({ rx: 0, ry: 0 });
        }}
        onPointerLeave={() => {
          pointerDragging.current = false;
          setTilt({ rx: 0, ry: 0 });
        }}
      >
        <div
          className={`w-full h-full rounded-[28px] border relative overflow-hidden flex flex-col p-3.5 transition-transform duration-150 ease-out ${glassClass}`}
          style={{
            backgroundColor: palette.glassBg,
            borderColor: palette.borderColor,
            transformStyle: 'preserve-3d',
            transform: tilt8DEnabled
              ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
              : 'none',
          }}
        >
          {/* Layered 8D Ambient Parallax Rings & Light Refraction */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]"
          >
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full border transition-transform duration-150"
              style={{
                borderColor: `${palette.accent}26`,
                transform: `translate3d(${-tilt.ry * 1.8}px, ${tilt.rx * 1.8}px, -24px)`,
              }}
            />
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-44 h-44 rounded-full border transition-transform duration-150"
              style={{
                borderColor: 'rgba(255,255,255,0.08)',
                transform: `translate3d(${-tilt.ry * 3.0}px, ${tilt.rx * 3.0}px, -12px)`,
              }}
            />
            <div
              className="absolute inset-0 transition-opacity duration-200"
              style={{
                background: `radial-gradient(circle at ${50 + tilt.ry * 2.4}% ${
                  18 - tilt.rx * 2.2
                }%, rgba(255,255,255,0.16), transparent 62%)`,
              }}
            />
          </div>

          {/* Lyrics Layer Filter Pills */}
          <div
            className="relative z-10 grid grid-cols-3 gap-1 p-1 rounded-2xl mb-2.5 shrink-0"
            style={{
              backgroundColor: palette.isLight
                ? 'rgba(15, 23, 42, 0.06)'
                : 'rgba(0, 0, 0, 0.25)',
            }}
          >
            {(
              [
                ['ALL', strings.lyricsTabAll],
                ['PRON_TRANS', strings.lyricsTabPronTrans],
                ['ORIGINAL', strings.lyricsTabOriginal],
              ] as [LyricsFilterMode, string][]
            ).map(([mode, label]) => {
              const active = lyricsFilter === mode;
              return (
                <button
                  key={mode}
                  onClick={() => onSelectLyricsFilter(mode)}
                  className="py-1.5 px-1.5 rounded-xl text-[11px] font-semibold truncate transition-colors"
                  style={{
                    backgroundColor: active ? palette.accent : 'transparent',
                    color: active ? '#FFFFFF' : palette.textSecondary,
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Subtle status caption when cached or synced */}
          {!lyricsLoading && lyrics.length > 0 && (
            <div
              className="relative z-10 text-[11px] px-1 pb-2 flex items-center justify-between shrink-0"
              style={{ color: palette.textSecondary }}
            >
              <span>
                {lyricsFromCache
                  ? strings.lyricsOfflineCached
                  : lyricsSource === 'synced'
                  ? strings.lyricsSourceSynced
                  : ''}
              </span>
            </div>
          )}

          {/* Scrollable 3-Layer Synchronized Lyrics */}
          <div
            className="relative z-10 flex-1 overflow-y-auto no-scrollbar space-y-2.5 pr-0.5"
            style={{ transform: 'translateZ(18px)' }}
          >
            {lyricsLoading ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 gap-3">
                <Loader2
                  className="w-8 h-8 animate-spin"
                  style={{ color: palette.accent }}
                />
                <p
                  className="text-xs leading-relaxed max-w-[240px]"
                  style={{ color: palette.textSecondary }}
                >
                  {strings.fetchingLyrics}
                </p>
              </div>
            ) : lyrics.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-5 gap-3">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: `${palette.accent}22` }}
                >
                  <Music className="w-7 h-7" style={{ color: palette.accent }} />
                </div>
                <p
                  className="text-sm font-semibold"
                  style={{ color: palette.textPrimary }}
                >
                  {song.title}
                </p>
                <p
                  className="text-xs leading-relaxed max-w-[250px]"
                  style={{ color: palette.textSecondary }}
                >
                  {strings.lyricsNotFound}
                </p>
              </div>
            ) : (
              lyrics.map((line, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={line.id}
                    ref={isActive ? activeLineRef : undefined}
                    onClick={() => {
                      if (line.timestampMs !== null) {
                        onSeek(line.timestampMs);
                      }
                    }}
                    className="w-full text-left rounded-2xl px-3.5 py-2.5 border transition-all duration-200"
                    style={{
                      backgroundColor: isActive
                        ? `${palette.accent}26`
                        : palette.isLight
                        ? 'rgba(255,255,255,0.45)'
                        : 'rgba(255,255,255,0.04)',
                      borderColor: isActive
                        ? `${palette.accent}88`
                        : 'rgba(255,255,255,0.08)',
                    }}
                  >
                    {lyricsFilter !== 'PRON_TRANS' && (
                      <div>
                        <span
                          className="block text-[10px] font-semibold"
                          style={{ color: palette.textSecondary }}
                        >
                          {strings.layerOriginal}
                        </span>
                        <span
                          className={`block leading-snug ${
                            isActive ? 'text-[16px] font-bold' : 'text-[14px] font-medium'
                          }`}
                          style={{ color: palette.textPrimary }}
                        >
                          {line.original}
                        </span>
                      </div>
                    )}

                    {lyricsFilter !== 'ORIGINAL' && line.pronunciation && (
                      <div className={lyricsFilter === 'ALL' ? 'mt-1.5' : ''}>
                        <span
                          className="block text-[10px] font-semibold"
                          style={{ color: palette.accent }}
                        >
                          {strings.layerPronunciation}
                        </span>
                        <span
                          className="block text-[13px] font-medium leading-snug"
                          style={{
                            color: isActive
                              ? palette.textPrimary
                              : palette.textSecondary,
                          }}
                        >
                          {line.pronunciation}
                        </span>
                      </div>
                    )}

                    {lyricsFilter !== 'ORIGINAL' && line.translation && (
                      <div className="mt-1.5">
                        <span
                          className="block text-[10px] font-semibold"
                          style={{ color: palette.textSecondary }}
                        >
                          {strings.layerTranslation}
                        </span>
                        <span
                          className="block text-[13px] leading-snug"
                          style={{ color: palette.textSecondary }}
                        >
                          {line.translation}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Bottom Seek Bar + Transport Controls */}
      <div className="shrink-0 space-y-2.5">
        <div>
          <input
            type="range"
            min={0}
            max={effectiveDuration}
            value={Math.min(displayedPos, effectiveDuration)}
            onPointerDown={() => {
              setIsDraggingSeek(true);
              setSeekPreviewMs(positionMs);
            }}
            onChange={(e) => setSeekPreviewMs(Number(e.target.value))}
            onPointerUp={(e) => {
              const targetMs = Number((e.target as HTMLInputElement).value);
              setIsDraggingSeek(false);
              onSeek(targetMs);
            }}
            className="w-full h-1.5 rounded-full cursor-pointer"
            style={{ accentColor: palette.accent }}
          />
          <div
            className="flex justify-between text-xs mt-1 tabular-nums"
            style={{ color: palette.textSecondary }}
          >
            <span>{formatDurationMs(displayedPos)}</span>
            <span>{formatDurationMs(durationMs || song.durationMs)}</span>
          </div>
        </div>

        <div
          className={`rounded-[28px] px-3 py-2.5 border flex items-center justify-between ${glassClass}`}
          style={{
            backgroundColor: palette.glassElevatedBg,
            borderColor: palette.borderColor,
          }}
        >
          <button
            onClick={onToggleShuffle}
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ color: shuffle ? palette.accent : palette.textSecondary }}
            aria-label="Shuffle"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <button
            onClick={onPrev}
            className="w-11 h-11 rounded-full flex items-center justify-center active:scale-90 transition-transform"
            style={{ color: palette.textPrimary }}
            aria-label="Previous"
          >
            <SkipBack className="w-6 h-6" />
          </button>

          <button
            onClick={onTogglePlayPause}
            className="w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg active:scale-95 transition-transform"
            style={{ backgroundColor: palette.accent }}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6 ml-0.5" />
            )}
          </button>

          <button
            onClick={onNext}
            className="w-11 h-11 rounded-full flex items-center justify-center active:scale-90 transition-transform"
            style={{ color: palette.textPrimary }}
            aria-label="Next"
          >
            <SkipForward className="w-6 h-6" />
          </button>

          <div className="flex items-center">
            <button
              onClick={onCycleRepeat}
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{
                color: repeat !== 'OFF' ? palette.accent : palette.textSecondary,
              }}
              aria-label="Repeat"
            >
              {repeat === 'ONE' ? (
                <Repeat1 className="w-4 h-4" />
              ) : (
                <Repeat className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={onToggleFavorite}
              className="w-9 h-9 rounded-full flex items-center justify-center"
              aria-label="Favorite"
            >
              <Heart
                className="w-5 h-5"
                fill={isFavorite ? palette.accent : 'none'}
                style={{
                  color: isFavorite ? palette.accent : palette.textSecondary,
                }}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
