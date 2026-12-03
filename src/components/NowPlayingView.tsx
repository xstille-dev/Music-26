import React, {
  RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Crosshair,
  Heart,
  Loader2,
  MoreVertical,
  Music,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { useAudioAnalyser } from '../hooks/useAudioAnalyser';
import { usePlaybackProgress } from '../hooks/usePlaybackProgress';
import { AppStrings } from '../i18n/translations';
import { formatDurationMs } from '../services/lrcParser';
import {
  AppLanguage,
  LyricLine,
  LyricsFilterMode,
  RepeatMode,
  Song,
} from '../types/music';
import { AudioSpectrumBars, MorphPlayPauseIcon } from './ReactiveVisuals';
import { GlassThemePalette, MeloxLogo } from './themes';

interface NowPlayingViewProps {
  song: Song;
  audioRef: RefObject<HTMLAudioElement | null>;
  isPlaying: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  isFavorite: boolean;
  tilt8DEnabled: boolean;
  lyrics: LyricLine[];
  lyricsLoading: boolean;
  lyricsFromCache: boolean;
  lyricsSource: 'synced' | 'embedded' | 'plain' | 'none';
  lyricsFilter: LyricsFilterMode;
  language: AppLanguage;
  strings: AppStrings;
  palette: GlassThemePalette;
  onSelectLyricsFilter: (mode: LyricsFilterMode) => void;
  onChangeLanguage: (lang: AppLanguage) => void;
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

const AMBIENT_PARTICLES = [
  { id: 'p1', left: '14%', top: '18%', size: 5, depth: 24, dur: '6.5s', delay: '0s' },
  { id: 'p2', left: '82%', top: '22%', size: 4, depth: 32, dur: '7.8s', delay: '-1.5s' },
  { id: 'p3', left: '24%', top: '52%', size: 6, depth: 18, dur: '8.4s', delay: '-3.1s' },
  { id: 'p4', left: '74%', top: '62%', size: 4, depth: 28, dur: '6.9s', delay: '-2.2s' },
  { id: 'p5', left: '48%', top: '34%', size: 3.5, depth: 36, dur: '9.2s', delay: '-4.0s' },
  { id: 'p6', left: '16%', top: '82%', size: 4.5, depth: 20, dur: '7.2s', delay: '-0.8s' },
  { id: 'p7', left: '86%', top: '80%', size: 5.5, depth: 26, dur: '8.8s', delay: '-2.7s' },
  { id: 'p8', left: '54%', top: '76%', size: 3.5, depth: 22, dur: '7.6s', delay: '-1.2s' },
];

const VinylCenterArt: React.FC<{ albumArtUrl?: string }> = React.memo(
  ({ albumArtUrl }) => {
    const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
    const [failedUrl, setFailedUrl] = useState<string | null>(null);

    useEffect(() => {
      setLoadedUrl(null);
      setFailedUrl(null);
    }, [albumArtUrl]);

    const showImg = Boolean(albumArtUrl && failedUrl !== albumArtUrl);
    const isLoaded = Boolean(albumArtUrl && loadedUrl === albumArtUrl);

    return (
      <div className="relative z-10 w-6 h-6 rounded-full overflow-hidden flex items-center justify-center ring-1 ring-white/40">
        {!isLoaded && <MeloxLogo size={24} className="border-0" />}
        {showImg && (
          <img
            src={albumArtUrl}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onLoad={(e) => {
              if (e.currentTarget.naturalWidth > 0) setLoadedUrl(albumArtUrl!);
              else setFailedUrl(albumArtUrl!);
            }}
            onError={() => setFailedUrl(albumArtUrl!)}
            className={`absolute inset-0 w-full h-full object-cover ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
      </div>
    );
  }
);

export const NowPlayingView: React.FC<NowPlayingViewProps> = React.memo(
  ({
    song,
    audioRef,
    isPlaying,
    shuffle,
    repeat,
    isFavorite,
    tilt8DEnabled,
    lyrics,
    lyricsLoading,
    lyricsFromCache,
    lyricsSource,
    lyricsFilter,
    language,
    strings,
    palette,
    onSelectLyricsFilter,
    onChangeLanguage,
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
    const { positionMs, durationMs } = usePlaybackProgress(
      audioRef,
      song.id,
      song.durationMs,
      isPlaying,
      true
    );
    const { metrics: audioMetrics } = useAudioAnalyser(audioRef, isPlaying, true);

    const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
    const [isDraggingSeek, setIsDraggingSeek] = useState(false);
    const [seekPreviewMs, setSeekPreviewMs] = useState(0);
    const [userScrolling, setUserScrolling] = useState(false);
    const [scrolledAwayFromActive, setScrolledAwayFromActive] = useState(false);

    const stageRef = useRef<HTMLDivElement | null>(null);
    const lyricsContainerRef = useRef<HTMLDivElement | null>(null);
    const activeLineRef = useRef<HTMLButtonElement | null>(null);
    const pointerDragging = useRef(false);
    const baseOrientation = useRef<{ beta: number; gamma: number } | null>(null);
    const userScrollingRef = useRef(false);
    const isProgrammaticScrollRef = useRef(false);
    const programmaticTimerRef = useRef<number | null>(null);

    useEffect(() => {
      return () => {
        if (programmaticTimerRef.current) {
          window.clearTimeout(programmaticTimerRef.current);
        }
      };
    }, []);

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
        const targetRx = Math.max(-13, Math.min(13, -dBeta * 0.35));
        const targetRy = Math.max(-13, Math.min(13, dGamma * 0.35));
        setTilt((prev) => ({
          rx: prev.rx + (targetRx - prev.rx) * 0.22,
          ry: prev.ry + (targetRy - prev.ry) * 0.22,
        }));
      };

      window.addEventListener('deviceorientation', handleOrientation);
      return () => {
        window.removeEventListener('deviceorientation', handleOrientation);
      };
    }, [tilt8DEnabled]);

    const activeIndex = useMemo(() => {
      if (lyricsFilter === 'EMPTY') return -1;
      let found = -1;
      for (let i = 0; i < lyrics.length; i++) {
        const ts = lyrics[i].timestampMs;
        if (ts !== null && ts <= positionMs) {
          found = i;
        }
      }
      return found;
    }, [lyrics, positionMs, lyricsFilter]);

    const checkScrolledAway = useCallback(() => {
      const container = lyricsContainerRef.current;
      if (!container) return false;
      const activeEl = activeLineRef.current;
      if (!activeEl) {
        return container.scrollTop > 40;
      }
      const cRect = container.getBoundingClientRect();
      const aRect = activeEl.getBoundingClientRect();
      const cCenter = cRect.top + cRect.height / 2;
      const aCenter = aRect.top + aRect.height / 2;
      return Math.abs(aCenter - cCenter) > 56;
    }, []);

    const scrollToActiveLine = useCallback((behavior: ScrollBehavior = 'smooth') => {
      const container = lyricsContainerRef.current;
      if (!container) return;

      isProgrammaticScrollRef.current = true;
      if (programmaticTimerRef.current) {
        window.clearTimeout(programmaticTimerRef.current);
      }

      const activeEl = activeLineRef.current;
      if (activeEl) {
        const cRect = container.getBoundingClientRect();
        const aRect = activeEl.getBoundingClientRect();
        const currentOffset = aRect.top - cRect.top;
        const targetTop =
          container.scrollTop +
          currentOffset -
          container.clientHeight / 2 +
          activeEl.offsetHeight / 2;
        container.scrollTo({
          top: Math.max(0, targetTop),
          behavior,
        });
      } else {
        container.scrollTo({ top: 0, behavior });
      }

      programmaticTimerRef.current = window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 650);
    }, []);

    const pauseAutoScroll = useCallback(() => {
      isProgrammaticScrollRef.current = false;
      if (programmaticTimerRef.current) {
        window.clearTimeout(programmaticTimerRef.current);
        programmaticTimerRef.current = null;
      }
      if (!userScrollingRef.current) {
        userScrollingRef.current = true;
        setUserScrolling(true);
      }
    }, []);

    const handleLyricsScroll = useCallback(() => {
      if (isProgrammaticScrollRef.current) return;
      if (!userScrollingRef.current) {
        userScrollingRef.current = true;
        setUserScrolling(true);
      }
      setScrolledAwayFromActive(checkScrolledAway());
    }, [checkScrolledAway]);

    const handleResumeSync = useCallback(() => {
      userScrollingRef.current = false;
      setUserScrolling(false);
      setScrolledAwayFromActive(false);
      scrollToActiveLine('smooth');
    }, [scrollToActiveLine]);

    // Reset manual scroll pause only when switching tracks
    useEffect(() => {
      userScrollingRef.current = false;
      setUserScrolling(false);
      setScrolledAwayFromActive(false);
      if (lyricsContainerRef.current) {
        lyricsContainerRef.current.scrollTop = 0;
      }
    }, [song.id]);

    // Auto-follow active lyric ONLY when user is NOT manually scrolling
    useEffect(() => {
      if (lyricsFilter === 'EMPTY' || lyricsLoading) return;
      if (userScrollingRef.current) {
        setScrolledAwayFromActive(checkScrolledAway());
        return;
      }
      if (activeLineRef.current) {
        setScrolledAwayFromActive(false);
        scrollToActiveLine('smooth');
      }
    }, [
      activeIndex,
      lyricsFilter,
      lyricsLoading,
      lyrics.length,
      checkScrolledAway,
      scrollToActiveLine,
    ]);

    const effectiveDuration = Math.max(1, durationMs || song.durationMs || 1);
    const displayedPos = isDraggingSeek ? seekPreviewMs : positionMs;
    const progressPct = Math.min(
      100,
      Math.max(0, (displayedPos / effectiveDuration) * 100)
    );

    const glassClass = palette.isLight ? 'liquid-glass-light' : 'liquid-glass';
    const bassScale = 1 + audioMetrics.bass * 0.38;
    const midScale = 1 + audioMetrics.mid * 0.22;

    return (
      <motion.div
        initial={{ opacity: 0, y: 54, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 64, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 310, damping: 28, mass: 0.85 }}
        className="h-full w-full flex flex-col px-4 pt-3 pb-5 max-w-xl mx-auto select-none relative z-20"
      >
        {/* Top Bar: Collapse + Grooved 48x48px spinning vinyl disc + Title/Artist + Spectrum + Menu */}
        <header className="flex items-center gap-3 py-1.5 shrink-0">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onCollapse}
            className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 specular-border ${glassClass}`}
            style={
              {
                backgroundColor: palette.glassBg,
                color: palette.textPrimary,
                '--specular-gradient': palette.specularBorderGradient,
              } as React.CSSProperties
            }
            aria-label="Back"
          >
            <ChevronDown className="w-5 h-5" />
          </motion.button>

          {/* Compact 48x48px grooved vinyl disc */}
          <div
            className="w-12 h-12 rounded-full relative flex items-center justify-center shrink-0 shadow-lg"
            style={{
              boxShadow: isPlaying
                ? `0 0 ${14 + audioMetrics.bass * 18}px ${palette.accentGlow}`
                : '0 6px 18px rgba(0,0,0,0.45)',
            }}
          >
            <div
              className="w-full h-full rounded-full flex items-center justify-center relative overflow-hidden animate-vinyl-spin border border-white/25"
              style={{
                animationPlayState: isPlaying ? 'running' : 'paused',
                background:
                  'repeating-radial-gradient(circle at center, #08090d 0px, #08090d 2px, #1b1e2b 3px, #0b0c12 4.5px)',
              }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  background:
                    'conic-gradient(from 35deg, transparent 0deg, rgba(255,255,255,0.24) 24deg, transparent 62deg, transparent 180deg, rgba(255,255,255,0.18) 208deg, transparent 248deg)',
                }}
              />
              <VinylCenterArt albumArtUrl={song.albumArtUrl} />
              <div className="absolute w-2 h-2 rounded-full bg-[#050507] border border-white/55 z-20" />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <h2
              className="text-[15px] font-bold truncate"
              style={{ color: palette.textPrimary }}
            >
              {song.title}
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <p
                className="text-xs truncate"
                style={{ color: palette.textSecondary }}
              >
                {song.artist}
              </p>
              <AudioSpectrumBars
                bands={audioMetrics.bands}
                isPlaying={isPlaying}
                accent={palette.accent}
                barCount={4}
                heightClass="h-3"
              />
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onOpenMenu}
            className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 specular-border ${glassClass}`}
            style={
              {
                backgroundColor: palette.glassBg,
                color: palette.textPrimary,
                '--specular-gradient': palette.specularBorderGradient,
              } as React.CSSProperties
            }
            aria-label="Menu"
          >
            <MoreVertical className="w-5 h-5" />
          </motion.button>
        </header>

        {/* Center Stage: Kinetic 8D Liquid Glass Spatial Lyrics Window */}
        <div
          ref={stageRef}
          className="flex-1 my-3 min-h-0 relative"
          style={{ perspective: '1100px' }}
          onPointerMove={(e) => {
            if (!tilt8DEnabled) return;
            if (e.pointerType === 'touch') return;
            const rect = e.currentTarget.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            pointerDragging.current = true;
            setTilt({
              rx: Math.max(-14, Math.min(14, -ny * 22)),
              ry: Math.max(-14, Math.min(14, nx * 22)),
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
            className={`w-full h-full rounded-[28px] relative overflow-hidden flex flex-col p-3.5 transition-transform duration-150 ease-out specular-border glass-sweep-layer ${glassClass}`}
            style={
              {
                backgroundColor: palette.glassBg,
                '--specular-gradient': palette.activeSpecularBorderGradient,
                transformStyle: 'preserve-3d',
                transform: tilt8DEnabled
                  ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                  : 'none',
              } as React.CSSProperties
            }
          >
            {/* Multi-Depth 8D Concentric Rings, Floating Light Particles & Dynamic Refraction */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]"
            >
              <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full border transition-transform duration-150"
                style={{
                  borderColor: `${palette.accent}42`,
                  boxShadow: isPlaying ? `0 0 36px ${palette.accentGlow}` : 'none',
                  transform: `translate3d(${-tilt.ry * 2.1}px, ${
                    tilt.rx * 2.1
                  }px, -28px) scale(${bassScale * 0.92})`,
                }}
              />

              <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border transition-transform duration-150"
                style={{
                  borderColor: 'rgba(255,255,255,0.16)',
                  transform: `translate3d(${-tilt.ry * 3.4}px, ${
                    tilt.rx * 3.4
                  }px, -14px) scale(${midScale})`,
                }}
              />

              <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full transition-transform duration-150"
                style={{
                  background: `radial-gradient(circle, ${palette.accent}28, transparent 70%)`,
                  transform: `translate3d(${-tilt.ry * 4.2}px, ${
                    tilt.rx * 4.2
                  }px, -6px) scale(${bassScale})`,
                }}
              />

              {AMBIENT_PARTICLES.map((p) => (
                <span
                  key={p.id}
                  className="absolute rounded-full animate-particle"
                  style={
                    {
                      left: p.left,
                      top: p.top,
                      width: p.size,
                      height: p.size,
                      backgroundColor:
                        p.id.charCodeAt(1) % 2 === 0 ? '#FFFFFF' : palette.accent,
                      boxShadow: `0 0 ${p.size * 3}px ${palette.accentGlow}`,
                      transform: `translate3d(${-tilt.ry * (p.depth * 0.12)}px, ${
                        tilt.rx * (p.depth * 0.12)
                      }px, ${p.depth}px)`,
                      '--dur': p.dur,
                      '--delay': p.delay,
                    } as React.CSSProperties
                  }
                />
              ))}

              <div
                className="absolute inset-0 transition-opacity duration-200"
                style={{
                  background: `radial-gradient(circle at ${50 + tilt.ry * 2.6}% ${
                    20 - tilt.rx * 2.4
                  }%, rgba(255,255,255,0.20), transparent 62%)`,
                }}
              />
            </div>

            {/* 3-Tab Segmented Switcher: Ҳамааш | Танҳо матн | Бе матн */}
            <div
              className="relative z-10 grid grid-cols-3 gap-1 p-1 rounded-2xl mb-2.5 shrink-0"
              style={{
                backgroundColor: palette.isLight
                  ? 'rgba(15, 23, 42, 0.08)'
                  : 'rgba(0, 0, 0, 0.36)',
                transform: 'translateZ(12px)',
              }}
            >
              {(
                [
                  ['ALL', strings.lyricsTabAll],
                  ['ORIGINAL', strings.lyricsTabOriginal],
                  ['EMPTY', strings.lyricsTabEmpty],
                ] as [LyricsFilterMode, string][]
              ).map(([mode, label]) => {
                const active = lyricsFilter === mode;
                return (
                  <button
                    key={mode}
                    onClick={() => onSelectLyricsFilter(mode)}
                    className="py-1.5 px-1.5 rounded-xl text-[11px] font-semibold truncate transition-all duration-200 min-h-[34px]"
                    style={{
                      backgroundColor: active ? palette.accent : 'transparent',
                      color: active ? palette.accentText : palette.textSecondary,
                      boxShadow: active ? `0 4px 14px ${palette.accentGlow}` : 'none',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Pure Clean Visual Stage when Бе матн (EMPTY) is active — ZERO text */}
            {lyricsFilter === 'EMPTY' ? (
              <div className="relative z-10 flex-1 flex items-center justify-center pointer-events-none" />
            ) : (
              <>
                {/* Instant Target Language Switcher (Тоҷикӣ | Англисӣ | Русӣ) directly on Lyrics View */}
                <div
                  className="relative z-10 flex items-center justify-between gap-2 px-0.5 pb-2 shrink-0"
                  style={{ transform: 'translateZ(14px)' }}
                >
                  <div
                    className="flex items-center gap-1 p-0.5 rounded-xl"
                    style={{
                      backgroundColor: palette.isLight
                        ? 'rgba(15, 23, 42, 0.06)'
                        : 'rgba(255, 255, 255, 0.06)',
                    }}
                  >
                    {(
                      [
                        ['TJ', strings.langTajik],
                        ['EN', strings.langEnglish],
                        ['RU', strings.langRussian],
                      ] as [AppLanguage, string][]
                    ).map(([langCode, langLabel]) => {
                      const active = language === langCode;
                      return (
                        <button
                          key={langCode}
                          onClick={() => onChangeLanguage(langCode)}
                          className="px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all whitespace-nowrap"
                          style={{
                            backgroundColor: active
                              ? `${palette.accent}D8`
                              : 'transparent',
                            color: active
                              ? palette.accentText
                              : palette.textSecondary,
                          }}
                        >
                          {langLabel}
                        </button>
                      );
                    })}
                  </div>

                  {!lyricsLoading && lyrics.length > 0 && (
                    <span
                      className="text-[10px] truncate"
                      style={{ color: palette.textSecondary }}
                    >
                      {lyricsFromCache
                        ? strings.lyricsOfflineCached
                        : lyricsSource === 'synced'
                        ? strings.lyricsSourceSynced
                        : ''}
                    </span>
                  )}
                </div>

                <div
                  ref={lyricsContainerRef}
                  onPointerDown={pauseAutoScroll}
                  onTouchStart={pauseAutoScroll}
                  onWheel={pauseAutoScroll}
                  onScroll={handleLyricsScroll}
                  className="relative z-10 flex-1 min-h-0 overflow-y-auto touch-pan-y overscroll-contain no-scrollbar space-y-2.5 px-0.5 pt-1 pb-16"
                  style={{ WebkitOverflowScrolling: 'touch' }}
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
                        style={{ backgroundColor: `${palette.accent}24` }}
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
                        <motion.button
                          key={line.id}
                          ref={isActive ? activeLineRef : undefined}
                          initial={false}
                          animate={{
                            scale: isActive ? 1.03 : 0.99,
                            opacity: isActive ? 1 : 0.72,
                          }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                          onClick={() => {
                            if (line.timestampMs !== null) {
                              onSeek(line.timestampMs);
                            }
                          }}
                          className="w-full text-left rounded-2xl px-3.5 py-2.5 border transition-colors duration-200 origin-center"
                          style={{
                            backgroundColor: isActive
                              ? palette.isLight
                                ? 'rgba(201, 138, 22, 0.14)'
                                : `${palette.accent}28`
                              : palette.isLight
                              ? 'rgba(255,255,255,0.52)'
                              : 'rgba(255,255,255,0.05)',
                            borderColor: isActive
                              ? palette.accent
                              : palette.isLight
                              ? 'rgba(15,23,42,0.08)'
                              : 'rgba(255,255,255,0.1)',
                            boxShadow: isActive
                              ? `0 8px 26px ${palette.accentGlow}, inset 0 1px 0 rgba(255,255,255,0.34)`
                              : 'none',
                          }}
                        >
                          <div>
                            <span
                              className="block text-[10px] font-semibold"
                              style={{ color: palette.textSecondary }}
                            >
                              {strings.layerOriginal}
                            </span>
                            <span
                              className={`block leading-snug ${
                                isActive
                                  ? 'text-[16px] font-bold'
                                  : 'text-[14px] font-medium'
                              }`}
                              style={{ color: palette.textPrimary }}
                            >
                              {line.original}
                            </span>
                          </div>

                          {lyricsFilter === 'ALL' && line.pronunciation && (
                            <div className="mt-1.5">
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

                          {lyricsFilter === 'ALL' && line.translation && (
                            <div className="mt-1.5">
                              <span
                                className="block text-[10px] font-semibold"
                                style={{ color: palette.textSecondary }}
                              >
                                {strings.layerTranslation}
                              </span>
                              <span
                                className="block text-[13px] leading-snug"
                                style={{
                                  color: isActive
                                    ? palette.textPrimary
                                    : palette.textSecondary,
                                }}
                              >
                                {line.translation}
                              </span>
                            </div>
                          )}
                        </motion.button>
                      );
                    })
                  )}
                </div>

                <AnimatePresence>
                  {!lyricsLoading &&
                    lyrics.length > 0 &&
                    lyrics.some((l) => l.timestampMs !== null) &&
                    userScrolling &&
                    scrolledAwayFromActive && (
                      <motion.button
                        initial={{ opacity: 0, y: 10, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.94 }}
                        transition={{ duration: 0.18 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={handleResumeSync}
                        className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold backdrop-blur-xl specular-border shadow-lg"
                        style={
                          {
                            backgroundColor: palette.glassElevatedBg,
                            color: palette.textPrimary,
                            '--specular-gradient':
                              palette.activeSpecularBorderGradient,
                            boxShadow: `0 6px 20px ${palette.accentGlow}`,
                          } as React.CSSProperties
                        }
                      >
                        <Crosshair
                          className="w-3.5 h-3.5"
                          style={{ color: palette.accent }}
                        />
                        <span>{strings.lyricsSyncBtn}</span>
                      </motion.button>
                    )}
                </AnimatePresence>
              </>
            )}
          </div>
        </div>

        {/* Bottom Glowing Progress Scrubber + Bass-Reactive Transport Controls */}
        <div className="shrink-0 space-y-3">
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
              className="w-full glass-scrubber"
              style={
                {
                  '--scrubber-accent': palette.accent,
                  '--scrubber-glow': palette.accentGlow,
                  background: `linear-gradient(90deg, ${palette.accent} 0%, ${
                    palette.accent
                  } ${progressPct}%, ${
                    palette.isLight
                      ? 'rgba(15,23,42,0.14)'
                      : 'rgba(255,255,255,0.16)'
                  } ${progressPct}%)`,
                  boxShadow: isPlaying
                    ? `0 0 ${10 + audioMetrics.energy * 14}px ${palette.accentGlow}`
                    : 'none',
                } as React.CSSProperties
              }
            />
            <div
              className="flex justify-between text-xs mt-1.5 tabular-nums font-medium"
              style={{ color: palette.textSecondary }}
            >
              <span>{formatDurationMs(displayedPos)}</span>
              <span>{formatDurationMs(durationMs || song.durationMs)}</span>
            </div>
          </div>

          <div
            className={`rounded-[28px] px-3 py-2.5 flex items-center justify-between specular-border ${glassClass}`}
            style={
              {
                backgroundColor: palette.glassElevatedBg,
                '--specular-gradient': palette.specularBorderGradient,
              } as React.CSSProperties
            }
          >
            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={onToggleShuffle}
              className="w-11 h-11 rounded-full flex items-center justify-center relative z-10"
              style={{ color: shuffle ? palette.accent : palette.textSecondary }}
              aria-label="Shuffle"
            >
              <Shuffle className="w-4 h-4" />
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={onPrev}
              className="w-11 h-11 rounded-full flex items-center justify-center relative z-10"
              style={{ color: palette.textPrimary }}
              aria-label="Previous"
            >
              <SkipBack className="w-6 h-6" />
            </motion.button>

            <div className="relative flex items-center justify-center z-10">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full transition-transform duration-75"
                style={{
                  backgroundColor: palette.accent,
                  opacity: isPlaying ? 0.28 + audioMetrics.bass * 0.34 : 0,
                  transform: `scale(${
                    isPlaying ? 1.16 + audioMetrics.bass * 0.42 : 1
                  })`,
                  filter: 'blur(10px)',
                }}
              />
              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={onTogglePlayPause}
                className="w-14 h-14 rounded-full flex items-center justify-center relative z-10"
                style={{
                  backgroundColor: palette.accent,
                  color: palette.accentText,
                  boxShadow: isPlaying
                    ? `0 6px ${20 + audioMetrics.bass * 20}px ${
                        palette.accentGlow
                      }, inset 0 1px 0 rgba(255,255,255,0.45)`
                    : `0 6px 18px ${palette.accentGlow}, inset 0 1px 0 rgba(255,255,255,0.38)`,
                }}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                <MorphPlayPauseIcon isPlaying={isPlaying} sizeClass="w-6 h-6" />
              </motion.button>
            </div>

            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={onNext}
              className="w-11 h-11 rounded-full flex items-center justify-center relative z-10"
              style={{ color: palette.textPrimary }}
              aria-label="Next"
            >
              <SkipForward className="w-6 h-6" />
            </motion.button>

            <div className="flex items-center relative z-10">
              <motion.button
                whileTap={{ scale: 0.88 }}
                onClick={onCycleRepeat}
                className="w-10 h-11 rounded-full flex items-center justify-center"
                style={{
                  color:
                    repeat !== 'OFF' ? palette.accent : palette.textSecondary,
                }}
                aria-label="Repeat"
              >
                {repeat === 'ONE' ? (
                  <Repeat1 className="w-4 h-4" />
                ) : (
                  <Repeat className="w-4 h-4" />
                )}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.88 }}
                onClick={onToggleFavorite}
                className="w-10 h-11 rounded-full flex items-center justify-center"
                aria-label="Favorite"
              >
                <Heart
                  className="w-5 h-5"
                  fill={isFavorite ? palette.accent : 'none'}
                  style={{
                    color: isFavorite ? palette.accent : palette.textSecondary,
                  }}
                />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }
);
