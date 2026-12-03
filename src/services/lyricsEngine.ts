import { AppLanguage, LyricLine, Song } from '../types/music';
import { cleanTrackFilename } from './id3Parser';
import { parseLrcText } from './lrcParser';
import { getCachedLyrics, setCachedLyrics } from './storageDb';
import {
  isPersianOrIranianSong,
  transliterateForTarget,
} from './tajikTransliterator';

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

const TARGET_LANG_CODE: Record<AppLanguage, string> = {
  TJ: 'tg',
  EN: 'en',
  RU: 'ru',
};

// In-memory cache for instant 0ms switching between TJ | EN | RU
const memoryLyricsCache = new Map<string, AutoLyricsResult>();
const rawLyricsMemoryCache = new Map<
  string,
  { raw: string; source: 'synced' | 'embedded' | 'plain' }
>();

function buildLocalizedCacheKey(songId: string, targetLang: AppLanguage): string {
  return `v3::${songId}::${targetLang}`;
}

function buildRawCacheKey(songId: string): string {
  return `raw::v3::${songId}`;
}

interface TranslationBatchResult {
  translations: string[];
  romanizations: string[];
  detectedSourceLang: string;
}

function extractTranslationAndRoman(data: unknown[]): {
  translated: string;
  sourceRoman: string;
  detectedLang: string;
} {
  const detectedLang = typeof data?.[2] === 'string' ? data[2] : '';
  const segments = Array.isArray(data?.[0]) ? (data[0] as unknown[][]) : [];
  let translated = '';
  let sourceRoman = '';

  for (const seg of segments) {
    if (!Array.isArray(seg)) continue;
    if (typeof seg[0] === 'string') {
      translated += seg[0];
    } else if (seg[0] === null && typeof seg[3] === 'string') {
      // seg[3] is strictly the SOURCE romanization (seg[2] is target romanization — never use seg[2])
      sourceRoman += seg[3];
    }
  }

  return {
    translated: translated.trim(),
    sourceRoman: sourceRoman.trim(),
    detectedLang,
  };
}

