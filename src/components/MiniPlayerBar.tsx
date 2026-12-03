import React, { RefObject } from 'react';
import { motion } from 'motion/react';
import { SkipForward } from 'lucide-react';
import { useAudioAnalyser } from '../hooks/useAudioAnalyser';
import { usePlaybackProgress } from '../hooks/usePlaybackProgress';
import { Song } from '../types/music';
import { AudioSpectrumBars, MorphPlayPauseIcon } from './ReactiveVisuals';
import { TrackArtworkBadge } from './TrackArtworkBadge';
import { GlassThemePalette } from './themes';

interface MiniPlayerBarProps {
  song: Song;
  audioRef: RefObject<HTMLAudioElement | null>;
  isPlaying: boolean;
  palette: GlassThemePalette;
  onExpand: () => void;
  onTogglePlayPause: () => void;
  onNext: () => void;
}

export const MiniPlayerBar: React.FC<MiniPlayerBarProps> = React.memo(
  ({
    song,
    audioRef,
    isPlaying,
    palette,
    onExpand,
    onTogglePlayPause,
    onNext,
  }) => {
    const { positionMs, durationMs } = usePlaybackProgress(
      audioRef,
      song.id,
      song.durationMs,
      isPlaying,
      true
    );
    const { metrics: audioMetrics } = useAudioAnalyser(audioRef, isPlaying, true);

    const glassClass = palette.isLight ? 'liquid-glass-light' : 'liquid-glass';
    const totalMs = durationMs || song.durationMs;
    const progressPct =
      totalMs > 0 ? Math.min(100, (positionMs / totalMs) * 100) : 0;

    return (
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 340, damping: 28 }}
        onClick={onExpand}
        className={`absolute bottom-3 left-4 right-4 max-w-xl mx-auto rounded-[26px] overflow-hidden cursor-pointer specular-border glass-sweep-layer ${glassClass}`}
        style={
          {
            backgroundColor: palette.glassElevatedBg,
            '--specular-gradient': palette.activeSpecularBorderGradient,
            boxShadow: isPlaying
              ? `0 14px 36px rgba(0,0,0,0.48), 0 0 22px ${palette.accentGlow}`
              : undefined,
          } as React.CSSProperties
        }
      >
        <div className="px-3 py-2.5 flex items-center gap-3 relative z-10">
          <TrackArtworkBadge
            albumArtUrl={song.albumArtUrl}
            isActive={isPlaying}
            accent={palette.accent}
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold truncate">{song.title}</p>
              <AudioSpectrumBars
                bands={audioMetrics.bands}
                isPlaying={isPlaying}
                accent={palette.accent}
                barCount={4}
                heightClass="h-3"
              />
            </div>
            <p
              className="text-xs truncate"
              style={{ color: palette.textSecondary }}
            >
              {song.artist}
            </p>
          </div>

          <div className="relative flex items-center justify-center shrink-0">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full transition-transform duration-75"
              style={{
                backgroundColor: palette.accent,
                opacity: isPlaying ? 0.3 + audioMetrics.bass * 0.32 : 0,
                transform: `scale(${
                  isPlaying ? 1.15 + audioMetrics.bass * 0.35 : 1
                })`,
                filter: 'blur(7px)',
              }}
            />
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={(e) => {
                e.stopPropagation();
                onTogglePlayPause();
              }}
              className="w-11 h-11 rounded-full flex items-center justify-center relative z-10"
              style={{
                backgroundColor: palette.accent,
                color: palette.accentText,
                boxShadow: `0 4px 14px ${palette.accentGlow}`,
              }}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              <MorphPlayPauseIcon isPlaying={isPlaying} sizeClass="w-4 h-4" />
            </motion.button>
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            className="p-2 shrink-0 min-w-[40px] min-h-[40px] flex items-center justify-center"
            aria-label="Next"
          >
            <SkipForward className="w-4 h-4" />
          </motion.button>
        </div>

        <div className="h-[3px] bg-white/10 relative z-10">
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${progressPct}%`,
              backgroundColor: palette.accent,
              boxShadow: `0 0 10px ${palette.accentGlow}`,
            }}
          />
        </div>
      </motion.div>
    );
  }
);
