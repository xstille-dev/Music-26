import React, { useState } from 'react';
import {
  Download,
  FileAudio,
  FolderOpen,
  Info,
  ListPlus,
  RefreshCw,
  Shuffle,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { AppStrings } from '../i18n/translations';
import { GlassThemeMode, Playlist, Song, SortOrder } from '../types/music';
import { GlassThemePalette, Music26Icon } from './themes';

interface MenuSheetProps {
  isOpen: boolean;
  isNativeAndroid: boolean;
  sortOrder: SortOrder;
  glassTheme: GlassThemeMode;
  tilt8DEnabled: boolean;
  strings: AppStrings;
  palette: GlassThemePalette;
  onClose: () => void;
  onRescan: () => void;
  onSelectFolder: () => void;
  onSelectFiles: () => void;
  onShufflePlay: () => void;
  onChangeSort: (sort: SortOrder) => void;
  onChangeTheme: (theme: GlassThemeMode) => void;
  onToggleTilt8D: (enabled: boolean) => void;
  onOpenAbout: () => void;
}

export const GlassMenuSheet: React.FC<MenuSheetProps> = ({
  isOpen,
  isNativeAndroid,
  sortOrder,
  glassTheme,
  tilt8DEnabled,
  strings,
  palette,
  onClose,
  onRescan,
  onSelectFolder,
  onSelectFiles,
  onShufflePlay,
  onChangeSort,
  onChangeTheme,
  onToggleTilt8D,
  onOpenAbout,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-[28px] border-t p-5 pb-7 max-h-[85vh] overflow-y-auto space-y-3"
        style={{
          backgroundColor: palette.sheetBg,
          borderColor: palette.borderColor,
          color: palette.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-white/25 mx-auto mb-2" />

        <button
          onClick={() => {
            onClose();
            onRescan();
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl hover:bg-white/5 text-sm font-medium text-left"
        >
          <RefreshCw className="w-4 h-4 shrink-0" style={{ color: palette.accent }} />
          <span>{strings.menuRescan}</span>
        </button>

        {!isNativeAndroid && (
          <>
            <button
              onClick={() => {
                onClose();
                onSelectFolder();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl hover:bg-white/5 text-sm font-medium text-left"
            >
              <FolderOpen className="w-4 h-4 shrink-0" style={{ color: palette.accent }} />
              <span>{strings.menuSelectFolder}</span>
            </button>

            <button
              onClick={() => {
                onClose();
                onSelectFiles();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl hover:bg-white/5 text-sm font-medium text-left"
            >
              <FileAudio className="w-4 h-4 shrink-0" style={{ color: palette.accent }} />
              <span>{strings.menuSelectFiles}</span>
            </button>
          </>
        )}

        <button
          onClick={() => {
            onClose();
            onShufflePlay();
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl hover:bg-white/5 text-sm font-medium text-left"
        >
          <Shuffle className="w-4 h-4 shrink-0" style={{ color: palette.accent }} />
          <span>{strings.menuShufflePlay}</span>
        </button>

        <div className="pt-2 border-t border-white/10">
          <p className="text-xs font-semibold mb-2" style={{ color: palette.textSecondary }}>
            {strings.menuSortBy}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['TITLE', strings.sortTitle],
                ['ARTIST', strings.sortArtist],
                ['RECENT', strings.sortRecent],
              ] as [SortOrder, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => onChangeSort(key)}
                className="py-2 px-2 rounded-xl text-xs font-semibold truncate transition-colors"
                style={{
                  backgroundColor:
                    sortOrder === key
                      ? palette.accent
                      : palette.isLight
                      ? 'rgba(15,23,42,0.06)'
                      : 'rgba(255,255,255,0.08)',
                  color: sortOrder === key ? '#FFFFFF' : palette.textPrimary,
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-white/10">
          <p className="text-xs font-semibold mb-2" style={{ color: palette.textSecondary }}>
            {strings.menuGlassTheme}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['LIQUID_DARK', strings.themeLiquidDark],
                ['FROSTED_PEARL', strings.themeFrostedPearl],
                ['AURORA_BLUE', strings.themeAuroraBlue],
                ['RUBY_SUNSET', strings.themeRubySunset],
              ] as [GlassThemeMode, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => onChangeTheme(key)}
                className="py-2 px-2.5 rounded-xl text-xs font-semibold truncate transition-colors"
                style={{
                  backgroundColor:
                    glassTheme === key
                      ? palette.accent
                      : palette.isLight
                      ? 'rgba(15,23,42,0.06)'
                      : 'rgba(255,255,255,0.08)',
                  color: glassTheme === key ? '#FFFFFF' : palette.textPrimary,
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-white/10 flex items-center justify-between px-1 py-1">
          <span className="flex items-center gap-2.5 text-sm font-medium">
            <Smartphone className="w-4 h-4" style={{ color: palette.accent }} />
            <span>{strings.menuTilt8D}</span>
          </span>
          <input
            type="checkbox"
            checked={tilt8DEnabled}
            onChange={(e) => onToggleTilt8D(e.target.checked)}
            className="w-4 h-4 cursor-pointer"
            style={{ accentColor: palette.accent }}
          />
        </div>

        <div className="pt-2 border-t border-white/10">
          <button
            onClick={() => {
              onClose();
              onOpenAbout();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl hover:bg-white/5 text-sm font-medium text-left"
          >
            <Info className="w-4 h-4 shrink-0" style={{ color: palette.accent }} />
            <span>{strings.menuAbout}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const GITHUB_REPO_STORAGE_KEY = 'music26_github_repo';

export const AboutModal: React.FC<{
  isOpen: boolean;
  isNativeAndroid: boolean;
  strings: AppStrings;
  palette: GlassThemePalette;
  onClose: () => void;
}> = ({ isOpen, isNativeAndroid, strings, palette, onClose }) => {
  const [githubRepo, setGithubRepo] = useState<string>(() => {
    try {
      return localStorage.getItem(GITHUB_REPO_STORAGE_KEY) || 'haydarzoda/music-26';
    } catch {
      return 'haydarzoda/music-26';
    }
  });
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const { canPrompt, isInstalled, install } = usePWAInstall();

  if (!isOpen) return null;

  const cleanRepo = githubRepo
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '');

  const apkDownloadUrl = cleanRepo
    ? `https://github.com/${cleanRepo}/releases/download/latest-apk/Music_26.apk`
    : '';

  const handleRepoChange = (val: string) => {
    setGithubRepo(val);
    try {
      localStorage.setItem(GITHUB_REPO_STORAGE_KEY, val);
    } catch {
      // Ignore storage error
    }
  };

  const handleInstallWebApp = async () => {
    if (canPrompt) {
      const outcome = await install();
      if (outcome === 'unavailable') {
        setShowInstallHelp(true);
      }
    } else {
      setShowInstallHelp(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-[28px] border p-6 text-center"
        style={{
          backgroundColor: palette.sheetBg,
          borderColor: palette.borderColor,
          color: palette.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center mb-3">
          <Music26Icon size={56} />
        </div>
        <h3 className="text-xl font-bold">Music 26</h3>
        <p className="text-sm font-semibold mt-1" style={{ color: palette.accent }}>
          {strings.aboutCredit}
        </p>
        <p className="text-xs mt-2 leading-relaxed" style={{ color: palette.textSecondary }}>
          {strings.aboutDescription}
        </p>

        {!isNativeAndroid && (
          <div className="mt-4 pt-4 border-t border-white/10 text-left space-y-3">
            <div>
              <label
                className="block text-[11px] font-semibold mb-1.5"
                style={{ color: palette.textSecondary }}
              >
                {strings.githubRepoLabel}
              </label>
              <input
                type="text"
                value={githubRepo}
                onChange={(e) => handleRepoChange(e.target.value)}
                placeholder={strings.githubRepoPlaceholder}
                className="w-full rounded-xl px-3 py-2 text-xs bg-white/5 border border-white/15 focus:outline-none font-mono"
                style={{ color: palette.textPrimary }}
              />
            </div>

            {apkDownloadUrl ? (
              <a
                href={apkDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-2xl text-xs font-semibold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                style={{ backgroundColor: palette.accent }}
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{strings.downloadApkBtn}</span>
              </a>
            ) : (
              <button
                disabled
                className="w-full py-2.5 px-4 rounded-2xl text-xs font-semibold text-white/50 bg-white/10 cursor-not-allowed"
              >
                {strings.downloadApkBtn}
              </button>
            )}

            {!isInstalled && (
              <button
                onClick={handleInstallWebApp}
                className="w-full py-2.5 px-4 rounded-2xl text-xs font-semibold border border-white/15 flex items-center justify-center gap-2 transition-colors hover:bg-white/5"
                style={{ color: palette.textPrimary }}
              >
                <Smartphone className="w-4 h-4 shrink-0" style={{ color: palette.accent }} />
                <span>{strings.installWebAppBtn}</span>
              </button>
            )}

            {showInstallHelp && (
              <p
                className="text-[11px] leading-relaxed text-center px-1"
                style={{ color: palette.textSecondary }}
              >
                {strings.installWebAppHint}
              </p>
            )}
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-4 w-full px-6 py-2.5 rounded-2xl text-xs font-semibold"
          style={{
            backgroundColor: isNativeAndroid ? palette.accent : 'rgba(255,255,255,0.08)',
            color: isNativeAndroid ? '#FFFFFF' : palette.textPrimary,
          }}
        >
          {strings.close}
        </button>
      </div>
    </div>
  );
};

export const AddToPlaylistModal: React.FC<{
  song: Song | null;
  playlists: Playlist[];
  strings: AppStrings;
  palette: GlassThemePalette;
  onClose: () => void;
  onAddSong: (playlistId: string, songId: string) => void;
  onCreatePlaylistWithSong: (name: string, songId: string) => void;
}> = ({
  song,
  playlists,
  strings,
  palette,
  onClose,
  onAddSong,
  onCreatePlaylistWithSong,
}) => {
  const [name, setName] = useState('');
  if (!song) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-[28px] border p-5 space-y-3"
        style={{
          backgroundColor: palette.sheetBg,
          borderColor: palette.borderColor,
          color: palette.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold">{strings.addToPlaylist}</h3>
          <button onClick={onClose}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1.5 max-h-44 overflow-y-auto">
          {playlists.map((pl) => (
            <button
              key={pl.id}
              onClick={() => {
                onAddSong(pl.id, song.id);
                onClose();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-sm text-left"
            >
              <ListPlus className="w-4 h-4 shrink-0" style={{ color: palette.accent }} />
              <span className="truncate">{pl.name}</span>
            </button>
          ))}
        </div>

        <div className="flex gap-2 pt-1">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={strings.playlistNameHint}
            className="flex-1 rounded-xl px-3 py-2 text-xs bg-white/5 border border-white/15 focus:outline-none"
          />
          <button
            onClick={() => {
              if (!name.trim()) return;
              onCreatePlaylistWithSong(name.trim(), song.id);
              setName('');
              onClose();
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
            style={{ backgroundColor: palette.accent }}
          >
            {strings.save}
          </button>
        </div>
      </div>
    </div>
  );
};
