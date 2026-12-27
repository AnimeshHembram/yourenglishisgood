import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type ViteUserConfig } from 'vitest/config'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const here = import.meta.dirname

/** What the phone app keeps, besides the page itself. */
const KEPT = ['public/app.webmanifest', 'public/icon.svg', 'public/icon-192.png', 'public/apple-touch-icon.png']
/**
 * Writes the whole app (code, styles, fonts, lessons) into index.html in the project folder. GitHub Pages shows it as the
 * website and the phone app, and it also opens with a double-click. sw.js next to it keeps the phone's offline copy.
 */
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
      html = html.replace(/\r\n?/g, '\n')
        .replace(/\s*<script type="module"[^>]*><\/script>/, '').replace(/\s*<link rel="stylesheet"[^>]*>/, '')
        .replaceAll(/"\.\/(app\.webmanifest|icon\.svg|apple-touch-icon\.png)"/g, '"./public/$1"')
        .replace('<!doctype html>', '<!doctype html>\n<!-- Made by "npm run build". Edit the files in app/, not this one. -->')
        .replace('</head>', () => `<style>${css.replaceAll('</style', '<\\/style')}</style>\n  </head>`)
        .replace('</body>', () => `<script type="module">${js.replaceAll('</script', '<\\/script')}</script>\n  </body>`)
      const kept = KEPT.map((f) => readFileSync(resolve(here, f)))
      const worker = readFileSync(resolve(here, 'app/sw.js'), 'utf8').replace(/\r\n?/g, '\n')
      // The same mark in both files tells a phone that the page and the worker belong together.
      const mark = createHash('sha256').update(html).update(worker).update(Buffer.concat(kept)).digest('hex').slice(0, 16)
      writeFileSync(resolve(here, 'index.html'), html.replace('<title>', `<meta name="version" content="${mark}" />\n    <title>`))
      writeFileSync(resolve(here, 'sw.js'), `// Made by "npm run build" from app/sw.js.\n${worker.replace("'__VERSION__'", `'${mark}'`).replace('__FILES__', JSON.stringify(['./', ...KEPT]))}`)
    },
  }
}

export default defineConfig(({ mode }): ViteUserConfig => {
  const single = mode === 'single'
  return {
    root: 'app',
    // Relative paths let the built app work from any folder or host.
    base: './',
    define: { __APP_VERSION__: JSON.stringify(JSON.parse(readFileSync(resolve(here, 'package.json'), 'utf8')).version) },
    publicDir: single ? false : resolve(here, 'public'),
    build: single
      ? { outDir: resolve(here, 'node_modules/.single'), emptyOutDir: true, assetsInlineLimit: 10_000_000, modulePreload: false }
      : { outDir: resolve(here, 'dist'), emptyOutDir: true },
    plugins: [
      react(),
      ...(single ? [singleFile()] : []),
    ],
    test: { root: here, include: ['tests/**/*.test.ts'] },
  }
})
