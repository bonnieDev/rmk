import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { plainHead, plainMarkdown, plainPage } from './src/content/plain.ts'

/** Writes the plain-HTML version of the site into index.html (src/content/plain.ts) */
const plain = (): Plugin => ({
  name: 'rmk-plain',
  transformIndexHtml: (html) =>
    html
      .replace('</head>', () => plainHead())
      .replace('<div id="root"></div>', () => `<div id="root">${plainPage()}</div>`),
  /** The same words as Markdown, at /llms.txt, for AI tools */
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'llms.txt', source: plainMarkdown() })
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), plain()],
})
