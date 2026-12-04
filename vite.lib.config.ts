import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { dirname, resolve } from 'path'
import { fileURLToPath } from 'url'
import { readFileSync } from 'fs'
import cascadeLadder from './scripts/cascadeLadder.mjs'

const root = dirname(fileURLToPath(import.meta.url))

const browsers: Record<string, string> = { chrome: 'chrome', edge: 'edge', firefox: 'firefox', safari: 'safari', ios_saf: 'ios' }

const toCssTarget = (entry: string) => {
  const [, name, version] = /^(\w+) >= ([\d.]+)$/.exec(entry) ?? []

  if (!browsers[name]) throw new Error(`the browserslist entry "${entry}" is not name >= version for ${Object.keys(browsers).join(', ')}`)

  return `${browsers[name]}${version}`
}

const cssTarget = (JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')).browserslist as string[]).map(toCssTarget)

const isClientEntry = (name: string) => name === 'index' || name.startsWith('headless/') || name.startsWith('experimental/')

export default defineConfig({
  plugins: [react()],

  css: { postcss: { plugins: [cascadeLadder()] } },

  resolve: {
    alias: {
      '@components': resolve(root, './src/components'),
      '@assets': resolve(root, './src/assets'),
      '@styles': resolve(root, './src/styles'),
      '@utils': resolve(root, './src/utils'),
      '@hooks': resolve(root, './src/hooks'),
      '@motion': resolve(root, './src/motion'),
      '@locales': resolve(root, './src/locales')
    }
  },

  build: {
    target: 'es2022',
    outDir: 'dist-lib',
    emptyOutDir: true,
    sourcemap: false,
    minify: false,
    cssCodeSplit: false,
    cssTarget,
    cssMinify: 'lightningcss',
    copyPublicDir: false,
    lib: {
      entry: {
        index: resolve(root, 'lib/index.ts'),
        theme: resolve(root, 'lib/theme.ts'),
        locales: resolve(root, 'lib/locales.ts'),
        icons: resolve(root, 'lib/icons.ts'),
        'headless/tabs': resolve(root, 'lib/headless/tabs.ts'),
        'headless/pagination': resolve(root, 'lib/headless/pagination.ts'),
        'headless/segmented-control': resolve(root, 'lib/headless/segmented-control.ts'),
        'headless/accordion': resolve(root, 'lib/headless/accordion.ts'),
        'headless/slider': resolve(root, 'lib/headless/slider.ts'),
        'experimental/tabs': resolve(root, 'lib/experimental/tabs.ts'),
        'experimental/pagination': resolve(root, 'lib/experimental/pagination.ts'),
        'experimental/segmented-control': resolve(root, 'lib/experimental/segmented-control.ts'),
        'experimental/accordion': resolve(root, 'lib/experimental/accordion.ts'),
        'experimental/slider': resolve(root, 'lib/experimental/slider.ts'),
        'experimental/board': resolve(root, 'lib/experimental/board.ts'),
        'experimental/empty-state': resolve(root, 'lib/experimental/empty-state.ts'),
        'experimental/date-range-picker': resolve(root, 'lib/experimental/date-range-picker.ts'),
        'experimental/file-upload': resolve(root, 'lib/experimental/file-upload.ts'),
        'experimental/stepper': resolve(root, 'lib/experimental/stepper.ts'),
        'experimental/timeline': resolve(root, 'lib/experimental/timeline.ts'),
        'experimental/code-block': resolve(root, 'lib/experimental/code-block.ts'),
        'experimental/tree': resolve(root, 'lib/experimental/tree.ts'),
        'experimental/table-column-resize': resolve(root, 'lib/experimental/table-column-resize.ts'),
        'experimental/table-virtual-rows': resolve(root, 'lib/experimental/table-virtual-rows.ts'),
        'styles/enchase': resolve(root, 'lib/styles/enchase.ts'),
        'styles/material2': resolve(root, 'lib/styles/material2.ts'),
        'styles/material3': resolve(root, 'lib/styles/material3.ts'),
        'styles/shadcn': resolve(root, 'lib/styles/shadcn.ts'),
        'styles/workbench': resolve(root, 'lib/styles/workbench.ts')
      },
      formats: ['es'],
      cssFileName: 'styles'
    },
    rolldownOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: (chunk) => `${chunk.name.replace(/\.css$/, '')}.js`,
        banner: (chunk) => (chunk.isEntry && isClientEntry(chunk.name) ? "'use client'" : '')
      }
    }
  }
})
