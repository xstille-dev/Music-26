import { LyricLine } from '../types/music';

function isNonLyricCreditLine(text: string): boolean {
  const cleaned = text.trim();
  if (!cleaned) return true;
  if (/^\[[a-zA-Z0-9_-]+:.*\]$/.test(cleaned)) return true;
  if (
    /^(lyrics|words|music|written|composed|produced|arranged|mixed|mastered|vocals|performed|recording|copyright|publisher|transcribed)\s*(by|:|-)/i.test(
      cleaned
    )
  ) {
    return true;
  }
  if (
    /^(letra|composição|composicao|produção|producao|paroles|musique|текст|слова|музыка|автор|продюсер|аранжировка|ترانه|شعر|آهنگ|تنظیم)\s*(by|:|-|\/)/i.test(
      cleaned
    )
  ) {
    return true;
  }
  if (/^[♪♫•.\-_\s]+$/.test(cleaned)) return true;
  return false;
}

export function parseLrcText(rawText: string): LyricLine[] {
  const tagRegex = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  const result: LyricLine[] = [];

  for (const raw of rawText.split(/\r?\n/)) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    // Skip LRC header metadata like [ar:...], [ti:...], [al:...], [length:...]
    if (/^\[[a-zA-Z0-9_-]+:.*\]$/.test(trimmed)) continue;

    const matches = [...trimmed.matchAll(tagRegex)];
    if (matches.length > 0) {
      const original = trimmed.replace(tagRegex, '').trim();
      if (!original || isNonLyricCreditLine(original)) continue;

      for (const m of matches) {
        const mins = Number(m[1] || 0);
        const secs = Number(m[2] || 0);
        const frac = m[3] || '';
        const ms =
          frac.length === 0 ? 0 :
          frac.length === 1 ? Number(frac) * 100 :
          frac.length === 2 ? Number(frac) * 10 :
          Number(frac.slice(0, 3));

        result.push({
          id: `${mins}-${secs}-${ms}-${result.length}`,
          timestampMs: mins * 60_000 + secs * 1_000 + ms,
          original,
          pronunciation: '',
          translation: '',
        });
      }
    } else {
      if (isNonLyricCreditLine(trimmed)) continue;
      result.push({
        id: `plain-${result.length}`,
        timestampMs: null,
        original: trimmed,
        pronunciation: '',
        translation: '',
      });
    }
  }

  if (result.some((l) => l.timestampMs !== null)) {
    return result.sort(
      (a, b) => (a.timestampMs ?? Number.MAX_SAFE_INTEGER) - (b.timestampMs ?? Number.MAX_SAFE_INTEGER)
    );
  }
  return result;
}

export function formatDurationMs(ms: number): string {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
