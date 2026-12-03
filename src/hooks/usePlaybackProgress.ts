import { RefObject, useEffect, useState } from 'react';

export function usePlaybackProgress(
  audioRef: RefObject<HTMLAudioElement | null>,
  songId: string | null,
  fallbackDurationMs: number,
  isPlaying: boolean,
  active: boolean
) {
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(fallbackDurationMs);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio && Number.isFinite(audio.currentTime)) {
      setPositionMs(Math.floor(audio.currentTime * 1000));
    } else {
      setPositionMs(0);
    }
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      setDurationMs(Math.floor(audio.duration * 1000));
    } else {
      setDurationMs(fallbackDurationMs);
    }
  }, [audioRef, songId, fallbackDurationMs]);

  useEffect(() => {
    if (!active) return;
    const audio = audioRef.current;
    if (!audio) return;

    const sync = () => {
      if (document.hidden) return;
      if (Number.isFinite(audio.currentTime)) {
        setPositionMs(Math.floor(audio.currentTime * 1000));
      }
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDurationMs(Math.floor(audio.duration * 1000));
      } else if (fallbackDurationMs > 0) {
        setDurationMs(fallbackDurationMs);
      }
    };

    sync();
    audio.addEventListener('timeupdate', sync);
    audio.addEventListener('loadedmetadata', sync);
    audio.addEventListener('durationchange', sync);
    audio.addEventListener('seeked', sync);

    let timer: number | undefined;
    if (isPlaying) {
      timer = window.setInterval(sync, 250);
    }

    return () => {
      audio.removeEventListener('timeupdate', sync);
      audio.removeEventListener('loadedmetadata', sync);
      audio.removeEventListener('durationchange', sync);
      audio.removeEventListener('seeked', sync);
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [audioRef, fallbackDurationMs, isPlaying, active]);

  return { positionMs, durationMs, setPositionMs };
}
