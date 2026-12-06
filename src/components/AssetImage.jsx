import { useState } from 'react';
import { Sparkles, Image as ImageIcon, Lock } from 'lucide-react';
import { existingAssets } from 'virtual:asset-manifest';

function normalizeAssetPath(rawPath) {
  if (!rawPath) return '';
  return rawPath
    .replace(/^\/+/, '')
    .replace(/^public\/assets\//, '')
    .replace(/^assets\//, '');
}

/**
 * Renders high-resolution webtoon PNG/WebP assets from public/assets/ when present.
 * When an asset is not yet added, renders a sleek dark webtoon silhouette card
 * with the exact expected path and zero console 404 errors.
 */
export default function AssetImage({
  src,
  fallbackSrc,
  alt = '',
  label,
  subtitle,
  variant = 'card',
  accentColor = '#38bdf8',
  locked = false,
  className = '',
  imgClassName = '',
}) {
  const [erroredSrc, setErroredSrc] = useState(null);

  const primaryRel = normalizeAssetPath(src);
  const secondaryRel = normalizeAssetPath(fallbackSrc);

  // Optimized .webp (made by `npm run images`) wins over .png/.jpg of the same name.
  const variantsOf = (rel) =>
    rel
      ? [
          rel.replace(/\.(png|jpe?g)$/i, '.webp'),
          rel,
          rel.replace(/\.(png|webp)$/i, '.jpg'),
          rel.replace(/\.(jpe?g|webp)$/i, '.png'),
        ]
      : [];
  const candidates = [...variantsOf(primaryRel), ...variantsOf(secondaryRel)].filter(Boolean);

  const resolvedRel =
    candidates.find((rel) => existingAssets.has(rel) && erroredSrc !== rel) || null;

  if (resolvedRel && !locked) {
    const baseUrl = import.meta.env.BASE_URL || './';
    const finalUrl = `${baseUrl}assets/${resolvedRel}`;
    return (
      <img
        src={finalUrl}
        alt={alt || label || resolvedRel}
        draggable={false}
        onError={() => setErroredSrc(resolvedRel)}
        className={`${variant === 'character' ? 'object-contain' : 'object-cover'} select-none ${className} ${imgClassName}`}
      />
    );
  }

  const expectedPath = `public/assets/${primaryRel || secondaryRel || 'placeholder.png'}`;
  const hasPosition = /\b(absolute|fixed|sticky)\b/.test(className);

  return (
    <div
      className={`${hasPosition ? '' : 'relative '}overflow-hidden flex flex-col items-center justify-center border border-slate-700/70 bg-slate-950/90 text-center ${className}`}
      style={{
        boxShadow: `inset 0 0 36px ${accentColor}1f`,
      }}
    >
      {/* Webtoon angled speed-line accent */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage: `linear-gradient(125deg, transparent 35%, ${accentColor}30 50%, transparent 65%)`,
        }}
      />
      <div
        className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full blur-2xl opacity-30"
        style={{ backgroundColor: accentColor }}
      />

      {/* Sleek silhouette emblem (no childish SVG characters) */}
      <div className="relative z-10 w-full min-w-0 flex flex-col items-center gap-1.5 px-2.5 py-2">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-slate-900/90 shadow-lg shrink-0"
          style={{ boxShadow: `0 0 18px ${accentColor}35` }}
        >
          {locked ? (
            <Lock className="h-5 w-5 text-slate-400" />
          ) : variant === 'character' ? (
            <Sparkles className="h-5 w-5" style={{ color: accentColor }} />
          ) : (
            <ImageIcon className="h-5 w-5" style={{ color: accentColor }} />
          )}
        </div>

        {label && (
          <div className="w-full text-xs font-bold tracking-tight text-slate-100 leading-tight truncate">
            {label}
          </div>
        )}
        {subtitle && (
          <div className="w-full text-[11px] text-slate-400 leading-tight truncate">
            {subtitle}
          </div>
        )}
        <div
          title={expectedPath}
          className="mt-0.5 w-full max-w-full rounded-md border border-slate-700/80 bg-slate-900/85 px-2 py-0.5 font-mono text-[10px] text-slate-400 truncate"
        >
          {expectedPath}
        </div>
      </div>
    </div>
  );
}
