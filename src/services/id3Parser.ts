export interface ParsedAudioMeta {
  title: string;
  artist: string;
  album: string;
  albumArtUrl?: string;
  embeddedLyrics?: string;
}

/**
 * Cleans messy filenames by stripping extensions, bitrate markers, YouTube/audio tags,
 * leading track numbers, and underscores, then splits "Artist - Title" when present.
 */
export function cleanTrackFilename(filename: string): { title: string; artist: string } {
  let base = filename.replace(/\.(mp3|m4a|flac|wav|ogg|aac|opus|wma|webm)$/i, '');

  // Strip common junk brackets and bitrate descriptors
  base = base
    .replace(/\((official\s*(video|audio|music\s*video|lyric\s*video|visualizer)|lyrics?|hd|hq|4k|remastered|explicit|audio)\)/gi, '')
    .replace(/\[(official\s*(video|audio|music\s*video|lyric\s*video)|lyrics?|hd|hq|320\s*kbps|128\s*kbps|flac|mp3)\]/gi, '')
    .replace(/\b(320|256|192|128)\s*kbps\b/gi, '')
    .replace(/[_]+/g, ' ')
    .replace(/^\s*\d{1,3}\s*[.\-)]\s+/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  const dashParts = base.split(/\s+[-–—]\s+/);
  if (dashParts.length >= 2) {
    const artist = dashParts[0].trim();
    const title = dashParts.slice(1).join(' - ').trim();
    if (artist && title) {
      return { artist, title };
    }
  }

  return {
    title: base || 'Unknown Track',
    artist: 'Unknown Artist',
  };
}

function readSynchsafeInt(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] & 0x7f) << 21) |
    ((bytes[offset + 1] & 0x7f) << 14) |
    ((bytes[offset + 2] & 0x7f) << 7) |
    (bytes[offset + 3] & 0x7f)
  );
}

function readUint32BE(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) >>> 0) |
    (bytes[offset + 1] << 16) |
    (bytes[offset + 2] << 8) |
    bytes[offset + 3]
  );
}

function decodeId3Text(encoding: number, payload: Uint8Array): string {
  if (payload.length === 0) return '';
  try {
    if (encoding === 0) {
      return new TextDecoder('iso-8859-1').decode(payload).replace(/\0+$/, '').trim();
    }
    if (encoding === 1) {
      return new TextDecoder('utf-16').decode(payload).replace(/\0+$/, '').trim();
    }
    if (encoding === 2) {
      return new TextDecoder('utf-16be').decode(payload).replace(/\0+$/, '').trim();
    }
    return new TextDecoder('utf-8').decode(payload).replace(/\0+$/, '').trim();
  } catch {
    return new TextDecoder('utf-8').decode(payload).replace(/\0+$/, '').trim();
  }
}

function decodeUsltFrame(payload: Uint8Array): string {
  if (payload.length < 4) return '';
  const encoding = payload[0];
  // Skip 3-byte language code at [1..3], then skip content descriptor up to null terminator
  let pos = 4;
  if (encoding === 1 || encoding === 2) {
    while (pos + 1 < payload.length) {
      if (payload[pos] === 0 && payload[pos + 1] === 0) {
        pos += 2;
        break;
      }
      pos += 2;
    }
  } else {
    while (pos < payload.length) {
      if (payload[pos] === 0) {
        pos += 1;
        break;
      }
      pos += 1;
    }
  }
  return decodeId3Text(encoding, payload.slice(pos));
}

function decodeApicFrame(payload: Uint8Array): string | undefined {
  if (payload.length < 4) return undefined;
  const encoding = payload[0];
  let pos = 1;
  while (pos < payload.length && payload[pos] !== 0) pos++;
  const mime = new TextDecoder('ascii').decode(payload.slice(1, pos)) || 'image/jpeg';
  pos += 2; // skip null terminator + picture type byte

  if (encoding === 1 || encoding === 2) {
    while (pos + 1 < payload.length) {
      if (payload[pos] === 0 && payload[pos + 1] === 0) {
        pos += 2;
        break;
      }
      pos += 2;
    }
  } else {
    while (pos < payload.length) {
      if (payload[pos] === 0) {
        pos += 1;
        break;
      }
      pos += 1;
    }
  }

  if (pos >= payload.length) return undefined;
  const imageBytes = payload.slice(pos);
  if (imageBytes.length < 32) return undefined;
  const blob = new Blob([imageBytes], { type: mime.startsWith('image/') ? mime : 'image/jpeg' });
  return URL.createObjectURL(blob);
}

/**
 * Extracts ID3v2 TIT2, TPE1, TALB, APIC, and embedded USLT lyrics directly from an audio File/Blob.
 * Falls back cleanly to cleanTrackFilename() if tags are absent.
 */
export async function parseAudioMetadata(file: File): Promise<ParsedAudioMeta> {
  const cleaned = cleanTrackFilename(file.name);
  let title = cleaned.title;
  let artist = cleaned.artist;
  let album = 'Local Audio';
  let albumArtUrl: string | undefined;
  let embeddedLyrics: string | undefined;

  try {
    // Read first 512 KB which covers virtually all ID3v2 headers + cover art + USLT
    const slice = file.slice(0, Math.min(file.size, 512 * 1024));
    const buf = await slice.arrayBuffer();
    const bytes = new Uint8Array(buf);

    if (bytes.length > 10 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
      const majorVersion = bytes[3];
      const tagSize = readSynchsafeInt(bytes, 6);
      const endOffset = Math.min(bytes.length, 10 + tagSize);

      let offset = 10;
      // Extended header bit (0x40)
      if ((bytes[5] & 0x40) !== 0 && offset + 4 < endOffset) {
        const extSize = majorVersion === 4 ? readSynchsafeInt(bytes, offset) : readUint32BE(bytes, offset);
        offset += extSize;
      }

      while (offset + 10 <= endOffset) {
        const frameId = String.fromCharCode(
          bytes[offset],
          bytes[offset + 1],
          bytes[offset + 2],
          bytes[offset + 3]
        );
        if (bytes[offset] === 0) break;

        const frameSize =
          majorVersion === 4
            ? readSynchsafeInt(bytes, offset + 4)
            : readUint32BE(bytes, offset + 4);

        if (frameSize <= 0 || offset + 10 + frameSize > bytes.length) break;

        const payload = bytes.slice(offset + 10, offset + 10 + frameSize);

        if (frameId === 'TIT2' && payload.length > 1) {
          const val = decodeId3Text(payload[0], payload.slice(1));
          if (val) title = val;
        } else if (frameId === 'TPE1' && payload.length > 1) {
          const val = decodeId3Text(payload[0], payload.slice(1));
          if (val) artist = val;
        } else if (frameId === 'TALB' && payload.length > 1) {
          const val = decodeId3Text(payload[0], payload.slice(1));
          if (val) album = val;
        } else if (frameId === 'USLT' && payload.length > 4) {
          const val = decodeUsltFrame(payload);
          if (val) embeddedLyrics = val;
        } else if (frameId === 'APIC' && !albumArtUrl) {
          albumArtUrl = decodeApicFrame(payload);
        }

        offset += 10 + frameSize;
      }
    }
  } catch {
    // Fallback cleanly to filename metadata
  }

  return { title, artist, album, albumArtUrl, embeddedLyrics };
}
