import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  FileAudio,
  FolderOpen,
  Heart,
  ListMusic,
  ListPlus,
  Loader2,
  MoreVertical,
  Music,
  Pause,
  Play,
  Plus,
  Search,
  SkipForward,
  Trash2,
} from 'lucide-react';
import {
  AddToPlaylistModal,
  AboutModal,
  GlassMenuSheet,
} from './components/MenuAndModals';
import { NowPlayingView } from './components/NowPlayingView';
import { GLASS_THEMES, Music26Icon } from './components/themes';
import { TRANSLATIONS } from './i18n/translations';
import {
  DeviceMusic,
  isNativeAndroid,
  mapNativeSongsToApp,
} from './plugins/deviceMusic';
import { parseAudioMetadata } from './services/id3Parser';
import { formatDurationMs } from './services/lrcParser';
import { resolveAutomaticLyrics } from './services/lyricsEngine';
import {
  loadBrowserTracks,
  loadFavorites,
  loadPlaylists,
  loadPreferences,
  saveBrowserTracks,
  saveFavorites,
  savePlaylists,
  savePreferences,
  StoredBrowserTrack,
} from './services/storageDb';
import {
  AppLanguage,
  GlassThemeMode,
  LibraryTab,
  LyricLine,
  LyricsFilterMode,
  Playlist,
  RepeatMode,
  Song,
  SortOrder,
} from './types/music';

function probeAudioDuration(url: string): Promise<number> {
  return new Promise((resolve) => {
    const audio = new Audio();
    const done = (val: number) => {
      audio.src = '';
      resolve(val);
    };
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => {
      const dur = Number.isFinite(audio.duration) ? Math.floor(audio.duration * 1000) : 0;
      done(dur);
    };
    audio.onerror = () => done(0);
    audio.src = url;
  });
}

