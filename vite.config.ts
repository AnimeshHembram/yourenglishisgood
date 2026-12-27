import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type ViteUserConfig } from 'vitest/config'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const here = import.meta.dirname

/** Writes the whole app (code, styles, fonts, lessons) into index.html in the project folder, so it opens with a double-click. */
function singleFile(): Plugin {
  return {
    name: 'single-file',
    enforce: 'post',
    generateBundle(_, bundle) {
      let html = '', css = '', js = ''
      for (const [name, f] of Object.entries(bundle)) {
        if (f.type === 'chunk') js += f.code
        else if (name.endsWith('.css')) css += f.source
        else if (name.endsWith('.html')) html = String(f.source)
        delete bundle[name]
      }
      html = html
        .replace(/\s*<script type="module"[^>]*><\/script>/, '').replace(/\s*<link rel="stylesheet"[^>]*>/, '')
        .replace(/\s*<link rel="manifest"[^>]*>/, '').replaceAll('"./icon.svg"', '"./public/icon.svg"').replaceAll('"./apple-touch-icon.png"', '"./public/apple-touch-icon.png"')
        .replace('<!doctype html>', '<!doctype html>\n<!-- Made by "npm run build". Edit the files in app/, not this one. -->')
        .replace('</head>', () => `<style>${css.replaceAll('</style', '<\\/style')}</style>\n  </head>`)
        .replace('</body>', () => `<script type="module">${js.replaceAll('</script', '<\\/script')}</script>\n  </body>`)
      writeFileSync(resolve(here, 'index.html'), html)
    },
  }
}

/** Lists every built file for the offline copy, and gives shared links a picture once the address is known. */
function website(): Plugin {
  // Cloudflare Pages sets CF_PAGES_URL. SITE_URL is for a domain of your own.
  const site = (process.env.SITE_URL ?? process.env.CF_PAGES_URL)?.replace(/\/$/, '')
  return {
    name: 'website',
    enforce: 'post',
    transformIndexHtml: () => (site ? [
      { tag: 'meta', attrs: { property: 'og:image', content: `${site}/share.png` }, injectTo: 'head' },
      { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
    ] : []),
    generateBundle(_, bundle) {
      const files = ['./', ...Object.keys(bundle).filter((f) => f !== 'index.html'), 'icon.svg', 'icon-192.png', 'app.webmanifest']
      const hash = createHash('sha256')
      for (const f of Object.values(bundle)) hash.update(f.type === 'chunk' ? f.code : f.source)
      const code = readFileSync(resolve(here, 'app/sw.js'), 'utf8').replace('__FILES__', JSON.stringify(files)).replace('__VERSION__', hash.digest('hex').slice(0, 12))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: code })
    },
  }
}

export default defineConfig(({ mode }): ViteUserConfig => {
  const single = mode === 'single'
  // The Android app and the website share everything except this one file.
  const device = resolve(here, 'app/device', mode === 'android' ? 'android.ts' : 'web.ts')
  return {
    root: 'app',
    // Relative paths let the built app work from any folder or host.
    base: './',
    resolve: { alias: { '#device': device } },
    publicDir: single ? false : resolve(here, 'public'),
    build: single
      ? { outDir: resolve(here, 'node_modules/.single'), emptyOutDir: true, assetsInlineLimit: 10_000_000, modulePreload: false }
      : { outDir: resolve(here, mode === 'android' ? 'dist-android' : 'dist'), emptyOutDir: true },
    plugins: [
      react(),
      ...(single ? [singleFile()] : mode === 'android' ? [] : [website()]),
    ],
    test: { root: here, include: ['tests/**/*.test.ts'] },
  }
})
