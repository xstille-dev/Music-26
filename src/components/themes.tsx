import React, { useState } from 'react';
import { GlassThemeMode } from '../types/music';

export interface GlassThemePalette {
  isLight: boolean;
  bgBase: string;
  bgGradient: string;
  meshGradient: string;
  orbColors: [string, string, string];
  glassBg: string;
  glassElevatedBg: string;
  rowBg: string;
  rowActiveBg: string;
  rowBorder: string;
  borderGradientTop: string;
  borderColor: string;
  specularBorderGradient: string;
  activeSpecularBorderGradient: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentText: string;
  accentGlow: string;
  sheetBg: string;
}

export const GLASS_THEMES: Record<GlassThemeMode, GlassThemePalette> = {
  LIQUID_DARK: {
    isLight: false,
    bgBase: '#050507',
    bgGradient: 'linear-gradient(155deg, #050507 0%, #0B0D16 52%, #111320 100%)',
    meshGradient:
      'radial-gradient(circle at 16% 14%, rgba(232, 184, 75, 0.22), transparent 52%), radial-gradient(circle at 86% 42%, rgba(37, 99, 235, 0.28), transparent 54%), radial-gradient(circle at 36% 86%, rgba(217, 119, 6, 0.22), transparent 52%)',
    orbColors: [
      'rgba(232, 184, 75, 0.36)',
      'rgba(59, 130, 246, 0.34)',
      'rgba(180, 118, 30, 0.32)',
    ],
    glassBg: 'rgba(16, 19, 32, 0.62)',
    glassElevatedBg: 'rgba(20, 24, 40, 0.82)',
    rowBg: 'rgba(255, 255, 255, 0.055)',
    rowActiveBg: 'rgba(232, 184, 75, 0.14)',
    rowBorder: 'rgba(255, 255, 255, 0.10)',
    borderGradientTop: 'rgba(255, 255, 255, 0.40)',
    borderColor: 'rgba(255, 255, 255, 0.20)',
    specularBorderGradient:
      'linear-gradient(135deg, rgba(255,255,255,0.42), rgba(255,255,255,0.06) 50%, rgba(232,184,75,0.38))',
    activeSpecularBorderGradient:
      'linear-gradient(135deg, rgba(255,244,214,0.72), rgba(232,184,75,0.42) 50%, rgba(232,184,75,0.85))',
    textPrimary: '#F8FAFC',
    textSecondary: '#B3C0D9',
    accent: '#E8B84B',
    accentText: '#090A0F',
    accentGlow: 'rgba(232, 184, 75, 0.52)',
    sheetBg: 'rgba(10, 12, 20, 0.96)',
  },
  FROSTED_PEARL: {
    isLight: true,
    bgBase: '#E9EFF7',
    bgGradient: 'linear-gradient(155deg, #F5F8FC 0%, #E7EFFA 54%, #FDF5E6 100%)',
    meshGradient:
      'radial-gradient(circle at 18% 16%, rgba(147, 197, 253, 0.68), transparent 55%), radial-gradient(circle at 82% 45%, rgba(251, 191, 36, 0.34), transparent 56%), radial-gradient(circle at 35% 84%, rgba(165, 243, 252, 0.58), transparent 55%)',
    orbColors: [
      'rgba(96, 165, 250, 0.42)',
      'rgba(217, 119, 6, 0.28)',
      'rgba(56, 189, 248, 0.36)',
    ],
    glassBg: 'rgba(255, 255, 255, 0.74)',
    glassElevatedBg: 'rgba(255, 255, 255, 0.90)',
    rowBg: 'rgba(255, 255, 255, 0.76)',
    rowActiveBg: 'rgba(217, 119, 6, 0.14)',
    rowBorder: 'rgba(15, 23, 42, 0.08)',
    borderGradientTop: 'rgba(255, 255, 255, 0.98)',
    borderColor: 'rgba(255, 255, 255, 0.88)',
    specularBorderGradient:
      'linear-gradient(135deg, rgba(255,255,255,0.98), rgba(148,163,184,0.22) 50%, rgba(217,119,6,0.38))',
    activeSpecularBorderGradient:
      'linear-gradient(135deg, rgba(255,255,255,1), rgba(217,119,6,0.45) 50%, rgba(217,119,6,0.82))',
    textPrimary: '#0B1220',
    textSecondary: '#41516B',
    accent: '#C98A16',
    accentText: '#FFFFFF',
    accentGlow: 'rgba(201, 138, 22, 0.42)',
    sheetBg: 'rgba(248, 250, 252, 0.96)',
  },
  AURORA_BLUE: {
    isLight: false,
    bgBase: '#050D1A',
    bgGradient: 'linear-gradient(155deg, #050D1A 0%, #081A2E 52%, #0B253A 100%)',
    meshGradient:
      'radial-gradient(circle at 18% 15%, rgba(14, 165, 233, 0.46), transparent 54%), radial-gradient(circle at 84% 46%, rgba(20, 184, 166, 0.40), transparent 55%), radial-gradient(circle at 32% 86%, rgba(99, 102, 241, 0.36), transparent 55%)',
    orbColors: [
      'rgba(14, 165, 233, 0.50)',
      'rgba(20, 184, 166, 0.44)',
      'rgba(99, 102, 241, 0.42)',
    ],
    glassBg: 'rgba(10, 26, 46, 0.56)',
    glassElevatedBg: 'rgba(14, 36, 62, 0.78)',
    rowBg: 'rgba(255, 255, 255, 0.06)',
    rowActiveBg: 'rgba(56, 189, 248, 0.16)',
    rowBorder: 'rgba(186, 230, 253, 0.12)',
    borderGradientTop: 'rgba(186, 230, 253, 0.48)',
    borderColor: 'rgba(186, 230, 253, 0.28)',
    specularBorderGradient:
      'linear-gradient(135deg, rgba(186,230,253,0.48), rgba(56,189,248,0.08) 50%, rgba(56,189,248,0.42))',
    activeSpecularBorderGradient:
      'linear-gradient(135deg, rgba(224,242,254,0.72), rgba(56,189,248,0.45) 50%, rgba(56,189,248,0.82))',
    textPrimary: '#F0F9FF',
    textSecondary: '#9CD5FA',
    accent: '#38BDF8',
    accentText: '#041423',
    accentGlow: 'rgba(56, 189, 248, 0.56)',
    sheetBg: 'rgba(8, 20, 36, 0.96)',
  },
  RUBY_SUNSET: {
    isLight: false,
    bgBase: '#11050B',
    bgGradient: 'linear-gradient(155deg, #11050B 0%, #1F0914 52%, #2B0D19 100%)',
    meshGradient:
      'radial-gradient(circle at 20% 15%, rgba(225, 29, 72, 0.46), transparent 55%), radial-gradient(circle at 82% 45%, rgba(234, 88, 12, 0.38), transparent 55%), radial-gradient(circle at 34% 85%, rgba(147, 51, 234, 0.34), transparent 55%)',
    orbColors: [
      'rgba(242, 82, 82, 0.52)',
      'rgba(249, 115, 22, 0.42)',
      'rgba(168, 85, 247, 0.40)',
    ],
    glassBg: 'rgba(34, 10, 22, 0.56)',
    glassElevatedBg: 'rgba(48, 14, 30, 0.78)',
    rowBg: 'rgba(255, 255, 255, 0.06)',
    rowActiveBg: 'rgba(242, 82, 82, 0.18)',
    rowBorder: 'rgba(254, 205, 211, 0.12)',
    borderGradientTop: 'rgba(254, 205, 211, 0.46)',
    borderColor: 'rgba(254, 205, 211, 0.28)',
    specularBorderGradient:
      'linear-gradient(135deg, rgba(254,205,211,0.48), rgba(255,255,255,0.06) 50%, rgba(242,82,82,0.45))',
    activeSpecularBorderGradient:
      'linear-gradient(135deg, rgba(255,241,242,0.72), rgba(242,82,82,0.45) 50%, rgba(242,82,82,0.85))',
    textPrimary: '#FFF1F2',
    textSecondary: '#FDA4AF',
    accent: '#F25252',
    accentText: '#FFFFFF',
    accentGlow: 'rgba(242, 82, 82, 0.62)',
    sheetBg: 'rgba(24, 8, 16, 0.96)',
  },
};

export const MeloxLogo: React.FC<{
  size?: number;
  className?: string;
  showFullArtwork?: boolean;
}> = ({ size = 36, className = '', showFullArtwork = false }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const src = showFullArtwork
    ? '/assets/aistudio/photo_2026-12-04_01-06-18_cf8ce1ec.jpg'
    : '/melox-emblem.png';

  return (
    <div
      className={`shrink-0 rounded-full overflow-hidden flex items-center justify-center bg-[#050507] border border-[#E8B84B]/45 shadow-md ${className}`}
      style={{ width: size, height: size }}
    >
      {!imgFailed ? (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
          decoding="async"
        />
      ) : (
        <svg
          width={Math.round(size * 0.65)}
          height={Math.round(size * 0.65)}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M5 3.8 L19.5 12 L5 20.2 Z"
            stroke="#E8B84B"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 8 v6.2 a1.8 1.8 0 1 1 -1.2 -1.7 V8 l3.8 1.2 v1.5 l-2.6 -0.8 z"
            fill="#E8B84B"
          />
        </svg>
      )}
    </div>
  );
};

export const Music26Icon = MeloxLogo;
