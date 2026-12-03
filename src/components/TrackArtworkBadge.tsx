import React, { useEffect, useState } from 'react';

interface TrackArtworkBadgeProps {
  albumArtUrl?: string;
  isActive?: boolean;
  accent?: string;
  sizeClass?: string;
  roundedClass?: string;
}

export const TrackArtworkBadge: React.FC<TrackArtworkBadgeProps> = React.memo(
  ({
    albumArtUrl,
    isActive = false,
    accent = '#E8B84B',
    sizeClass = 'w-[46px] h-[46px]',
    roundedClass = 'rounded-[14px]',
  }) => {
    const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
    const [failedUrl, setFailedUrl] = useState<string | null>(null);

    useEffect(() => {
      setLoadedUrl(null);
      setFailedUrl(null);
    }, [albumArtUrl]);

    const shouldRenderImg = Boolean(albumArtUrl && failedUrl !== albumArtUrl);
    const isLoaded = Boolean(albumArtUrl && loadedUrl === albumArtUrl);

    return (
      <div
        className={`${sizeClass} ${roundedClass} relative overflow-hidden flex items-center justify-center shrink-0 select-none`}
        style={{
          background:
            'linear-gradient(145deg, #161826 0%, #090A10 58%, #221B0E 100%)',
          border: isActive
            ? `1px solid ${accent}99`
            : '1px solid rgba(232, 184, 75, 0.28)',
          boxShadow: isActive
            ? `0 0 14px ${accent}38, inset 0 1px 0 rgba(255,255,255,0.22)`
            : 'inset 0 1px 0 rgba(255,255,255,0.14)',
        }}
      >
        {/* Crisp dark/gold emblem fallback — never shows broken image or alt text */}
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={`transition-opacity duration-150 ${
            isLoaded ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <defs>
            <linearGradient id="meloxNoteGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F9DF8B" />
              <stop offset="55%" stopColor="#E8B84B" />
              <stop offset="100%" stopColor="#B87E1E" />
            </linearGradient>
          </defs>
          <path
            d="M9.5 17.5a2.6 2.6 0 1 1-1.9-2.5V6.6l9.4-1.8v9.9a2.6 2.6 0 1 1-1.9-2.5V8.1l-5.6 1.1v8.3Z"
            fill="url(#meloxNoteGrad)"
          />
        </svg>

        {shouldRenderImg && (
          <img
            src={albumArtUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={(e) => {
              if (e.currentTarget.naturalWidth > 0) {
                setLoadedUrl(albumArtUrl!);
              } else {
                setFailedUrl(albumArtUrl!);
              }
            }}
            onError={() => setFailedUrl(albumArtUrl!)}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
      </div>
    );
  }
);
