import { useState } from 'react';
import { PROFILE } from '../../data/profile';

/**
 * Unified replaceable portrait slot.
 * Renders an editorial stylized silhouette placeholder until an authorized
 * photograph URL is supplied in src/data/profile.ts.
 * Fix #3: avoids redundant CSS-mask WebP downloads alongside AVIF.
 */
export function PortraitMedia({
  src,
  alt,
  variant = 'hero',
  eager = false,
}: {
  src: string | null;
  alt: string;
  variant?: 'hero' | 'card';
  eager?: boolean;
}) {
  const [ready, setReady] = useState(false);

  if (!src) {
    return (
      <div
        className={`portrait-placeholder ${variant === 'card' ? 'portrait-placeholder--card' : ''}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="portrait-placeholder__svg"
          viewBox="0 0 360 460"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`ph-sil-${variant}`} x1="180" y1="60" x2="180" y2="450" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.65" />
              <stop offset="65%" stopColor="#0d2d78" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#061230" />
            </linearGradient>
            <radialGradient id={`ph-rim-${variant}`} cx="50%" cy="22%" r="48%">
              <stop offset="0%" stopColor="#ffc83d" stopOpacity="0.4" />
              <stop offset="55%" stopColor="#ff923a" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#ff923a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="180" cy="142" r="118" fill={`url(#ph-rim-${variant})`} />
          <circle cx="180" cy="138" r="62" stroke="#ffd09a" strokeOpacity="0.45" strokeWidth="1.5" />
          <circle cx="180" cy="138" r="56" fill={`url(#ph-sil-${variant})`} />
          <path
            d="M54 460C62 346 108 264 180 264C252 264 298 346 306 460H54Z"
            fill={`url(#ph-sil-${variant})`}
            stroke="#ffd09a"
            strokeOpacity="0.32"
            strokeWidth="1.5"
          />
          <text
            x="180"
            y="156"
            textAnchor="middle"
            fill="#ffd09a"
            fillOpacity="0.88"
            fontFamily="Playfair Display Variable, Georgia, serif"
            fontSize="54"
            fontWeight="600"
          >
            {PROFILE.shortMark}
          </text>
        </svg>
        <span className="portrait-placeholder__badge">Portrait Placeholder</span>
      </div>
    );
  }

  return (
    <span className={`img ${ready ? 'is-ready' : ''}`} style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <span className="img__bone skeleton" aria-hidden="true" />
      <img
        src={src}
        alt={alt}
        width={variant === 'hero' ? 305 : 360}
        height={variant === 'hero' ? 392 : 450}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
        onLoad={() => setReady(true)}
        onError={() => setReady(true)}
        style={
          variant === 'hero'
            ? { width: '94%', height: '94%', objectFit: 'contain', objectPosition: '50% 100%', filter: 'drop-shadow(0 28px 60px rgba(6,18,48,0.55))' }
            : { width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 12%' }
        }
      />
    </span>
  );
}
