import { existingAssets } from 'virtual:asset-manifest';

const started = new Set();

function resolveRel(rel) {
  const clean = rel.replace(/^\/+/, '').replace(/^(public\/)?assets\//, '');
  const webp = clean.replace(/\.(png|jpe?g)$/i, '.webp');
  if (existingAssets.has(webp)) return webp;
  if (existingAssets.has(clean)) return clean;
  return null;
}

/**
 * Warms the browser cache for images that will be needed soon
 * (e.g. world maps while the child is still on the home screen).
 * Runs when the browser is idle so it never competes with what is on screen.
 */
export function preloadAssets(relPaths = []) {
  const run = () => {
    relPaths.forEach((rel) => {
      const resolved = resolveRel(rel);
      if (!resolved || started.has(resolved)) return;
      started.add(resolved);
      const img = new Image();
      img.decoding = 'async';
      img.src = `${import.meta.env.BASE_URL || './'}assets/${resolved}`;
    });
  };
  if (typeof window === 'undefined') return;
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 2500 });
  else setTimeout(run, 600);
}