async function translateSingleLine(
  text: string,
  sl: string,
  tl: string
): Promise<{ translated: string; sourceRoman: string; detectedLang: string }> {
  const clean = text.trim();
  if (!clean) return { translated: '', sourceRoman: '', detectedLang: '' };
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&dt=rm&q=${encodeURIComponent(
      clean
    )}`;
    const res = await fetch(url);
    if (!res.ok) return { translated: '', sourceRoman: '', detectedLang: '' };
    const data = (await res.json()) as unknown[];
    return extractTranslationAndRoman(data);
  } catch {
    return { translated: '', sourceRoman: '', detectedLang: '' };
  }
}

function needsNonLatinEnglishRetry(
  original: string,
  translated: string,
  targetLang: AppLanguage
): boolean {
  if (!translated) return true;
  if (targetLang === 'EN') {
    const origNonLatin = /[\u0400-\u06FF\u0590-\u05FF\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/.test(
      original
    );
    const transStillNonLatin = /[\u0400-\u06FF\u0590-\u05FF\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/.test(
      translated
    );
    if (origNonLatin && transStillNonLatin) return true;
  }
  return false;
}

async function translateLinesForTarget(
  lines: LyricLine[],
  targetLang: AppLanguage,
  forcePersianSource: boolean
): Promise<TranslationBatchResult> {
  if (lines.length === 0) {
    return { translations: [], romanizations: [], detectedSourceLang: '' };
  }

  const tl = TARGET_LANG_CODE[targetLang];
  const sl = forcePersianSource ? 'fa' : 'auto';
  const chunkSize = 5;
  const translations: string[] = new Array(lines.length).fill('');
  const romanizations: string[] = new Array(lines.length).fill('');
  let detectedSourceLang = forcePersianSource ? 'fa' : '';

  for (let start = 0; start < lines.length; start += chunkSize) {
    const slice = lines.slice(start, start + chunkSize);
    const joined = slice
      .map((l) => l.original.replace(/\n+/g, ' ').trim())
      .join('\n\n');

    let batchAligned = false;
    let romanAligned = false;

    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&dt=rm&q=${encodeURIComponent(
        joined
      )}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = (await res.json()) as unknown[];
        const { translated, sourceRoman, detectedLang } =
          extractTranslationAndRoman(data);
        if (!detectedSourceLang && detectedLang) {
          detectedSourceLang = detectedLang;
        }

        const splitTrans = translated
          .split(/\n{2,}/)
          .map((s) => s.replace(/\n+/g, ' ').trim())
          .filter(Boolean);

        const splitRoman = sourceRoman
          ? sourceRoman
              .split(/\n{2,}/)
              .map((s) => s.replace(/\n+/g, ' ').trim())
          : [];

        if (splitTrans.length === slice.length) {
          batchAligned = true;
          romanAligned = splitRoman.length === slice.length;
          slice.forEach((line, idx) => {
            const tr = splitTrans[idx] ?? '';
            translations[start + idx] = needsNonLatinEnglishRetry(
              line.original,
              tr,
              targetLang
            )
              ? ''
              : tr;
            if (romanAligned) {
              romanizations[start + idx] = (splitRoman[idx] ?? '').trim();
            }
          });
        }
      }
    } catch {
      // Fall back to concurrent single-line translation below
    }

    // Per-line fallback with dt=t&dt=rm whenever a batch failed, shifted lines, or missed romanization for EN
    const indicesNeedingSingle = slice
      .map((line, idx) => {
        const globalIdx = start + idx;
        const needsTrans = !translations[globalIdx];
        const needsEnRoman =
          targetLang === 'EN' &&
          !romanizations[globalIdx] &&
          /[\u0400-\u06FF\u0590-\u05FF\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/.test(
            line.original
          );
        return !batchAligned || needsTrans || needsEnRoman ? idx : -1;
      })
      .filter((idx) => idx >= 0);

    if (indicesNeedingSingle.length > 0) {
      const concurrency = 4;
      for (let i = 0; i < indicesNeedingSingle.length; i += concurrency) {
        const group = indicesNeedingSingle.slice(i, i + concurrency);
        await Promise.all(
          group.map(async (idx) => {
            const globalIdx = start + idx;
            const orig = slice[idx].original.trim();
            if (!orig) return;
            const res = await translateSingleLine(orig, sl, tl);
            if (!detectedSourceLang && res.detectedLang) {
              detectedSourceLang = res.detectedLang;
            }
            if (
              res.translated &&
              !needsNonLatinEnglishRetry(orig, res.translated, targetLang)
            ) {
              translations[globalIdx] = res.translated;
            }
            if (res.sourceRoman) {
              romanizations[globalIdx] = res.sourceRoman;
            }
          })
        );
      }
    }
  }

  return { translations, romanizations, detectedSourceLang };
}

async function fetchFromLrcLib(
  artist: string,
  title: string,
  durationSec: number
): Promise<{ raw: string; source: 'synced' | 'plain' } | null> {
  const hasRealArtist =
    artist &&
    artist.toLowerCase() !== 'unknown artist' &&
    artist.toLowerCase() !== 'local audio';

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

  const queries = hasRealArtist ? [`${artist} ${title}`, title] : [title];
  for (const q of queries) {
    try {
      const res = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`);
      if (!res.ok) continue;
      const items = (await res.json()) as LrcLibRecord[];
      if (!Array.isArray(items) || items.length === 0) continue;

      const bestSynced = items.find(
        (i) => i.syncedLyrics && i.syncedLyrics.trim().length > 0
      );
      if (bestSynced?.syncedLyrics) {
        return { raw: bestSynced.syncedLyrics, source: 'synced' };
      }
      const bestPlain = items.find(
        (i) => i.plainLyrics && i.plainLyrics.trim().length > 0
      );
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
 * Fully automatic 3-layer localized lyrics pipeline:
 * 1) Check in-memory & IndexedDB offline cache keyed by (songId, targetLang)
 * 2) Load raw lyrics from raw memory/IndexedDB cache, embedded ID3 tags, or LRCLIB
 * 3) Detect Persian/Iranian tracks and translate into TJ (tg), EN (en), or RU (ru)
 * 4) Apply target-language transliteration rules (NO transliteration for Persian+TJ; reading+translation for all others)
 * 5) Persist localized result per (songId, targetLang) in IndexedDB
 */
