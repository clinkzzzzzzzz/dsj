import { createServer } from 'node:http'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { resolve, extname, sep } from 'node:path'

// The entire pinned variable font is available to both shaping engines, including edited text.
const font = 'output/NotoSansSC.ttf'
const digest = 'a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da'
const source =
  'https://raw.githubusercontent.com/google/fonts/a85815a42757630ce188fdad368c2dfc444d4773/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf'
const matches = (bytes) => createHash('sha256').update(bytes).digest('hex') === digest
export async function serve(port = 0) {
  await mkdir('output', { recursive: true })
  if (!matches(await readFile(font).catch(() => ''))) {
    console.log('Downloading Noto Sans SC (OFL) for the local study…')
    const bytes = execFileSync('curl', ['--retry', '2', '-fsSL', source], { maxBuffer: 32 << 20 })
    if (!matches(bytes)) throw Error('Unexpected Noto Sans SC file')
    await writeFile(font, bytes)
  }
  const mime = {
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.ttf': 'font/ttf',
    '.wasm': 'application/wasm',
    '.html': 'text/html; charset=utf-8',
  }
  const server = createServer(async (req, res) => {
    try {
      const path = new URL(req.url, 'http://localhost').pathname
      const file = resolve('.' + (path === '/' ? '/index.html' : path))
      if (!file.startsWith(resolve('.') + sep) || !mime[extname(file)]) throw Error()
      const data = await readFile(file)
      res.writeHead(200, { 'Content-Type': mime[extname(file)] })
      res.end(data)
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise((done) => server.listen(port, '127.0.0.1', done))
  return { url: 'http://127.0.0.1:' + server.address().port, close: () => server.close() }
}
if (process.argv[1] === import.meta.filename) console.log((await serve(4173)).url)
