import { Capacitor, registerPlugin } from '@capacitor/core';
import { Song } from '../types/music';

export interface NativeDeviceSong {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration?: number;
  durationMs?: number;
  dateAdded: number;
  filePath: string;
  albumArtUri?: string;
}

interface DeviceMusicPluginInterface {
  checkPermission(): Promise<{ granted: boolean }>;
  scanMusic(): Promise<{ granted: boolean; songs: NativeDeviceSong[] }>;
  requestPermissionAndScan(): Promise<{ granted: boolean; songs: NativeDeviceSong[] }>;
}

export const DeviceMusic = registerPlugin<DeviceMusicPluginInterface>('DeviceMusic');

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export function mapNativeSongsToApp(nativeSongs: NativeDeviceSong[]): Song[] {
  return nativeSongs.map((item) => {
    const playableSrc = Capacitor.convertFileSrc(item.filePath);
    const artSrc = item.albumArtUri ? Capacitor.convertFileSrc(item.albumArtUri) : undefined;
    const rawDuration = item.duration ?? item.durationMs ?? 0;

    return {
      id: `native_${item.id}`,
      title: item.title || 'Unknown Track',
      artist: item.artist && item.artist !== '<unknown>' ? item.artist : 'Unknown Artist',
      album: item.album || 'Unknown Album',
      durationMs: Math.max(0, Number(rawDuration) || 0),
      dateAdded: Number(item.dateAdded) || 0,
      audioUrl: playableSrc,
      albumArtUrl: artSrc,
      source: 'native',
    };
  });
}
