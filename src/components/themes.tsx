import React from 'react';
import { GlassThemeMode } from '../types/music';

export interface GlassThemePalette {
  isLight: boolean;
  bgBase: string;
  bgGradient: string;
  meshGradient: string;
  orbColors: [string, string, string];
  glassBg: string;
  glassElevatedBg: string;
  borderGradientTop: string;
  borderColor: string;
  specularBorderGradient: string;
  activeSpecularBorderGradient: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentGlow: string;
  sheetBg: string;
}

export const GLASS_THEMES: Record<GlassThemeMode, GlassThemePalette> = {
  LIQUID_DARK: {
    isLight: false,
    bgBase: '#07080F',
    bgGradient: 'linear-gradient(155deg, #07080F 0%, #0D1020 52%, #121426 100%)',
    meshGradient:
      'radial-gradient(circle at 16% 14%, rgba(124, 58, 237, 0.48), transparent 52%), radial-gradient(circle at 86% 42%, rgba(37, 99, 235, 0.42), transparent 54%), radial-gradient(circle at 36% 86%, rgba(242, 82, 82, 0.34), transparent 52%)',
    orbColors: [
      'rgba(139, 92, 246, 0.56)',
      'rgba(59, 130, 246, 0.48)',
      'rgba(242, 82, 82, 0.45)',
    ],
    glassBg: 'rgba(18, 22, 42, 0.50)',
    glassElevatedBg: 'rgba(24, 29, 54, 0.72)',
    borderGradientTop: 'rgba(255, 255, 255, 0.44)',
    borderColor: 'rgba(255, 255, 255, 0.24)',
    specularBorderGradient:
      'linear-gradient(135deg, rgba(255,255,255,0.45), rgba(255,255,255,0.06) 50%, rgba(242,82,82,0.35))',
    activeSpecularBorderGradient:
      'linear-gradient(135deg, rgba(255,255,255,0.68), rgba(242,82,82,0.38) 50%, rgba(242,82,82,0.78))',
    textPrimary: '#F8FAFC',
    textSecondary: '#B3C0D9',
    accent: '#F25252',
    accentGlow: 'rgba(242, 82, 82, 0.62)',
    sheetBg: 'rgba(12, 15, 28, 0.94)',
  },
  FROSTED_PEARL: {
    isLight: true,
    bgBase: '#E9EFF7',
    bgGradient: 'linear-gradient(155deg, #F5F8FC 0%, #E7EFFA 54%, #FBECEE 100%)',
    meshGradient:
      'radial-gradient(circle at 18% 16%, rgba(147, 197, 253, 0.72), transparent 55%), radial-gradient(circle at 82% 45%, rgba(253, 164, 175, 0.56), transparent 56%), radial-gradient(circle at 35% 84%, rgba(165, 243, 252, 0.62), transparent 55%)',
    orbColors: [
      'rgba(96, 165, 250, 0.45)',
      'rgba(242, 82, 82, 0.34)',
      'rgba(56, 189, 248, 0.40)',
    ],
    glassBg: 'rgba(255, 255, 255, 0.72)',
    glassElevatedBg: 'rgba(255, 255, 255, 0.88)',
    borderGradientTop: 'rgba(255, 255, 255, 0.98)',
    borderColor: 'rgba(255, 255, 255, 0.88)',
    specularBorderGradient:
      'linear-gradient(135deg, rgba(255,255,255,0.98), rgba(148,163,184,0.22) 50%, rgba(242,82,82,0.38))',
    activeSpecularBorderGradient:
      'linear-gradient(135deg, rgba(255,255,255,1), rgba(242,82,82,0.45) 50%, rgba(242,82,82,0.8))',
    textPrimary: '#0B1220',
    textSecondary: '#41516B',
    accent: '#F25252',
    accentGlow: 'rgba(242, 82, 82, 0.46)',
    sheetBg: 'rgba(248, 250, 252, 0.96)',
  },
  AURORA_BLUE: {
    isLight: false,
    bgBase: '#050D1A',
    bgGradient: 'linear-gradient(155deg, #050D1A 0%, #081A2E 52%, #0B253A 100%)',
    meshGradient:
      'radial-gradient(circle at 18% 15%, rgba(14, 165, 233, 0.50), transparent 54%), radial-gradient(circle at 84% 46%, rgba(20, 184, 166, 0.44), transparent 55%), radial-gradient(circle at 32% 86%, rgba(99, 102, 241, 0.40), transparent 55%)',
    orbColors: [
      'rgba(14, 165, 233, 0.56)',
      'rgba(20, 184, 166, 0.48)',
      'rgba(99, 102, 241, 0.46)',
    ],
    glassBg: 'rgba(10, 26, 46, 0.52)',
    glassElevatedBg: 'rgba(14, 36, 62, 0.72)',
    borderGradientTop: 'rgba(186, 230, 253, 0.48)',
    borderColor: 'rgba(186, 230, 253, 0.28)',
    specularBorderGradient:
      'linear-gradient(135deg, rgba(186,230,253,0.48), rgba(56,189,248,0.08) 50%, rgba(56,189,248,0.42))',
    activeSpecularBorderGradient:
      'linear-gradient(135deg, rgba(224,242,254,0.72), rgba(56,189,248,0.45) 50%, rgba(56,189,248,0.82))',
    textPrimary: '#F0F9FF',
    textSecondary: '#9CD5FA',
    accent: '#38BDF8',
    accentGlow: 'rgba(56, 189, 248, 0.58)',
    sheetBg: 'rgba(8, 20, 36, 0.94)',
  },
  RUBY_SUNSET: {
    isLight: false,
    bgBase: '#11050B',
    bgGradient: 'linear-gradient(155deg, #11050B 0%, #1F0914 52%, #2B0D19 100%)',
    meshGradient:
      'radial-gradient(circle at 20% 15%, rgba(225, 29, 72, 0.50), transparent 55%), radial-gradient(circle at 82% 45%, rgba(234, 88, 12, 0.42), transparent 55%), radial-gradient(circle at 34% 85%, rgba(147, 51, 234, 0.38), transparent 55%)',
    orbColors: [
      'rgba(242, 82, 82, 0.58)',
      'rgba(249, 115, 22, 0.46)',
      'rgba(168, 85, 247, 0.44)',
    ],
    glassBg: 'rgba(34, 10, 22, 0.52)',
    glassElevatedBg: 'rgba(48, 14, 30, 0.72)',
    borderGradientTop: 'rgba(254, 205, 211, 0.46)',
    borderColor: 'rgba(254, 205, 211, 0.28)',
    specularBorderGradient:
      'linear-gradient(135deg, rgba(254,205,211,0.48), rgba(255,255,255,0.06) 50%, rgba(242,82,82,0.45))',
    activeSpecularBorderGradient:
      'linear-gradient(135deg, rgba(255,241,242,0.72), rgba(242,82,82,0.45) 50%, rgba(242,82,82,0.85))',
    textPrimary: '#FFF1F2',
    textSecondary: '#FDA4AF',
    accent: '#F25252',
    accentGlow: 'rgba(242, 82, 82, 0.65)',
    sheetBg: 'rgba(24, 8, 16, 0.94)',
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
