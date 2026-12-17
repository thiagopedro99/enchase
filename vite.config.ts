import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import cascadeLadder from './scripts/cascadeLadder.mjs';
import { sentinelRule } from './scripts/cssOutputs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const stylesheetSentinel = () => ({
  name: 'enchase-stylesheet-sentinel',
  apply: (_config: unknown, { command }: { command: string }) => command === 'serve' && !process.env.VITEST,
  transformIndexHtml: () => [{ tag: 'style', children: sentinelRule, injectTo: 'head' as const }],
});

export default defineConfig({
  plugins: [react(), stylesheetSentinel()],

  css: { postcss: { plugins: process.env.ENCHASE_CASCADE_LADDER === 'off' ? [] : [cascadeLadder()] } },

  resolve: {
    alias: {
      'enchase/theme': resolve(__dirname, './lib/theme.ts'),
      'enchase/locales': resolve(__dirname, './lib/locales.ts'),
      'enchase/icons': resolve(__dirname, './lib/icons.ts'),
      'enchase/styles': resolve(__dirname, './lib/styles'),
      'enchase/headless': resolve(__dirname, './lib/headless'),
      'enchase/experimental': resolve(__dirname, './lib/experimental'),
      enchase: resolve(__dirname, './lib/index.ts'),
      '@components': resolve(__dirname, './src/components'),
      '@assets': resolve(__dirname, './src/assets'),
      '@styles': resolve(__dirname, './src/styles'),
      '@utils': resolve(__dirname, './src/utils'),
      '@hooks': resolve(__dirname, './src/hooks'),
      '@motion': resolve(__dirname, './src/motion'),
      '@tests': resolve(__dirname, './src/tests'),
      '@demo': resolve(__dirname, './demo'),
      '@worker': resolve(__dirname, './worker/src'),
      '@docs': resolve(__dirname, './src/docs'),
      '@locales': resolve(__dirname, './src/locales'),
    },
  },

  build: {
    target: 'esnext',
    cssCodeSplit: true,
    cssMinify: 'lightningcss',
    sourcemap: false,
    chunkSizeWarningLimit: 500,

    rolldownOptions: {
      output: {
        comments: { legal: false },

        manualChunks: (id) => {
          if (!id.includes('node_modules')) {
            return;
          }

          if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) {
            return 'react-vendor';
          }

          return 'vendor';
        },

        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const name = assetInfo.names[0];

          if (!name) {
            return 'assets/[name]-[hash][extname]';
          }

          const ext = name.split('.').pop() ?? '';

          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
            return `assets/images/[name]-[hash][extname]`;
          }
          if (/woff2?|eot|ttf|otf/i.test(ext)) {
            return `assets/fonts/[name]-[hash][extname]`;
          }
          if (ext === 'css') {
            return `assets/css/[name]-[hash][extname]`;
          }
          return `assets/[ext]/[name]-[hash][extname]`;
        },
      },

      treeshake: {
        manualPureFunctions: ['console.log', 'console.debug'],
        moduleSideEffects: [{ test: /\/src\//, sideEffects: false }],
      },
    },

    reportCompressedSize: true,
  },

  server: {
    hmr: {
      overlay: false,
    },
  },

  optimizeDeps: {
    include: [
      'react',
      'react-dom',
    ],
  },

  publicDir: 'public',

  test: {
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    globalSetup: ['./src/tests/hydration/serverHtml.setup.ts'],
    testTimeout: 15000,
    css: false
  },
});