export default function App() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const filesInputRef = useRef<HTMLInputElement | null>(null);

  const nativeAndroid = useMemo(() => isNativeAndroid(), []);

  // Preferences
  const [language, setLanguage] = useState<AppLanguage>('TJ');
  const [glassTheme, setGlassTheme] = useState<GlassThemeMode>('LIQUID_DARK');
  const [sortOrder, setSortOrder] = useState<SortOrder>('TITLE');
  const [tilt8DEnabled, setTilt8DEnabled] = useState(true);

  // Library state (Zero hardcoded demo songs)
  const [songs, setSongs] = useState<Song[]>([]);
  const [nativePermissionGranted, setNativePermissionGranted] = useState<boolean>(!nativeAndroid);
  const [isScanning, setIsScanning] = useState(false);
  const [selectedTab, setSelectedTab] = useState<LibraryTab>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  // Playback state (pure unmodified stereo audio via HTML5 <audio>)
  const [currentSongId, setCurrentSongId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>('OFF');

  // Lyrics state (100% automatic)
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const [lyricsFromCache, setLyricsFromCache] = useState(false);
  const [lyricsSource, setLyricsSource] = useState<'synced' | 'embedded' | 'plain' | 'none'>('none');
  const [lyricsFilter, setLyricsFilter] = useState<LyricsFilterMode>('ALL');

  // Navigation & Overlays
  const [showNowPlaying, setShowNowPlaying] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [songForPlaylist, setSongForPlaylist] = useState<Song | null>(null);

  const strings = TRANSLATIONS[language];
  const palette = GLASS_THEMES[glassTheme];
  const glassClass = palette.isLight ? 'liquid-glass-light' : 'liquid-glass';

  const currentSong = useMemo(
    () => songs.find((s) => s.id === currentSongId) ?? null,
    [songs, currentSongId]
  );

  // Load persisted preferences, favorites, playlists, and scan device / IndexedDB on launch
  useEffect(() => {
    let active = true;
    (async () => {
      const [prefs, favList, savedPlaylists] = await Promise.all([
        loadPreferences(),
        loadFavorites(),
        loadPlaylists(),
      ]);
      if (!active) return;

      setLanguage(prefs.language);
      setGlassTheme(prefs.glassTheme);
      setSortOrder(prefs.sortOrder);
      setTilt8DEnabled(prefs.tilt8DEnabled);
      setFavorites(new Set(favList));
      setPlaylists(savedPlaylists);

      if (nativeAndroid) {
        await scanNativeDeviceMusic();
      } else {
        const storedTracks = await loadBrowserTracks();
        if (!active) return;
        const mapped: Song[] = storedTracks.map((t) => ({
          id: t.id,
          title: t.title,
          artist: t.artist,
          album: t.album,
          durationMs: t.durationMs,
          dateAdded: t.dateAdded,
          audioUrl: URL.createObjectURL(t.fileBlob),
          albumArtUrl: t.artBlob ? URL.createObjectURL(t.artBlob) : undefined,
          embeddedLyrics: t.embeddedLyrics,
          source: 'browser',
        }));
        setSongs(mapped);
      }
    })();

    return () => {
      active = false;
    };
  }, [nativeAndroid]);

  // Persist preference changes
  useEffect(() => {
    savePreferences({ language, glassTheme, sortOrder, tilt8DEnabled });
  }, [language, glassTheme, sortOrder, tilt8DEnabled]);

  const scanNativeDeviceMusic = async () => {
    setIsScanning(true);
    try {
      const res = await DeviceMusic.scanMusic();
      setNativePermissionGranted(res.granted);
      if (res.granted && Array.isArray(res.songs)) {
        setSongs(mapNativeSongsToApp(res.songs));
      }
    } catch {
      setNativePermissionGranted(false);
    } finally {
      setIsScanning(false);
    }
  };

  const handleBrowserFilesImport = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setIsScanning(true);

    try {
      const audioFiles = Array.from(fileList).filter(
        (f) =>
          f.type.startsWith('audio/') ||
          /\.(mp3|m4a|flac|wav|ogg|aac|opus|wma|webm)$/i.test(f.name)
      );

      const storedToSave: StoredBrowserTrack[] = [];
      const newSongs: Song[] = [];

      for (const file of audioFiles) {
        const audioUrl = URL.createObjectURL(file);
        const [meta, probedDuration] = await Promise.all([
          parseAudioMetadata(file),
          probeAudioDuration(audioUrl),
        ]);

        let artBlob: Blob | undefined;
        if (meta.albumArtUrl) {
          try {
            artBlob = await fetch(meta.albumArtUrl).then((r) => r.blob());
          } catch {
            artBlob = undefined;
          }
        }

        const id = `browser_${file.name}_${file.size}_${file.lastModified}`;
        const dateAdded = Math.floor(file.lastModified / 1000) || Math.floor(Date.now() / 1000);

        storedToSave.push({
          id,
          title: meta.title,
          artist: meta.artist,
          album: meta.album,
          durationMs: probedDuration,
          dateAdded,
          fileBlob: file,
          artBlob,
          embeddedLyrics: meta.embeddedLyrics,
        });

        newSongs.push({
          id,
          title: meta.title,
          artist: meta.artist,
          album: meta.album,
          durationMs: probedDuration,
          dateAdded,
          audioUrl,
          albumArtUrl: meta.albumArtUrl,
          embeddedLyrics: meta.embeddedLyrics,
          source: 'browser',
        });
      }

      if (storedToSave.length > 0) {
        await saveBrowserTracks(storedToSave);
        setSongs((prev) => {
          const byId = new Map(prev.map((s) => [s.id, s]));
          newSongs.forEach((s) => byId.set(s.id, s));
          return Array.from(byId.values());
        });
      }
    } finally {
      setIsScanning(false);
    }
  };

  // Accurate 250ms position & duration synchronization (fixes 0:00 / 0:00)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const audio = audioRef.current;
      if (!audio) return;
      if (Number.isFinite(audio.currentTime)) {
        setPositionMs(Math.floor(audio.currentTime * 1000));
      }
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDurationMs(Math.floor(audio.duration * 1000));
      } else if (currentSong && currentSong.durationMs > 0) {
        setDurationMs(currentSong.durationMs);
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [currentSong]);

  // 100% Automatic Lyrics Fetch + Tajik Transliteration + Tajik Translation whenever song changes
  useEffect(() => {
    if (!currentSong) {
      setLyrics([]);
      setLyricsLoading(false);
      setLyricsFromCache(false);
      setLyricsSource('none');
      return;
    }

    let cancelled = false;
    setLyricsLoading(true);
    setLyrics([]);

    resolveAutomaticLyrics(currentSong)
      .then((res) => {
        if (cancelled) return;
        setLyrics(res.lines);
        setLyricsFromCache(res.fromCache);
        setLyricsSource(res.source);
      })
      .finally(() => {
        if (!cancelled) setLyricsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentSong?.id]);

  const filteredSongs = useMemo(() => {
    let base = [...songs];
    if (selectedTab === 'FAVORITES') {
      base = base.filter((s) => favorites.has(s.id));
    } else if (selectedTab === 'PLAYLISTS' && selectedPlaylistId) {
      const pl = playlists.find((p) => p.id === selectedPlaylistId);
      const ids = new Set(pl?.songIds ?? []);
      base = base.filter((s) => ids.has(s.id));
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      base = base.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.artist.toLowerCase().includes(q) ||
          s.album.toLowerCase().includes(q)
      );
    }

    if (sortOrder === 'TITLE') base.sort((a, b) => a.title.localeCompare(b.title));
    if (sortOrder === 'ARTIST') base.sort((a, b) => a.artist.localeCompare(b.artist));
    if (sortOrder === 'RECENT') base.sort((a, b) => b.dateAdded - a.dateAdded);
    return base;
  }, [songs, selectedTab, favorites, playlists, selectedPlaylistId, searchQuery, sortOrder]);

  const playSong = (song: Song) => {
    const audio = audioRef.current;
    if (!audio) return;
    setCurrentSongId(song.id);
    setPositionMs(0);
    setDurationMs(song.durationMs);
    audio.src = song.audioUrl;
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!currentSong && filteredSongs.length > 0) {
      playSong(filteredSongs[0]);
      return;
    }
    if (audio.paused) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const playNext = () => {
    const pool = filteredSongs.length > 0 ? filteredSongs : songs;
    if (pool.length === 0) return;
    if (shuffle) {
      const randomSong = pool[Math.floor(Math.random() * pool.length)];
      playSong(randomSong);
      return;
    }
    const idx = pool.findIndex((s) => s.id === currentSongId);
    const next = pool[(idx + 1) % pool.length];
    if (next) playSong(next);
  };

  const playPrev = () => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setPositionMs(0);
      return;
    }
    const pool = filteredSongs.length > 0 ? filteredSongs : songs;
    if (pool.length === 0) return;
    const idx = pool.findIndex((s) => s.id === currentSongId);
    const prev = pool[(idx - 1 + pool.length) % pool.length];
    if (prev) playSong(prev);
  };

  const seekTo = (ms: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, ms / 1000);
    setPositionMs(ms);
  };

  const toggleFavorite = (songId: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(songId)) next.delete(songId);
      else next.add(songId);
      saveFavorites(Array.from(next));
      return next;
    });
  };

  const updatePlaylists = (next: Playlist[]) => {
    setPlaylists(next);
    savePlaylists(next);
  };

  const handleCreatePlaylist = (name: string) => {
    if (!name.trim()) return;
    const created: Playlist = {
      id: `pl_${Date.now()}`,
      name: name.trim(),
      songIds: [],
      createdAt: Date.now(),
    };
    updatePlaylists([created, ...playlists]);
    setNewPlaylistName('');
  };

  const handleAddSongToPlaylist = (playlistId: string, songId: string) => {
    updatePlaylists(
      playlists.map((pl) =>
        pl.id === playlistId && !pl.songIds.includes(songId)
          ? { ...pl, songIds: [...pl.songIds, songId] }
          : pl
      )
    );
  };

  const handleCreatePlaylistWithSong = (name: string, songId: string) => {
    const created: Playlist = {
      id: `pl_${Date.now()}`,
      name: name.trim(),
      songIds: [songId],
      createdAt: Date.now(),
    };
    updatePlaylists([created, ...playlists]);
  };

  return (
    <div
      className="h-full w-full relative overflow-hidden transition-colors duration-500"
      style={{
        backgroundColor: palette.bgBase,
        backgroundImage: palette.meshGradient,
        color: palette.textPrimary,
      }}
    >
      {/* Hidden pure-stereo HTML5 Audio Element (Zero 8D audio DSP) */}
      <audio
        ref={audioRef}
        onLoadedMetadata={() => {
          const audio = audioRef.current;
          if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
            setDurationMs(Math.floor(audio.duration * 1000));
          }
        }}
        onDurationChange={() => {
          const audio = audioRef.current;
          if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
            setDurationMs(Math.floor(audio.duration * 1000));
          }
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          if (repeat === 'ONE' && audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(() => {});
          } else {
            playNext();
          }
        }}
      />

      {/* Hidden Browser File/Folder Inputs */}
      <input
        ref={folderInputRef}
        type="file"
        multiple
        accept="audio/*"
        webkitdirectory=""
        className="hidden"
        onChange={(e) => handleBrowserFilesImport(e.target.files)}
      />
      <input
        ref={filesInputRef}
        type="file"
        multiple
        accept="audio/*"
        className="hidden"
        onChange={(e) => handleBrowserFilesImport(e.target.files)}
      />

      {showNowPlaying && currentSong ? (
        <NowPlayingView
          song={currentSong}
          isPlaying={isPlaying}
          positionMs={positionMs}
          durationMs={durationMs}
          shuffle={shuffle}
          repeat={repeat}
          isFavorite={favorites.has(currentSong.id)}
          tilt8DEnabled={tilt8DEnabled}
          lyrics={lyrics}
          lyricsLoading={lyricsLoading}
          lyricsFromCache={lyricsFromCache}
          lyricsSource={lyricsSource}
          lyricsFilter={lyricsFilter}
          strings={strings}
          palette={palette}
          onSelectLyricsFilter={setLyricsFilter}
          onCollapse={() => setShowNowPlaying(false)}
          onOpenMenu={() => setShowMenu(true)}
          onSeek={seekTo}
          onTogglePlayPause={togglePlayPause}
          onPrev={playPrev}
          onNext={playNext}
          onToggleShuffle={() => setShuffle(!shuffle)}
          onCycleRepeat={() =>
            setRepeat(repeat === 'OFF' ? 'ALL' : repeat === 'ALL' ? 'ONE' : 'OFF')
          }
          onToggleFavorite={() => toggleFavorite(currentSong.id)}
        />
      ) : (
        /* HOME / LIBRARY SCREEN */
        <div className="h-full w-full max-w-md mx-auto flex flex-col px-4 pt-3 pb-3 relative">
          {/* 1. Minimal Top Bar: Coral-red Icon + strictly "Music 26", TJ|EN|RU pill, single ⋮ button */}
          <header className="flex items-center justify-between py-2 shrink-0">
            <div className="flex items-center gap-2.5">
              <Music26Icon size={34} />
              <span className="text-[20px] font-bold tracking-tight whitespace-nowrap">
                Music 26
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div
                className={`flex items-center p-0.5 rounded-full border ${glassClass}`}
                style={{
                  backgroundColor: palette.glassBg,
                  borderColor: palette.borderColor,
                }}
              >
                {(['TJ', 'EN', 'RU'] as AppLanguage[]).map((code) => {
                  const active = language === code;
                  return (
                    <button
                      key={code}
                      onClick={() => setLanguage(code)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors"
                      style={{
                        backgroundColor: active ? palette.accent : 'transparent',
                        color: active ? '#FFFFFF' : palette.textSecondary,
                      }}
                    >
                      {code}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setShowMenu(true)}
                className={`w-9 h-9 rounded-full flex items-center justify-center border active:scale-95 transition-transform ${glassClass}`}
                style={{
                  backgroundColor: palette.glassBg,
                  borderColor: palette.borderColor,
                }}
                aria-label="Menu"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* 2. Glass Search Bar */}
          <div
            className={`mt-2 rounded-[22px] h-11 px-4 flex items-center gap-2.5 border shrink-0 ${glassClass}`}
            style={{
              backgroundColor: palette.glassBg,
              borderColor: palette.borderColor,
            }}
          >
            <Search className="w-4 h-4 shrink-0" style={{ color: palette.textSecondary }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={strings.searchHint}
              className="w-full bg-transparent text-sm focus:outline-none placeholder:opacity-70"
              style={{ color: palette.textPrimary }}
            />
          </div>

          {/* 3. 3 Filter Pills (Ҳама | Дӯстдошта | Плейлистҳо) */}
          <div className="grid grid-cols-3 gap-2 mt-3 shrink-0">
            {(
              [
                ['ALL', strings.tabAll],
                ['FAVORITES', strings.tabFavorites],
                ['PLAYLISTS', strings.tabPlaylists],
              ] as [LibraryTab, string][]
            ).map(([tabKey, label]) => {
              const active = selectedTab === tabKey;
              return (
                <button
                  key={tabKey}
                  onClick={() => {
                    setSelectedTab(tabKey);
                    if (tabKey !== 'PLAYLISTS') setSelectedPlaylistId(null);
                  }}
                  className={`h-9 rounded-2xl text-xs font-semibold px-2 truncate border transition-colors ${glassClass}`}
                  style={{
                    backgroundColor: active ? palette.accent : palette.glassBg,
                    borderColor: active ? 'rgba(255,255,255,0.42)' : palette.borderColor,
                    color: active ? '#FFFFFF' : palette.textSecondary,
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* 4. Scrollable Library Content */}
          <div
            className={`flex-1 overflow-y-auto no-scrollbar mt-3 space-y-2.5 ${
              currentSong ? 'pb-24' : 'pb-4'
            }`}
          >
            {isScanning ? (
              <div className="h-full flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin" style={{ color: palette.accent }} />
                <p className="text-sm" style={{ color: palette.textSecondary }}>
                  {strings.scanningDevice}
                </p>
              </div>
            ) : nativeAndroid && !nativePermissionGranted && songs.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <div
                  className={`w-full rounded-[28px] border p-7 text-center ${glassClass}`}
                  style={{
                    backgroundColor: palette.glassElevatedBg,
                    borderColor: palette.borderColor,
                  }}
                >
                  <div className="flex justify-center mb-4">
                    <Music26Icon size={56} />
                  </div>
                  <h2 className="text-base font-bold">{strings.importTitle}</h2>
                  <p
                    className="text-xs mt-2 leading-relaxed"
                    style={{ color: palette.textSecondary }}
                  >
                    {strings.permissionSubtitle}
                  </p>
                  <button
                    onClick={scanNativeDeviceMusic}
                    className="mt-5 px-6 py-3 rounded-2xl text-sm font-semibold text-white"
                    style={{ backgroundColor: palette.accent }}
                  >
                    {strings.grantPermissionBtn}
                  </button>
                </div>
              </div>
            ) : !nativeAndroid && songs.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <div
                  className={`w-full rounded-[28px] border p-7 text-center ${glassClass}`}
                  style={{
                    backgroundColor: palette.glassElevatedBg,
                    borderColor: palette.borderColor,
                  }}
                >
                  <div className="flex justify-center mb-4">
                    <Music26Icon size={56} />
                  </div>
                  <h2 className="text-base font-bold">{strings.importTitle}</h2>
                  <p
                    className="text-xs mt-2 leading-relaxed"
                    style={{ color: palette.textSecondary }}
                  >
                    {strings.importSubtitle}
                  </p>
                  <div className="mt-5 flex flex-col gap-2.5">
                    <button
                      onClick={() => folderInputRef.current?.click()}
                      className="w-full py-3 px-4 rounded-2xl text-sm font-semibold text-white flex items-center justify-center gap-2"
                      style={{ backgroundColor: palette.accent }}
                    >
                      <FolderOpen className="w-4 h-4" />
                      <span>{strings.pickFolderBtn}</span>
                    </button>
                    <button
                      onClick={() => filesInputRef.current?.click()}
                      className="w-full py-2.5 px-4 rounded-2xl text-xs font-semibold border flex items-center justify-center gap-2"
                      style={{
                        borderColor: palette.borderColor,
                        backgroundColor: palette.glassBg,
                        color: palette.textPrimary,
                      }}
                    >
                      <FileAudio className="w-4 h-4" />
                      <span>{strings.pickFilesBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : selectedTab === 'PLAYLISTS' && !selectedPlaylistId ? (
              <div className="space-y-2.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newPlaylistName}
                    onChange={(e) => setNewPlaylistName(e.target.value)}
                    placeholder={strings.playlistNameHint}
                    className={`flex-1 rounded-2xl px-3.5 py-2.5 text-xs border bg-transparent focus:outline-none ${glassClass}`}
                    style={{
                      backgroundColor: palette.glassBg,
                      borderColor: palette.borderColor,
                    }}
                  />
                  <button
                    onClick={() => handleCreatePlaylist(newPlaylistName)}
                    className="px-4 rounded-2xl text-xs font-semibold text-white flex items-center gap-1.5 shrink-0"
                    style={{ backgroundColor: palette.accent }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>{strings.createPlaylist}</span>
                  </button>
                </div>

                {playlists.length === 0 ? (
                  <div
                    className={`rounded-3xl border p-6 text-center text-xs ${glassClass}`}
                    style={{
                      backgroundColor: palette.glassBg,
                      borderColor: palette.borderColor,
                      color: palette.textSecondary,
                    }}
                  >
                    {strings.noPlaylists}
                  </div>
                ) : (
                  playlists.map((pl) => (
                    <div
                      key={pl.id}
                      onClick={() => setSelectedPlaylistId(pl.id)}
                      className={`rounded-3xl border p-3.5 flex items-center gap-3 cursor-pointer ${glassClass}`}
                      style={{
                        backgroundColor: palette.glassBg,
                        borderColor: palette.borderColor,
                      }}
                    >
                      <div
                        className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${palette.accent}24` }}
                      >
                        <ListMusic className="w-5 h-5" style={{ color: palette.accent }} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold truncate">{pl.name}</p>
                        <p className="text-xs" style={{ color: palette.textSecondary }}>
                          {pl.songIds.length} {strings.tracksUnit}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          updatePlaylists(playlists.filter((p) => p.id !== pl.id));
                        }}
                        className="p-2"
                        style={{ color: palette.textSecondary }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            ) : filteredSongs.length === 0 ? (
              <div className="space-y-3">
                {selectedTab === 'PLAYLISTS' && selectedPlaylistId && (
                  <button
                    onClick={() => setSelectedPlaylistId(null)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-medium ${glassClass}`}
                    style={{
                      backgroundColor: palette.glassBg,
                      borderColor: palette.borderColor,
                    }}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{strings.backToPlaylists}</span>
                  </button>
                )}
                <div
                  className={`rounded-3xl border p-6 text-center text-xs ${glassClass}`}
                  style={{
                    backgroundColor: palette.glassBg,
                    borderColor: palette.borderColor,
                    color: palette.textSecondary,
                  }}
                >
                  {selectedTab === 'FAVORITES' ? strings.emptyFavorites : strings.emptySongs}
                </div>
              </div>
            ) : (
              <>
                {selectedTab === 'PLAYLISTS' && selectedPlaylistId && (
                  <button
                    onClick={() => setSelectedPlaylistId(null)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-medium mb-1 ${glassClass}`}
                    style={{
                      backgroundColor: palette.glassBg,
                      borderColor: palette.borderColor,
                    }}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>
                      {playlists.find((p) => p.id === selectedPlaylistId)?.name ??
                        strings.backToPlaylists}
                    </span>
                  </button>
                )}

                {filteredSongs.map((song) => {
                  const isActive = song.id === currentSongId;
                  const isFav = favorites.has(song.id);
                  return (
                    <div
                      key={song.id}
                      onClick={() => {
                        playSong(song);
                        setShowNowPlaying(true);
                      }}
                      className={`rounded-[24px] border p-2.5 flex items-center gap-3 cursor-pointer transition-colors ${glassClass}`}
                      style={{
                        backgroundColor: isActive
                          ? palette.glassElevatedBg
                          : palette.glassBg,
                        borderColor: isActive ? palette.accent : palette.borderColor,
                      }}
                    >
                      <div
                        className="w-12 h-12 rounded-2xl overflow-hidden flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${palette.accent}24` }}
                      >
                        {song.albumArtUrl ? (
                          <img
                            src={song.albumArtUrl}
                            alt={song.album}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <Music
                            className="w-5 h-5"
                            style={{ color: isActive ? palette.accent : palette.textPrimary }}
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          {isActive && (
                            <div
                              className="flex items-end gap-[2px] h-3.5 shrink-0"
                              aria-hidden="true"
                            >
                              <span
                                className={`w-[2.5px] h-full rounded-full ${isPlaying ? 'eq-1' : 'h-1.5'}`}
                                style={{ backgroundColor: palette.accent }}
                              />
                              <span
                                className={`w-[2.5px] h-full rounded-full ${isPlaying ? 'eq-2' : 'h-3'}`}
                                style={{ backgroundColor: palette.accent }}
                              />
                              <span
                                className={`w-[2.5px] h-full rounded-full ${isPlaying ? 'eq-3' : 'h-2'}`}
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
                          setSongForPlaylist(song);
                        }}
                        className="p-2"
                        style={{ color: palette.textSecondary }}
                        aria-label={strings.addToPlaylist}
                      >
                        <ListPlus className="w-4 h-4" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(song.id);
                        }}
                        className="p-2"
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
                })}
              </>
            )}
          </div>

          {/* 5. Floating Liquid Glass Mini-Player */}
          {currentSong && (
            <div
              onClick={() => setShowNowPlaying(true)}
              className={`absolute bottom-3 left-4 right-4 rounded-[26px] border overflow-hidden cursor-pointer ${glassClass}`}
              style={{
                backgroundColor: palette.glassElevatedBg,
                borderColor: palette.borderColor,
              }}
            >
              <div className="px-3 py-2.5 flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-2xl overflow-hidden flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${palette.accent}28` }}
                >
                  {currentSong.albumArtUrl ? (
                    <img
                      src={currentSong.albumArtUrl}
                      alt={currentSong.album}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <Music className="w-5 h-5" style={{ color: palette.accent }} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{currentSong.title}</p>
                  <p className="text-xs truncate" style={{ color: palette.textSecondary }}>
                    {currentSong.artist}
                  </p>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlayPause();
                  }}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: palette.accent }}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 ml-0.5" />
                  )}
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    playNext();
                  }}
                  className="p-2 shrink-0"
                  aria-label="Next"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <div className="h-[2.5px] bg-white/10">
                <div
                  className="h-full transition-all duration-200"
                  style={{
                    width: `${
                      (durationMs || currentSong.durationMs) > 0
                        ? Math.min(
                            100,
                            (positionMs / (durationMs || currentSong.durationMs)) * 100
                          )
                        : 0
                    }%`,
                    backgroundColor: palette.accent,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Three-Dots Glass Menu Sheet */}
      <GlassMenuSheet
        isOpen={showMenu}
        isNativeAndroid={nativeAndroid}
        sortOrder={sortOrder}
        glassTheme={glassTheme}
        tilt8DEnabled={tilt8DEnabled}
        strings={strings}
        palette={palette}
        onClose={() => setShowMenu(false)}
        onRescan={() => {
          if (nativeAndroid) {
            scanNativeDeviceMusic();
          } else {
            folderInputRef.current?.click();
          }
        }}
        onSelectFolder={() => folderInputRef.current?.click()}
        onSelectFiles={() => filesInputRef.current?.click()}
        onShufflePlay={() => {
          if (songs.length > 0) {
            setShuffle(true);
            playSong(songs[Math.floor(Math.random() * songs.length)]);
            setShowNowPlaying(true);
          }
        }}
        onChangeSort={setSortOrder}
        onChangeTheme={setGlassTheme}
        onToggleTilt8D={setTilt8DEnabled}
        onOpenAbout={() => setShowAbout(true)}
      />

      <AboutModal
        isOpen={showAbout}
        isNativeAndroid={nativeAndroid}
        strings={strings}
        palette={palette}
        onClose={() => setShowAbout(false)}
      />

      <AddToPlaylistModal
        song={songForPlaylist}
        playlists={playlists}
        strings={strings}
        palette={palette}
        onClose={() => setSongForPlaylist(null)}
        onAddSong={handleAddSongToPlaylist}
        onCreatePlaylistWithSong={handleCreatePlaylistWithSong}
      />
    </div>
  );
}
