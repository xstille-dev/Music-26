import { RefObject, useCallback, useEffect, useRef, useState } from 'react';

export interface AudioReactiveMetrics {
  bass: number; // 0..1
  mid: number; // 0..1
  high: number; // 0..1
  energy: number; // 0..1
  bands: number[]; // 7 normalized bars 0.12..1
}

interface AnalyserNodeBundle {
  ctx: AudioContext;
  source: MediaElementAudioSourceNode;
  analyser: AnalyserNode;
}

const connectedAudioMap = new WeakMap<HTMLAudioElement, AnalyserNodeBundle>();

const ZERO_METRICS: AudioReactiveMetrics = {
  bass: 0,
  mid: 0,
  high: 0,
  energy: 0,
  bands: [0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15],
};

export function resumeSharedAudioAnalyser(
  audio: HTMLAudioElement | null
): AnalyserNodeBundle | null {
  if (!audio) return null;

  let bundle = connectedAudioMap.get(audio);
  if (!bundle) {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.78;

      // Read-only pass-through stereo route: source -> analyser -> destination
      source.connect(analyser);
      analyser.connect(ctx.destination);

      bundle = { ctx, source, analyser };
      connectedAudioMap.set(audio, bundle);
    } catch {
      return null;
    }
  }

  if (bundle.ctx.state === 'suspended') {
    bundle.ctx.resume().catch(() => {});
  }

  return bundle;
}

export function useAudioAnalyser(
  audioRef: RefObject<HTMLAudioElement | null>,
  isPlaying: boolean,
  active: boolean = true
) {
  const [metrics, setMetrics] = useState<AudioReactiveMetrics>(ZERO_METRICS);
  const [isPageHidden, setIsPageHidden] = useState<boolean>(
    typeof document !== 'undefined' ? document.hidden : false
  );

  const smoothedRef = useRef<AudioReactiveMetrics>({
    ...ZERO_METRICS,
    bands: [...ZERO_METRICS.bands],
  });
  const rafRef = useRef<number | null>(null);
  const lastEmitRef = useRef<number>(0);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  useEffect(() => {
    const onVisibilityChange = () => setIsPageHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  const ensureAnalyser = useCallback(() => {
    const bundle = resumeSharedAudioAnalyser(audioRef.current);
    if (!bundle) return null;

    if (
      !freqDataRef.current ||
      freqDataRef.current.length !== bundle.analyser.frequencyBinCount
    ) {
      freqDataRef.current = new Uint8Array(
        new ArrayBuffer(bundle.analyser.frequencyBinCount)
      );
    }

    return bundle;
  }, [audioRef]);

  const shouldRun = isPlaying && active && !isPageHidden;

  useEffect(() => {
    if (shouldRun) {
      ensureAnalyser();
    }
  }, [shouldRun, ensureAnalyser]);

  useEffect(() => {
    let mounted = true;

    const resetGlobals = () => {
      const rootStyle = document.documentElement.style;
      rootStyle.setProperty('--audio-bass', '0');
      rootStyle.setProperty('--audio-mid', '0');
      rootStyle.setProperty('--audio-energy', '0');
    };

    if (!shouldRun) {
      resetGlobals();
      smoothedRef.current = { ...ZERO_METRICS, bands: [...ZERO_METRICS.bands] };
      setMetrics(ZERO_METRICS);
      return;
    }

    const tick = (now: number) => {
      if (!mounted) return;

      const bundle = ensureAnalyser();
      const buf = freqDataRef.current;
      let targetBass = 0;
      let targetMid = 0;
      let targetHigh = 0;
      const targetBands = [0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14];

      if (bundle && buf) {
        bundle.analyser.getByteFrequencyData(buf);
        let maxVal = 0;
        for (let i = 0; i < buf.length; i++) {
          if (buf[i] > maxVal) maxVal = buf[i];
        }

        if (maxVal > 2) {
          targetBass =
            (buf[0] + buf[1] + buf[2] + buf[3] + buf[4]) / (5 * 255);
          let midSum = 0;
          for (let i = 5; i <= 18 && i < buf.length; i++) midSum += buf[i];
          targetMid = midSum / (14 * 255);

          let highSum = 0;
          for (let i = 19; i <= 42 && i < buf.length; i++) highSum += buf[i];
          targetHigh = highSum / (24 * 255);

          const binRanges: [number, number][] = [
            [0, 1],
            [2, 3],
            [4, 6],
            [7, 10],
            [11, 16],
            [17, 24],
            [25, 36],
          ];
          for (let b = 0; b < 7; b++) {
            const [start, end] = binRanges[b];
            let sum = 0;
            let count = 0;
            for (let i = start; i <= end && i < buf.length; i++) {
              sum += buf[i];
              count++;
            }
            const raw = count > 0 ? sum / (count * 255) : 0;
            targetBands[b] = Math.min(1, Math.max(0.14, raw * 1.18));
          }
        } else {
          const t = now * 0.004;
          targetBass = 0.35 + 0.25 * Math.sin(t * 2.1);
          targetMid = 0.3 + 0.22 * Math.sin(t * 2.7 + 1.1);
          targetHigh = 0.24 + 0.18 * Math.cos(t * 3.4);
          for (let b = 0; b < 7; b++) {
            targetBands[b] = Math.min(
              0.95,
              Math.max(0.18, 0.45 + 0.38 * Math.sin(t * (1.8 + b * 0.35) + b))
            );
          }
        }
      }

      const prev = smoothedRef.current;
      const lerp = 0.34;
      prev.bass += (targetBass - prev.bass) * lerp;
      prev.mid += (targetMid - prev.mid) * lerp;
      prev.high += (targetHigh - prev.high) * lerp;
      prev.energy = Math.min(
        1,
        prev.bass * 0.55 + prev.mid * 0.3 + prev.high * 0.15
      );

      for (let b = 0; b < 7; b++) {
        prev.bands[b] += (targetBands[b] - prev.bands[b]) * lerp;
      }

      const rootStyle = document.documentElement.style;
      rootStyle.setProperty('--audio-bass', prev.bass.toFixed(3));
      rootStyle.setProperty('--audio-mid', prev.mid.toFixed(3));
      rootStyle.setProperty('--audio-energy', prev.energy.toFixed(3));

      if (now - lastEmitRef.current >= 40) {
        lastEmitRef.current = now;
        setMetrics({
          bass: prev.bass,
          mid: prev.mid,
          high: prev.high,
          energy: prev.energy,
          bands: [...prev.bands],
        });
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      mounted = false;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      resetGlobals();
    };
  }, [shouldRun, ensureAnalyser]);

  return { metrics, resumeAnalyser: ensureAnalyser };
}
