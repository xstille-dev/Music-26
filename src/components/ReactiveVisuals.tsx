import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export const AudioSpectrumBars: React.FC<{
  bands: number[];
  isPlaying: boolean;
  accent: string;
  barCount?: 4 | 5 | 7;
  heightClass?: string;
}> = ({ bands, isPlaying, accent, barCount = 5, heightClass = 'h-4' }) => {
  const indices =
    barCount === 4
      ? [0, 2, 4, 6]
      : barCount === 5
      ? [0, 1, 3, 5, 6]
      : [0, 1, 2, 3, 4, 5, 6];

  return (
    <div
      className={`flex items-end gap-[2.5px] ${heightClass} shrink-0`}
      aria-hidden="true"
    >
      {indices.map((bandIdx, i) => {
        const val = isPlaying
          ? Math.min(1, Math.max(0.18, bands[bandIdx] ?? 0.25))
          : 0.22 + (i % 3) * 0.14;
        return (
          <span
            key={bandIdx}
            className="w-[3px] h-full rounded-full transition-transform duration-75 ease-out origin-bottom"
            style={{
              backgroundColor: accent,
              transform: `scaleY(${val})`,
              boxShadow: isPlaying ? `0 0 8px ${accent}90` : 'none',
            }}
          />
        );
      })}
    </div>
  );
};

export const MorphPlayPauseIcon: React.FC<{
  isPlaying: boolean;
  sizeClass?: string;
}> = ({ isPlaying, sizeClass = 'w-6 h-6' }) => {
  return (
    <div className={`relative flex items-center justify-center ${sizeClass}`}>
      <AnimatePresence mode="wait" initial={false}>
        {isPlaying ? (
          <motion.svg
            key="pause"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-full h-full"
            initial={{ scale: 0.65, opacity: 0, rotate: -25 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.65, opacity: 0, rotate: 25 }}
            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
          >
            <rect x="6" y="4.5" width="4.2" height="15" rx="1.6" />
            <rect x="13.8" y="4.5" width="4.2" height="15" rx="1.6" />
          </motion.svg>
        ) : (
          <motion.svg
            key="play"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-full h-full ml-0.5"
            initial={{ scale: 0.65, opacity: 0, rotate: 25 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.65, opacity: 0, rotate: -25 }}
            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
          >
            <path d="M7.5 4.8 C6.7 4.3 5.8 4.9 5.8 5.8 L5.8 18.2 C5.8 19.1 6.7 19.7 7.5 19.2 L18.7 13.0 C19.5 12.5 19.5 11.5 18.7 11.0 Z" />
          </motion.svg>
        )}
      </AnimatePresence>
    </div>
  );
};

interface TouchLightCardProps {
  index: number;
  isActive: boolean;
  accentGlow: string;
  specularGradient: string;
  backgroundColor: string;
  glassClass: string;
  onClick: () => void;
  children: React.ReactNode;
}

export const TouchLightSongCard: React.FC<TouchLightCardProps> = ({
  index,
  isActive,
  accentGlow,
  specularGradient,
  backgroundColor,
  glassClass,
  onClick,
  children,
}) => {
  const [flare, setFlare] = useState<{ x: number; y: number; visible: boolean }>({
    x: 50,
    y: 50,
    visible: false,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    setFlare({ x, y, visible: true });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: 'spring',
        stiffness: 340,
        damping: 26,
        delay: Math.min(index, 14) * 0.032,
      }}
      whileTap={{ scale: 0.97 }}
      onPointerDown={handlePointerDown}
      onPointerUp={() =>
        window.setTimeout(() => setFlare((f) => ({ ...f, visible: false })), 220)
      }
      onPointerCancel={() => setFlare((f) => ({ ...f, visible: false }))}
      onPointerLeave={() => setFlare((f) => ({ ...f, visible: false }))}
      onClick={onClick}
      className={`rounded-[24px] p-3 flex items-center gap-3 cursor-pointer relative overflow-hidden specular-border transition-colors duration-200 ${glassClass}`}
      style={
        {
          backgroundColor,
          '--specular-gradient': specularGradient,
          boxShadow: isActive
            ? `0 12px 32px ${accentGlow}, inset 0 1px 0 rgba(255,255,255,0.38)`
            : undefined,
        } as React.CSSProperties
      }
    >
      {/* Radial Touch Light Flare */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: flare.visible ? 1 : 0,
          background: `radial-gradient(circle 130px at ${flare.x}% ${flare.y}%, rgba(255,255,255,0.28), transparent 72%)`,
        }}
      />
      {children}
    </motion.div>
  );
};
