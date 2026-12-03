import { AppLanguage } from '../types/music';

export interface AppStrings {
  brandName: string;
  searchHint: string;
  tabAll: string;
  tabFavorites: string;
  tabPlaylists: string;
  importTitle: string;
  importSubtitle: string;
  pickFolderBtn: string;
  pickFilesBtn: string;
  grantPermissionBtn: string;
  permissionSubtitle: string;
  scanningDevice: string;
  emptySongs: string;
  emptyFavorites: string;
  createPlaylist: string;
  playlistNameHint: string;
  noPlaylists: string;
  backToPlaylists: string;
  tracksUnit: string;
  addToPlaylist: string;
  save: string;
  cancel: string;
  close: string;
  menuRescan: string;
  menuSelectFolder: string;
  menuSelectFiles: string;
  menuShufflePlay: string;
  menuSortBy: string;
  sortTitle: string;
  sortArtist: string;
  sortRecent: string;
  menuGlassTheme: string;
  themeLiquidDark: string;
  themeFrostedPearl: string;
  themeAuroraBlue: string;
  themeRubySunset: string;
  menuTilt8D: string;
  menuAbout: string;
  aboutCredit: string;
  aboutDescription: string;
  aboutModalTitle: string;
  githubRepoLabel: string;
  githubRepoPlaceholder: string;
  downloadApkBtn: string;
  installWebAppBtn: string;
  installWebAppHint: string;
  lyricsTabAll: string;
  lyricsTabOriginal: string;
  lyricsTabEmpty: string;
  layerOriginal: string;
  layerPronunciation: string;
  layerTranslation: string;
  fetchingLyrics: string;
  lyricsNotFound: string;
  lyricsOfflineCached: string;
  lyricsSourceSynced: string;
  lyricsSyncBtn: string;
  langTajik: string;
  langEnglish: string;
  langRussian: string;
}

