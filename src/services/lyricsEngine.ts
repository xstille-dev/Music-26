import { LyricLine, Song } from '../types/music';
import { cleanTrackFilename } from './id3Parser';
import { parseLrcText } from './lrcParser';
import { getCachedLyrics, setCachedLyrics } from './storageDb';

export interface AutoLyricsResult {
  lines: LyricLine[];
  fromCache: boolean;
  source: 'synced' | 'embedded' | 'plain' | 'none';
}

interface LrcLibRecord {
  syncedLyrics?: string | null;
  plainLyrics?: string | null;
  trackName?: string;
  artistName?: string;
}

function buildCacheKey(artist: string, title: string): string {
  return `${artist.toLowerCase().trim()}::${title.toLowerCase().trim()}`;
}

/**
 * Translates an array of lyric lines into Tajik (tl=tg) using the keyless Google Translate endpoint,
 * batching lines into safe chunks to avoid rate-limiting and preserving line alignment.
 */
async function translateLinesToTajik(lines: LyricLine[]): Promise<LyricLine[]> {
  if (lines.length === 0) return lines;

  const chunkSize = 14;
  const translatedTexts: string[] = new Array(lines.length).fill('');

  for (let start = 0; start < lines.length; start += chunkSize) {
    const slice = lines.slice(start, start + chunkSize);
    const joined = slice.map((l) => l.original.replace(/\n+/g, ' ')).join('\n');

    try {
      const url =
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=tg&dt=t&q=${encodeURIComponent(joined)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = (await res.json()) as unknown[];
        const sentences = Array.isArray(data?.[0]) ? (data[0] as [string][]) : [];
        const fullTranslated = sentences.map((seg) => (Array.isArray(seg) ? seg[0] ?? '' : '')).join('');
        const splitLines = fullTranslated.split('\n');

        slice.forEach((_, idx) => {
          translatedTexts[start + idx] = (splitLines[idx] ?? '').trim();
        });
      }
    } catch {
      // Leave translation blank on network error; original + pronunciation still display
    }
  }

  return lines.map((line, idx) => ({
    ...line,
    translation: translatedTexts[idx] || line.translation,
  }));
}

async function fetchFromLrcLib(
  artist: string,
  title: string,
  durationSec: number
): Promise<{ raw: string; source: 'synced' | 'plain' } | null> {
  const hasRealArtist = artist && artist.toLowerCase() !== 'unknown artist' && artist.toLowerCase() !== 'local audio';

  // 1. Exact get endpoint when artist & title are known
  if (hasRealArtist) {
    try {
      const params = new URLSearchParams({
        artist_name: artist,
        track_name: title,
      });
      if (durationSec > 0) {
        params.set('duration', String(Math.round(durationSec)));
      }
      const res = await fetch(`https://lrclib.net/api/get?${params.toString()}`);
      if (res.ok) {
        const record = (await res.json()) as LrcLibRecord;
        if (record.syncedLyrics) return { raw: record.syncedLyrics, source: 'synced' };
        if (record.plainLyrics) return { raw: record.plainLyrics, source: 'plain' };
      }
    } catch {
      // Continue to search fallback
    }
  }

  // 2. Fallback to LRCLIB search endpoint
  const queries = hasRealArtist ? [`${artist} ${title}`, title] : [title];
  for (const q of queries) {
    try {
      const res = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`);
      if (!res.ok) continue;
      const items = (await res.json()) as LrcLibRecord[];
      if (!Array.isArray(items) || items.length === 0) continue;

      const bestSynced = items.find((i) => i.syncedLyrics && i.syncedLyrics.trim().length > 0);
      if (bestSynced?.syncedLyrics) {
        return { raw: bestSynced.syncedLyrics, source: 'synced' };
      }
      const bestPlain = items.find((i) => i.plainLyrics && i.plainLyrics.trim().length > 0);
      if (bestPlain?.plainLyrics) {
        return { raw: bestPlain.plainLyrics, source: 'plain' };
      }
    } catch {
      // Try next fallback query
    }
  }

  return null;
}

/**
 * Fully automatic 3-layer lyrics pipeline:
 * 1) Offline IndexedDB cache check
 * 2) Embedded ID3 USLT lyrics or LRCLIB API (/api/get + /api/search fallback)
 * 3) Automatic Tajik Cyrillic reading (toTajikCyrillic)
 * 4) Automatic Tajik translation (tl=tg)
 * 5) Persist to IndexedDB offline cache
 */
export async function resolveAutomaticLyrics(song: Song): Promise<AutoLyricsResult> {
  const cleanedFromTitle = cleanTrackFilename(song.title);
  const effectiveTitle = cleanedFromTitle.title || song.title;
  const effectiveArtist =
    song.artist && song.artist !== 'Unknown Artist' && song.artist !== 'Local Audio'
      ? song.artist
      : cleanedFromTitle.artist;

  const cacheKey = buildCacheKey(effectiveArtist, effectiveTitle);

  // 1. Check IndexedDB offline cache
  try {
    const cached = await getCachedLyrics(cacheKey);
    if (cached && cached.lines.length > 0) {
      return {
        lines: cached.lines,
        fromCache: true,
        source: cached.source,
      };
    }
  } catch {
    // Continue to live fetch
  }

  // 2. Embedded ID3 lyrics or LRCLIB API
  let rawLyrics = song.embeddedLyrics?.trim() || '';
  let source: 'synced' | 'embedded' | 'plain' = rawLyrics ? 'embedded' : 'plain';

  if (!rawLyrics) {
    const fetched = await fetchFromLrcLib(
      effectiveArtist,
      effectiveTitle,
      Math.round((song.durationMs || 0) / 1000)
    );
    if (fetched) {
      rawLyrics = fetched.raw;
      source = fetched.source;
    }
  }

  if (!rawLyrics) {
    return { lines: [], fromCache: false, source: 'none' };
  }

  // 3. Parse .lrc & generate Tajik Cyrillic pronunciation automatically
  const parsed = parseLrcText(rawLyrics);
  if (parsed.length === 0) {
    return { lines: [], fromCache: false, source: 'none' };
  }

  // 4. Translate automatically into Tajik (tl=tg)
  const withTranslation = await translateLinesToTajik(parsed);

  // 5. Cache offline in IndexedDB
  try {
    await setCachedLyrics({
      cacheKey,
      lines: withTranslation,
      source,
      updatedAt: Date.now(),
    });
  } catch {
    // Non-fatal
  }

  return {
    lines: withTranslation,
    fromCache: false,
    source,
  };
}