export async function resolveAutomaticLyrics(
  song: Song,
  targetLang: AppLanguage = 'TJ'
): Promise<AutoLyricsResult> {
  const localizedCacheKey = buildLocalizedCacheKey(song.id, targetLang);

  // 0. Fast in-memory hit for instant language toggling
  const memHit = memoryLyricsCache.get(localizedCacheKey);
  if (memHit && memHit.lines.length > 0) {
    return { ...memHit, fromCache: true };
  }

  // 1. Check IndexedDB offline cache per (songId, targetLang)
  try {
    const cached = await getCachedLyrics(localizedCacheKey);
    if (cached && cached.lines.length > 0) {
      const res: AutoLyricsResult = {
        lines: cached.lines,
        fromCache: true,
        source: cached.source,
      };
      memoryLyricsCache.set(localizedCacheKey, res);
      return res;
    }
  } catch {
    // Continue
  }

  // 2. Obtain raw lyrics (memory cache -> IndexedDB raw cache -> embedded ID3 -> LRCLIB)
  const rawKey = buildRawCacheKey(song.id);
  let rawLyrics = '';
  let source: 'synced' | 'embedded' | 'plain' = 'plain';

  const rawMem = rawLyricsMemoryCache.get(song.id);
  if (rawMem) {
    rawLyrics = rawMem.raw;
    source = rawMem.source;
  } else {
    try {
      const rawIdb = await getCachedLyrics(rawKey);
      if (rawIdb && rawIdb.lines.length > 0) {
        rawLyrics = rawIdb.lines[0].original;
        source = rawIdb.source;
        rawLyricsMemoryCache.set(song.id, { raw: rawLyrics, source });
      }
    } catch {
      // Ignore raw cache miss
    }
  }

  if (!rawLyrics) {
    if (song.embeddedLyrics?.trim()) {
      rawLyrics = song.embeddedLyrics.trim();
      source = 'embedded';
    } else {
      const cleanedFromTitle = cleanTrackFilename(song.title);
      const effectiveTitle = cleanedFromTitle.title || song.title;
      const effectiveArtist =
        song.artist &&
        song.artist !== 'Unknown Artist' &&
        song.artist !== 'Local Audio'
          ? song.artist
          : cleanedFromTitle.artist;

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

    if (rawLyrics) {
      rawLyricsMemoryCache.set(song.id, { raw: rawLyrics, source });
      try {
        await setCachedLyrics({
          cacheKey: rawKey,
          lines: [
            {
              id: 'raw',
              timestampMs: null,
              original: rawLyrics,
              pronunciation: '',
              translation: '',
            },
          ],
          source,
          updatedAt: Date.now(),
        });
      } catch {
        // Non-fatal
      }
    }
  }

  if (!rawLyrics) {
    return { lines: [], fromCache: false, source: 'none' };
  }

  // 3. Parse lines and strip leading artist-title credit banners if present
  const rawParsed = parseLrcText(rawLyrics);
  const normArtist = song.artist.trim().toLowerCase();
  const normTitle = song.title.trim().toLowerCase();
  const parsed = rawParsed.filter((line, idx) => {
    if (idx > 2) return true;
    const low = line.original.trim().toLowerCase();
    if (
      normArtist &&
      normArtist !== 'unknown artist' &&
      normArtist !== 'local audio' &&
      (low === `${normArtist} - ${normTitle}` ||
        low === `${normTitle} - ${normArtist}` ||
        low === `${normArtist} – ${normTitle}` ||
        low === `${normTitle} – ${normArtist}`)
    ) {
      return false;
    }
    return true;
  });

  if (parsed.length === 0) {
    return { lines: [], fromCache: false, source: 'none' };
  }

  const allTextSample = parsed
    .slice(0, 12)
    .map((l) => l.original)
    .join(' ');
  const initialPersian = isPersianOrIranianSong(allTextSample, {
    title: song.title,
    artist: song.artist,
    album: song.album,
  });

  // 4. Translate for targetLang (TJ | EN | RU) and get detected source language + romanization
  const hasPersianScript = /[\u0600-\u06FF]/.test(allTextSample);
  const { translations, romanizations, detectedSourceLang } =
    await translateLinesForTarget(
      parsed,
      targetLang,
      initialPersian && hasPersianScript
    );

  const isPersian = isPersianOrIranianSong(
    allTextSample,
    { title: song.title, artist: song.artist, album: song.album },
    detectedSourceLang
  );

  // 5. Build final localized LyricLines enforcing all transliteration & translation rules
  const localizedLines: LyricLine[] = parsed.map((line, idx) => {
    const rawTrans = translations[idx]?.trim() ?? '';
    const isSameAsEnglishOriginal =
      targetLang === 'EN' &&
      detectedSourceLang === 'en' &&
      rawTrans.toLowerCase() === line.original.trim().toLowerCase();
    const translation = isSameAsEnglishOriginal ? '' : rawTrans;

    const pronunciation = transliterateForTarget(
      line.original,
      targetLang,
      isPersian,
      detectedSourceLang,
      romanizations[idx]
    );

    return {
      ...line,
      pronunciation,
      translation,
    };
  });

  const result: AutoLyricsResult = {
    lines: localizedLines,
    fromCache: false,
    source,
  };

  // 6. Store in memory + IndexedDB per (songId, targetLang)
  memoryLyricsCache.set(localizedCacheKey, result);
  try {
    await setCachedLyrics({
      cacheKey: localizedCacheKey,
      lines: localizedLines,
      source,
      updatedAt: Date.now(),
    });
  } catch {
    // Non-fatal
  }

  return result;
}
