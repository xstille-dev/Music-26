import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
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
import { GlassThemePalette, MeloxLogo } from './themes';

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
  const glassClass = palette.isLight ? 'liquid-glass-light' : 'liquid-glass';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-md flex items-end justify-center"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={`w-full max-w-md rounded-t-[28px] p-5 pb-7 max-h-[85vh] overflow-y-auto space-y-3 specular-border ${glassClass}`}
            style={
              {
                backgroundColor: palette.sheetBg,
                color: palette.textPrimary,
                '--specular-gradient': palette.specularBorderGradient,
              } as React.CSSProperties
            }
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-white/30 mx-auto mb-2" />

            <button
              onClick={() => {
                onClose();
                onRescan();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl hover:bg-white/5 text-sm font-medium text-left min-h-[44px]"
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
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl hover:bg-white/5 text-sm font-medium text-left min-h-[44px]"
                >
                  <FolderOpen className="w-4 h-4 shrink-0" style={{ color: palette.accent }} />
                  <span>{strings.menuSelectFolder}</span>
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onSelectFiles();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl hover:bg-white/5 text-sm font-medium text-left min-h-[44px]"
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
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl hover:bg-white/5 text-sm font-medium text-left min-h-[44px]"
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
                    className="py-2 px-2 rounded-xl text-xs font-semibold truncate transition-all min-h-[38px]"
                    style={{
                      backgroundColor:
                        sortOrder === key
                          ? palette.accent
                          : palette.isLight
                          ? 'rgba(15,23,42,0.06)'
                          : 'rgba(255,255,255,0.08)',
                      color: sortOrder === key ? palette.accentText : palette.textPrimary,
                      boxShadow: sortOrder === key ? `0 4px 12px ${palette.accentGlow}` : 'none',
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
                    className="py-2 px-2.5 rounded-xl text-xs font-semibold truncate transition-all min-h-[38px]"
                    style={{
                      backgroundColor:
                        glassTheme === key
                          ? palette.accent
                          : palette.isLight
                          ? 'rgba(15,23,42,0.06)'
                          : 'rgba(255,255,255,0.08)',
                      color: glassTheme === key ? palette.accentText : palette.textPrimary,
                      boxShadow: glassTheme === key ? `0 4px 12px ${palette.accentGlow}` : 'none',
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
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl hover:bg-white/5 text-sm font-medium text-left min-h-[44px]"
              >
                <Info className="w-4 h-4 shrink-0" style={{ color: palette.accent }} />
                <span>{strings.menuAbout}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const GITHUB_REPO_STORAGE_KEY = 'music26_github_repo';
const DEFAULT_GITHUB_REPO = 'xstille-dev/Music-26';

export const AboutModal: React.FC<{
  isOpen: boolean;
  isNativeAndroid: boolean;
  strings: AppStrings;
  palette: GlassThemePalette;
  onClose: () => void;
}> = ({ isOpen, isNativeAndroid, strings, palette, onClose }) => {
  const [githubRepo, setGithubRepo] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(GITHUB_REPO_STORAGE_KEY);
      if (!saved || saved === 'haydarzoda/music-26') {
        return DEFAULT_GITHUB_REPO;
      }
      return saved;
    } catch {
      return DEFAULT_GITHUB_REPO;
    }
  });
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const { canPrompt, isInstalled, install } = usePWAInstall();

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

  const glassClass = palette.isLight ? 'liquid-glass-light' : 'liquid-glass';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-5"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 18 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className={`w-full max-w-sm rounded-[28px] p-6 text-center specular-border ${glassClass}`}
            style={
              {
                backgroundColor: palette.sheetBg,
                color: palette.textPrimary,
                '--specular-gradient': palette.activeSpecularBorderGradient,
              } as React.CSSProperties
            }
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center mb-3">
              <MeloxLogo
                size={84}
                showFullArtwork
                className="rounded-2xl border-[#E8B84B]/55"
              />
            </div>
            <h3 className="text-xl font-bold tracking-tight">Мелокс · MELOX</h3>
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
                    placeholder={DEFAULT_GITHUB_REPO}
                    className="w-full rounded-xl px-3 py-2 text-xs bg-white/5 border border-white/20 focus:outline-none font-mono"
                    style={{ color: palette.textPrimary }}
                  />
                </div>

                {apkDownloadUrl ? (
                  <a
                    href={apkDownloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 transition-transform active:scale-95 min-h-[44px]"
                    style={{
                      backgroundColor: palette.accent,
                      color: palette.accentText,
                      boxShadow: `0 6px 18px ${palette.accentGlow}`,
                    }}
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>{strings.downloadApkBtn}</span>
                  </a>
                ) : (
                  <button
                    disabled
                    className="w-full py-2.5 px-4 rounded-2xl text-xs font-semibold text-white/50 bg-white/10 cursor-not-allowed min-h-[44px]"
                  >
                    {strings.downloadApkBtn}
                  </button>
                )}

                {!isInstalled && (
                  <button
                    onClick={handleInstallWebApp}
                    className="w-full py-2.5 px-4 rounded-2xl text-xs font-semibold border border-white/20 flex items-center justify-center gap-2 transition-colors hover:bg-white/5 min-h-[44px]"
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
              className="mt-4 w-full px-6 py-2.5 rounded-2xl text-xs font-semibold min-h-[42px]"
              style={{
                backgroundColor: isNativeAndroid ? palette.accent : 'rgba(255,255,255,0.1)',
                color: isNativeAndroid ? palette.accentText : palette.textPrimary,
              }}
            >
              {strings.close}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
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
  const glassClass = palette.isLight ? 'liquid-glass-light' : 'liquid-glass';

  return (
    <AnimatePresence>
      {song && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 18 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className={`w-full max-w-sm rounded-[28px] p-5 space-y-3 specular-border ${glassClass}`}
            style={
              {
                backgroundColor: palette.sheetBg,
                color: palette.textPrimary,
                '--specular-gradient': palette.specularBorderGradient,
              } as React.CSSProperties
            }
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">{strings.addToPlaylist}</h3>
              <button onClick={onClose} className="w-9 h-9 flex items-center justify-center">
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
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-sm text-left min-h-[44px]"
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
                className="flex-1 rounded-xl px-3 py-2 text-xs bg-white/5 border border-white/20 focus:outline-none"
              />
              <button
                onClick={() => {
                  if (!name.trim()) return;
                  onCreatePlaylistWithSong(name.trim(), song.id);
                  setName('');
                  onClose();
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold min-h-[40px]"
                style={{
                  backgroundColor: palette.accent,
                  color: palette.accentText,
                }}
              >
                {strings.save}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
