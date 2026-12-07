import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Scans public/assets recursively so AssetImage can check whether an image exists
 * without triggering browser 404 console errors for ungenerated webtoon assets.
 */
function assetManifestPlugin() {
  const virtualModuleId = 'virtual:asset-manifest';
  const resolvedVirtualModuleId = '\0' + virtualModuleId;

  function collectAssets(assetsRoot) {
    if (!fs.existsSync(assetsRoot)) return [];
    const results = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(fullPath);
        } else if (/\.(png|webp|jpg|jpeg|svg|gif)$/i.test(entry.name)) {
          const rel = path.relative(assetsRoot, fullPath).split(path.sep).join('/');
          results.push(rel);
        }
      }
    };
    walk(assetsRoot);
    return results.sort();
  }

  let publicAssetsDir = path.resolve(process.cwd(), 'public', 'assets');

  return {
    name: 'hero-academy-asset-manifest',
    configResolved(config) {
      publicAssetsDir = path.resolve(config.root, 'public', 'assets');
    },
    resolveId(id) {
      if (id === virtualModuleId) return resolvedVirtualModuleId;
    },
    load(id) {
      if (id === resolvedVirtualModuleId) {
        const list = collectAssets(publicAssetsDir);
        return `export const existingAssets = new Set(${JSON.stringify(list)});`;
      }
    },
    configureServer(server) {
      if (fs.existsSync(publicAssetsDir)) {
        server.watcher.add(publicAssetsDir);
      }
      const reloadManifest = (filePath) => {
        if (!filePath.startsWith(publicAssetsDir)) return;
        const mod = server.moduleGraph.getModuleById(resolvedVirtualModuleId);
        if (mod) {
          server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: 'full-reload' });
        }
      };
      server.watcher.on('add', reloadManifest);
      server.watcher.on('unlink', reloadManifest);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    assetManifestPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: {
        enabled: false,
      },
      includeAssets: ['assets/icons/icon-192.png', 'assets/icons/icon-512.png'],
      // Optimized WebP art is ~1MB in total, so precache it all: after the first
      // visit every screen opens instantly, even offline.
      workbox: {
        globPatterns: ['**/*.{js,css,html,webp,png,svg}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
      manifest: {
        name: 'Hero Academy — 히어로 아카데미',
        short_name: '히어로 아카데미',
        description: '초등 2학년 수학·통합교과(나·자연·마을·세계) 웹툰 게임 앱',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'landscape',
        theme_color: '#090d1a',
        background_color: '#090d1a',
        lang: 'ko',
        icons: [
          {
            src: 'assets/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'assets/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
});
