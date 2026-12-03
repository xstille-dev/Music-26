import React from 'react';
import { GlassThemeMode } from '../types/music';

export interface GlassThemePalette {
  isLight: boolean;
  bgBase: string;
  meshGradient: string;
  glassBg: string;
  glassElevatedBg: string;
  borderGradientTop: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  sheetBg: string;
}

export const GLASS_THEMES: Record<GlassThemeMode, GlassThemePalette> = {
  LIQUID_DARK: {
    isLight: false,
    bgBase: '#090a10',
    meshGradient:
      'radial-gradient(circle at 18% 15%, rgba(76, 40, 118, 0.50), transparent 52%), radial-gradient(circle at 84% 42%, rgba(22, 62, 118, 0.45), transparent 55%), radial-gradient(circle at 38% 85%, rgba(92, 26, 42, 0.38), transparent 54%)',
    glassBg: 'rgba(255, 255, 255, 0.08)',
    glassElevatedBg: 'rgba(255, 255, 255, 0.13)',
    borderGradientTop: 'rgba(255, 255, 255, 0.28)',
    borderColor: 'rgba(255, 255, 255, 0.22)',
    textPrimary: '#F8FAFC',
    textSecondary: '#9CA3AF',
    accent: '#F25252',
    sheetBg: 'rgba(18, 20, 31, 0.92)',
  },
  FROSTED_PEARL: {
    isLight: true,
    bgBase: '#eef2f7',
    meshGradient:
      'radial-gradient(circle at 18% 16%, rgba(186, 214, 248, 0.78), transparent 55%), radial-gradient(circle at 82% 45%, rgba(248, 206, 212, 0.72), transparent 56%), radial-gradient(circle at 35% 84%, rgba(196, 232, 240, 0.65), transparent 55%)',
    glassBg: 'rgba(255, 255, 255, 0.64)',
    glassElevatedBg: 'rgba(255, 255, 255, 0.82)',
    borderGradientTop: 'rgba(255, 255, 255, 0.96)',
    borderColor: 'rgba(255, 255, 255, 0.85)',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    accent: '#F25252',
    sheetBg: 'rgba(248, 250, 252, 0.95)',
  },
  AURORA_BLUE: {
    isLight: false,
    bgBase: '#061321',
    meshGradient:
      'radial-gradient(circle at 18% 15%, rgba(14, 102, 144, 0.56), transparent 54%), radial-gradient(circle at 84% 46%, rgba(16, 134, 118, 0.48), transparent 55%), radial-gradient(circle at 32% 86%, rgba(44, 62, 136, 0.45), transparent 55%)',
    glassBg: 'rgba(255, 255, 255, 0.09)',
    glassElevatedBg: 'rgba(255, 255, 255, 0.14)',
    borderGradientTop: 'rgba(186, 230, 253, 0.36)',
    borderColor: 'rgba(186, 230, 253, 0.25)',
    textPrimary: '#F0F9FF',
    textSecondary: '#93C5FD',
    accent: '#38BDF8',
    sheetBg: 'rgba(10, 24, 41, 0.93)',
  },
  RUBY_SUNSET: {
    isLight: false,
    bgBase: '#14080e',
    meshGradient:
      'radial-gradient(circle at 20% 15%, rgba(124, 28, 58, 0.56), transparent 55%), radial-gradient(circle at 82% 45%, rgba(142, 52, 18, 0.48), transparent 55%), radial-gradient(circle at 34% 85%, rgba(74, 22, 86, 0.44), transparent 55%)',
    glassBg: 'rgba(255, 255, 255, 0.08)',
    glassElevatedBg: 'rgba(255, 255, 255, 0.14)',
    borderGradientTop: 'rgba(254, 205, 211, 0.34)',
    borderColor: 'rgba(254, 205, 211, 0.24)',
    textPrimary: '#FFF1F2',
    textSecondary: '#FDA4AF',
    accent: '#F25252',
    sheetBg: 'rgba(28, 12, 20, 0.93)',
  },
};

export const Music26Icon: React.FC<{ size?: number; className?: string }> = ({
  size = 34,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 108 108"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <circle cx="54" cy="54" r="54" fill="#F25252" />
    <path
      fill="#FFFFFF"
      d="M52 30 L52 64.2 C50.1 62.8 47.4 62.2 44.5 62.9 C39.4 64.1 36.1 68.7 37.1 73.3 C38.1 77.8 43.1 80.5 48.2 79.3 C52.8 78.2 56.1 74.2 56.1 69.9 L56.1 42.5 C61.4 44.4 66.2 48.6 66.4 54.8 C66.5 56.9 66.0 59.1 65.1 61.0 C68.9 58.1 71.1 53.6 70.6 48.6 C69.9 41.6 63.3 36.8 56.1 34.4 L56.1 30 Z"
    />
  </svg>
);
