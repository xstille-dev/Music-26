export type AppLanguage = 'TJ' | 'EN' | 'RU';

export type GlassThemeMode =
  | 'LIQUID_DARK'
  | 'FROSTED_PEARL'
  | 'AURORA_BLUE'
  | 'RUBY_SUNSET';

export type LibraryTab = 'ALL' | 'FAVORITES' | 'PLAYLISTS';

export type SortOrder = 'TITLE' | 'ARTIST' | 'RECENT';

export type LyricsFilterMode = 'ALL' | 'PRON_TRANS' | 'ORIGINAL';

export type RepeatMode = 'OFF' | 'ALL' | 'ONE';

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationMs: number;
  dateAdded: number;
  audioUrl: string;
  albumArtUrl?: string;
  embeddedLyrics?: string;
  source: 'native' | 'browser';
}

export interface LyricLine {
  id: string;
  timestampMs: number | null;
  original: string;
  pronunciation: string;
  translation: string;
}

export interface Playlist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: number;
}