export const TRANSLATIONS: Record<AppLanguage, AppStrings> = {
  TJ: {
    brandName: 'Мелокс',
    searchHint: 'Ҷустуҷӯи суруд ва сароянда...',
    tabAll: 'Ҳама',
    tabFavorites: 'Дӯстдошта',
    tabPlaylists: 'Плейлистҳо',
    importTitle: 'Мусиқии дастгоҳро илова кунед',
    importSubtitle: 'Барои пахши сурудҳо ҷузвдони Music ё файлҳои аудиоиро аз дастгоҳи худ интихоб кунед.',
    pickFolderBtn: 'Интихоби ҷузвдони Music',
    pickFilesBtn: 'Интихоби сурудҳо',
    grantPermissionBtn: 'Иҷозат додан',
    permissionSubtitle: 'Барои дарёфт ва пахши сурудҳои дохили телефони шумо иҷозат диҳед.',
    scanningDevice: 'Сканкунии сурудҳои дастгоҳ...',
    emptySongs: 'Сурудҳо ёфт нашуданд',
    emptyFavorites: 'Ҳоло ягон суруди дӯстдошта нест',
    createPlaylist: 'Плейлисти нав',
    playlistNameHint: 'Номи плейлист...',
    noPlaylists: 'Ҳоло плейлист сохта нашудааст',
    backToPlaylists: 'Ҳамаи плейлистҳо',
    tracksUnit: 'суруд',
    addToPlaylist: 'Илова ба плейлист',
    save: 'Захира',
    cancel: 'Бекор',
    close: 'Пӯшидан',
    menuRescan: 'Аз нав скан кардани мусиқӣ',
    menuSelectFolder: 'Интихоби ҷузвдони Music',
    menuSelectFiles: 'Интихоби файлҳои аудио',
    menuShufflePlay: 'Навозиши омехта',
    menuSortBy: 'Тартиб додан',
    sortTitle: 'Аз рӯи ном',
    sortArtist: 'Аз рӯи сароянда',
    sortRecent: 'Охиринҳо',
    menuGlassTheme: 'Мавзӯи шишагин',
    themeLiquidDark: 'Liquid Dark',
    themeFrostedPearl: 'Frosted Pearl Light',
    themeAuroraBlue: 'Aurora Blue',
    themeRubySunset: 'Ruby Sunset',
    menuTilt8D: 'Ҳаракати 8D (Гироскоп)',
    menuAbout: 'Дар бораи мо',
    aboutCredit: 'Created by Haydarzoda',
    aboutDescription: 'Плеери мусиқии Мелокс (MELOX) бо интерфейси шишагини iOS 26 Liquid Glass, дарёфти худкори матн, тарзи хондан ва тарҷума.',
    aboutModalTitle: 'Дар бораи мо',
    githubRepoLabel: 'Анбори GitHub (GitHub Repository)',
    githubRepoPlaceholder: 'xstille-dev/Music-26',
    downloadApkBtn: 'Зеркашии APK (Download Real APK)',
    installWebAppBtn: 'Насби фаврӣ (Install Web App)',
    installWebAppHint: 'Агар тугма фаъол нашавад, саҳифаро дар браузери Chrome/Safari кушоед ва «Add to Home Screen»-ро пахш кунед.',
    lyricsTabAll: 'Ҳамааш',
    lyricsTabOriginal: 'Танҳо матн',
    lyricsTabEmpty: 'Бе матн',
    layerOriginal: 'Матни аслӣ',
    layerPronunciation: 'Тарзи хондан',
    layerTranslation: 'Тарҷума',
    fetchingLyrics: 'Дарёфти худкори матн ва тарҷума...',
    lyricsNotFound: 'Матни ҳамоҳанг барои ин суруд дар базаи онлайн ёфт нашуд.',
    lyricsOfflineCached: 'Аз хотираи офлайн бор шуд',
    lyricsSourceSynced: 'Матни ҳамоҳангшуда',
    lyricsSyncBtn: 'Ҳамоҳанг',
    langTajik: 'Тоҷикӣ',
    langEnglish: 'Англисӣ',
    langRussian: 'Русӣ',
  },
  EN: {
    brandName: 'MELOX',
    searchHint: 'Search songs and artists...',
    tabAll: 'All',
    tabFavorites: 'Favorites',
    tabPlaylists: 'Playlists',
    importTitle: 'Load Your Device Music',
    importSubtitle: 'Select your Music folder or audio files to play with pure stereo fidelity and automatic 3-layer lyrics.',
    pickFolderBtn: 'Select Music Folder',
    pickFilesBtn: 'Select Audio Files',
    grantPermissionBtn: 'Allow',
    permissionSubtitle: 'Grant audio access so Melox can scan and play all songs stored on your phone.',
    scanningDevice: 'Scanning device audio...',
    emptySongs: 'No audio tracks found',
    emptyFavorites: 'No favorite songs yet',
    createPlaylist: 'New Playlist',
    playlistNameHint: 'Playlist name...',
    noPlaylists: 'No playlists created yet',
    backToPlaylists: 'All Playlists',
    tracksUnit: 'tracks',
    addToPlaylist: 'Add to Playlist',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    menuRescan: 'Rescan Device Music',
    menuSelectFolder: 'Select Music Folder',
    menuSelectFiles: 'Select Audio Files',
    menuShufflePlay: 'Shuffle Playback',
    menuSortBy: 'Sort By',
    sortTitle: 'Title',
    sortArtist: 'Artist',
    sortRecent: 'Recent',
    menuGlassTheme: 'Glass Theme',
    themeLiquidDark: 'Liquid Dark',
    themeFrostedPearl: 'Frosted Pearl Light',
    themeAuroraBlue: 'Aurora Blue',
    themeRubySunset: 'Ruby Sunset',
    menuTilt8D: '8D Lyrics Tilt',
    menuAbout: 'About',
    aboutCredit: 'Created by Haydarzoda',
    aboutDescription: 'MELOX Liquid Glass music player featuring automatic synced lyrics, phonetic reading guides, and line-by-line translations.',
    aboutModalTitle: 'About',
    githubRepoLabel: 'GitHub Repository',
    githubRepoPlaceholder: 'xstille-dev/Music-26',
    downloadApkBtn: 'Зеркашии APK (Download Real APK)',
    installWebAppBtn: 'Насби фаврӣ (Install Web App)',
    installWebAppHint: 'Open this app directly in Chrome or Safari and choose Add to Home Screen if prompted.',
    lyricsTabAll: 'All',
    lyricsTabOriginal: 'Lyrics Only',
    lyricsTabEmpty: 'No Lyrics',
    layerOriginal: 'Original',
    layerPronunciation: 'Pronunciation',
    layerTranslation: 'Translation',
    fetchingLyrics: 'Automatically fetching synced lyrics and translation...',
    lyricsNotFound: 'No synced lyrics were found online for this track.',
    lyricsOfflineCached: 'Loaded from offline cache',
    lyricsSourceSynced: 'Synced lyrics',
    lyricsSyncBtn: 'Sync / Follow',
    langTajik: 'Tajik',
    langEnglish: 'English',
    langRussian: 'Russian',
  },
  RU: {
    brandName: 'Мелокс',
    searchHint: 'Поиск песен и исполнителей...',
    tabAll: 'Все',
    tabFavorites: 'Избранное',
    tabPlaylists: 'Плейлисты',
    importTitle: 'Добавьте музыку с устройства',
    importSubtitle: 'Выберите папку Music или аудиофайлы для чистого стерео-звука и автоматического перевода текста.',
    pickFolderBtn: 'Выбрать папку Music',
    pickFilesBtn: 'Выбрать аудиофайлы',
    grantPermissionBtn: 'Разрешить',
    permissionSubtitle: 'Разрешите доступ к аудио, чтобы Мелокс просканировал и воспроизвел все треки на телефоне.',
    scanningDevice: 'Сканирование музыки на устройстве...',
    emptySongs: 'Аудиофайлы не найдены',
    emptyFavorites: 'Нет избранных треков',
    createPlaylist: 'Новый плейлист',
    playlistNameHint: 'Название плейлиста...',
    noPlaylists: 'Плейлисты ещё не созданы',
    backToPlaylists: 'Все плейлисты',
    tracksUnit: 'треков',
    addToPlaylist: 'Добавить в плейлист',
    save: 'Сохранить',
    cancel: 'Отмена',
    close: 'Закрыть',
    menuRescan: 'Пересканировать музыку',
    menuSelectFolder: 'Выбрать папку Music',
    menuSelectFiles: 'Выбрать аудиофайлы',
    menuShufflePlay: 'Перемешать всё',
    menuSortBy: 'Сортировка',
    sortTitle: 'По названию',
    sortArtist: 'По исполнителю',
    sortRecent: 'Недавние',
    menuGlassTheme: 'Стеклянная тема',
    themeLiquidDark: 'Liquid Dark',
    themeFrostedPearl: 'Frosted Pearl Light',
    themeAuroraBlue: 'Aurora Blue',
    themeRubySunset: 'Ruby Sunset',
    menuTilt8D: '8D наклон текста',
    menuAbout: 'О приложении',
    aboutCredit: 'Created by Haydarzoda',
    aboutDescription: 'Музыкальный плеер Мелокс (MELOX) в стиле iOS 26 Liquid Glass с автозагрузкой текстов, транскрипцией и переводом.',
    aboutModalTitle: 'О приложении',
    githubRepoLabel: 'Репозиторий GitHub',
    githubRepoPlaceholder: 'xstille-dev/Music-26',
    downloadApkBtn: 'Зеркашии APK (Download Real APK)',
    installWebAppBtn: 'Насби фаврӣ (Install Web App)',
    installWebAppHint: 'Откройте приложение в Chrome или Safari и нажмите «Добавить на экран Домой».',
    lyricsTabAll: 'Все',
    lyricsTabOriginal: 'Только текст',
    lyricsTabEmpty: 'Без текста',
    layerOriginal: 'Оригинал',
    layerPronunciation: 'Транскрипция',
    layerTranslation: 'Перевод',
    fetchingLyrics: 'Автоматический поиск текста и перевод...',
    lyricsNotFound: 'Синхронизированный текст для этого трека не найден.',
    lyricsOfflineCached: 'Загружено из офлайн-кэша',
    lyricsSourceSynced: 'Синхронизированный текст',
    lyricsSyncBtn: 'Следить',
    langTajik: 'Таджикский',
    langEnglish: 'Английский',
    langRussian: 'Русский',
  },
};
