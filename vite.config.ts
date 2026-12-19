import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import * as esbuild from 'esbuild';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function devBundleHeavyDataPlugin(): Plugin {
  const cache = new Map<string, string>();
  const targetSuffixes = [
    '/src/data/sakhis.ts',
    '/src/data/granths/masterGranthIndex.ts',
  ];

  return {
    name: 'dev-bundle-heavy-data',
    apply: 'serve',
    handleHotUpdate({ file }) {
      const normalized = file.replace(/\\/g, '/');
      if (normalized.includes('/src/data/')) {
        cache.clear();
      }
    },
    async load(id) {
      if (id.includes('?')) return null;
      const normalized = id.replace(/\\/g, '/');
      const matched = targetSuffixes.some((suffix) => normalized.endsWith(suffix));
      if (!matched) return null;

      const cached = cache.get(normalized);
      if (cached) {
        return { code: cached, map: null };
      }

      const isGranthIndex = normalized.endsWith('/src/data/granths/masterGranthIndex.ts');
      const result = await esbuild.build({
        entryPoints: [id],
        bundle: true,
        format: 'esm',
        write: false,
        platform: 'browser',
        target: 'esnext',
        plugins: [
          {
            name: 'externalize-shared-modules',
            setup(build) {
              build.onResolve({ filter: /^\.\.\// }, (args) => ({
                path: args.path,
                external: true,
              }));
              if (isGranthIndex) {
                build.onResolve({ filter: /^\.\/sakhiSangrahAng\d+/ }, (args) => ({
                  path: args.path,
                  external: true,
                }));
              }
            },
          },
        ],
      });

      const code = result.outputFiles[0]?.text;
      if (!code) return null;
      cache.set(normalized, code);
      return { code, map: null };
    },
  };
}

export default defineConfig(({ command }) => {
  const appVersion = process.env.VITE_APP_VERSION || '1.0.0';
  const appVersionCode = Number(process.env.VITE_APP_VERSION_CODE || 1);
  const buildId =
    command === 'build'
      ? `${appVersion}-${process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) || Date.now()}`
      : 'dev';

  return {
    define: {
      __APP_VERSION__: JSON.stringify(appVersion),
      __APP_VERSION_CODE__: appVersionCode,
      __GITHUB_REPO__: JSON.stringify(process.env.VITE_GITHUB_REPOSITORY || ''),
      __BUILD_ID__: JSON.stringify(buildId),
    },
    plugins: [
      devBundleHeavyDataPlugin(),
      react(),
      tailwindcss(),
      {
        name: 'emit-version-manifest',
        apply: 'build',
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'version.json',
            source: JSON.stringify(
              {
                version: appVersion,
                versionCode: appVersionCode,
                buildId,
                builtAt: new Date().toISOString(),
              },
              null,
              2
            ),
          });
        },
      },
      VitePWA({
        registerType: 'autoUpdate',
        useCredentials: true,
        manifest: false,
        includeAssets: [],
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,jpg,jpeg,svg,webp,woff2}'],
          globIgnores: ['**/.aistudio/**', '**/assets/aistudio/**', '**/standalone-codesandbox.html', '**/version.json'],
          maximumFileSizeToCacheInBytes: 15 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          ignoreURLParametersMatching: [/.*/],
          navigateFallback: undefined,
          runtimeCaching: [
            {
              urlPattern: ({ sameOrigin, url }) => sameOrigin && url.pathname === '/version.json',
              handler: 'NetworkOnly',
            },
            {
              urlPattern: ({ sameOrigin, request, url }) =>
                sameOrigin &&
                (request.mode === 'navigate' ||
                  request.destination === 'document' ||
                  url.pathname === '/' ||
                  url.pathname === '/index.html'),
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'sahebworld-html-shell',
                matchOptions: {
                  ignoreSearch: true,
                },
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 7,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: ({ sameOrigin, request }) =>
                sameOrigin &&
                (request.destination === 'image' ||
                  request.destination === 'font' ||
                  /\.(?:png|jpg|jpeg|svg|gif|webp|ico|woff|woff2)$/i.test(request.url)),
              handler: 'CacheFirst',
              options: {
                cacheName: 'sahebworld-static-assets',
                expiration: {
                  maxEntries: 200,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: ({ sameOrigin, request }) =>
                sameOrigin &&
                (request.destination === 'script' || request.destination === 'style'),
              handler: 'CacheFirst',
              options: {
                cacheName: 'sahebworld-app-shell',
                expiration: {
                  maxEntries: 150,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: ({ sameOrigin, url }) => sameOrigin && url.pathname.startsWith('/api/config'),
              handler: 'NetworkFirst',
              options: {
                cacheName: 'sahebworld-api-config',
                networkTimeoutSeconds: 2,
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 7,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
        },
      }),
      {
        name: 'exclude-aistudio-artifacts',
        resolveId(source) {
          if (source.includes('.aistudio/') || source.includes('.aistudio\\')) {
            return { id: source, external: true };
          }
          return null;
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(process.cwd(), '.'),
      },
    },
    build: {
      target: 'esnext',
      chunkSizeWarningLimit: 3000,
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/motion/')) {
              return 'vendor-motion';
            }
            if (id.includes('node_modules/lucide-react/')) {
              return 'vendor-icons';
            }
            if (id.includes('node_modules/firebase/') || id.includes('node_modules/@firebase/')) {
              return 'vendor-firebase';
            }
            if (id.includes('node_modules/echarts/') || id.includes('node_modules/recharts/') || id.includes('node_modules/d3-')) {
              return 'vendor-charts';
            }
            if (id.includes('node_modules/jspdf/') || id.includes('node_modules/html2canvas/')) {
              return 'vendor-pdf';
            }
            const batchMatch = id.match(/\/src\/data\/sakhisBatch(\d+)/);
            if (batchMatch) {
              const num = parseInt(batchMatch[1], 10);
              return num <= 20 ? 'sakhis-batches-1' : 'sakhis-batches-2';
            }
            if (
              id.includes('/src/data/sakhis') &&
              (id.includes('KoAng') ||
                id.includes('GyanGudri') ||
                id.includes('PrabhatSandhya') ||
                id.includes('Arjinama') ||
                id.includes('Aarti'))
            ) {
              return 'sakhis-angs';
            }
          },
        },
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'lucide-react',
        'motion/react',
        'firebase/app',
        'firebase/auth',
        'firebase/firestore',
        'firebase/storage',
        'canvas-confetti',
        'qrcode.react',
      ],
    },
    server: {
      allowedHosts: true,
      cors: true,
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : { ignored: ['**/.aistudio/**'] },
    },
  };
});
