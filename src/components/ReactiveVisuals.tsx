import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, ListPlus } from 'lucide-react';
import { formatDurationMs } from '../services/lrcParser';
import { Song } from '../types/music';
import { TrackArtworkBadge } from './TrackArtworkBadge';
import { GlassThemePalette } from './themes';

export const AudioSpectrumBars: React.FC<{
  bands: number[];
  isPlaying: boolean;
  accent: string;
  barCount?: 4 | 5 | 7;
  heightClass?: string;
}> = ({ bands, isPlaying, accent, barCount = 5, heightClass = 'h-4' }) => {
  const indices =
    barCount === 4
      ? [0, 2, 4, 6]
      : barCount === 5
      ? [0, 1, 3, 5, 6]
      : [0, 1, 2, 3, 4, 5, 6];

  return (
    <div
      className={`flex items-end gap-[2.5px] ${heightClass} shrink-0`}
      aria-hidden="true"
    >
      {indices.map((bandIdx, i) => {
        const val = isPlaying
          ? Math.min(1, Math.max(0.18, bands[bandIdx] ?? 0.25))
          : 0.22 + (i % 3) * 0.14;
        return (
          <span
            key={bandIdx}
            className="w-[3px] h-full rounded-full transition-transform duration-75 ease-out origin-bottom"
            style={{
              backgroundColor: accent,
              transform: `scaleY(${val})`,
              boxShadow: isPlaying ? `0 0 8px ${accent}90` : 'none',
            }}
          />
        );
      })}
    </div>
  );
};

export const MorphPlayPauseIcon: React.FC<{
  isPlaying: boolean;
  sizeClass?: string;
}> = ({ isPlaying, sizeClass = 'w-6 h-6' }) => {
  return (
    <div className={`relative flex items-center justify-center ${sizeClass}`}>
      <AnimatePresence mode="wait" initial={false}>
        {isPlaying ? (
          <motion.svg
            key="pause"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-full h-full"
            initial={{ scale: 0.65, opacity: 0, rotate: -25 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.65, opacity: 0, rotate: 25 }}
            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
          >
            <rect x="6" y="4.5" width="4.2" height="15" rx="1.6" />
            <rect x="13.8" y="4.5" width="4.2" height="15" rx="1.6" />
          </motion.svg>
        ) : (
          <motion.svg
            key="play"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-full h-full ml-0.5"
            initial={{ scale: 0.65, opacity: 0, rotate: 25 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.65, opacity: 0, rotate: -25 }}
            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
          >
            <path d="M7.5 4.8 C6.7 4.3 5.8 4.9 5.8 5.8 L5.8 18.2 C5.8 19.1 6.7 19.7 7.5 19.2 L18.7 13.0 C19.5 12.5 19.5 11.5 18.7 11.0 Z" />
          </motion.svg>
        )}
      </AnimatePresence>
    </div>
  );
};

interface SongListItemProps {
  song: Song;
  isActive: boolean;
  isPlaying: boolean;
  isFav: boolean;
  palette: GlassThemePalette;
  addToPlaylistLabel: string;
  onSelect: (song: Song) => void;
  onAddPlaylist: (song: Song) => void;
  onToggleFavorite: (songId: string) => void;
}

// 60 FPS GPU-composited row: zero per-row backdrop-filter, content-visibility: auto, memoized
export const SongListItem: React.FC<SongListItemProps> = React.memo(
  ({
    song,
    isActive,
    isPlaying,
    isFav,
    palette,
    addToPlaylistLabel,
    onSelect,
    onAddPlaylist,
    onToggleFavorite,
  }) => {
    return (
      <div
        onClick={() => onSelect(song)}
        className="song-row-optimized rounded-[22px] border p-2.5 flex items-center gap-3 cursor-pointer active:scale-[0.98] transition-transform duration-100"
        style={{
          backgroundColor: isActive ? palette.rowActiveBg : palette.rowBg,
          borderColor: isActive ? `${palette.accent}90` : palette.rowBorder,
          boxShadow: isActive ? `0 6px 20px ${palette.accentGlow}` : undefined,
        }}
      >
        <TrackArtworkBadge
          albumArtUrl={song.albumArtUrl}
          isActive={isActive}
          accent={palette.accent}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {isActive && (
              <div
                className="flex items-end gap-[2px] h-3.5 shrink-0"
                aria-hidden="true"
              >
                <span
                  className={`w-[2.5px] h-full rounded-full ${isPlaying ? 'eq-1' : 'scale-y-50'}`}
                  style={{ backgroundColor: palette.accent }}
                />
                <span
                  className={`w-[2.5px] h-full rounded-full ${isPlaying ? 'eq-2' : 'scale-y-90'}`}
                  style={{ backgroundColor: palette.accent }}
                />
                <span
                  className={`w-[2.5px] h-full rounded-full ${isPlaying ? 'eq-3' : 'scale-y-60'}`}
                  style={{ backgroundColor: palette.accent }}
                />
              </div>
            )}
            <p
              className="text-sm font-semibold truncate"
              style={{
                color: isActive ? palette.accent : palette.textPrimary,
              }}
            >
              {song.title}
            </p>
          </div>
          <p
            className="text-xs truncate tabular-nums mt-0.5"
            style={{ color: palette.textSecondary }}
          >
            {song.artist} · {formatDurationMs(song.durationMs)}
          </p>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddPlaylist(song);
          }}
          className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center"
          style={{ color: palette.textSecondary }}
          aria-label={addToPlaylistLabel}
        >
          <ListPlus className="w-4 h-4" />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(song.id);
          }}
          className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center"
          aria-label="Favorite"
        >
          <Heart
            className="w-4 h-4"
            fill={isFav ? palette.accent : 'none'}
            style={{
              color: isFav ? palette.accent : palette.textSecondary,
            }}
          />
        </button>
      </div>
    );
  }
);
