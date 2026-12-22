// Distinguish re-registration during remount from growth in one moving view.
import { writeFile } from 'node:fs/promises'
import { launch } from './browser.mjs'
const h = await launch(process.argv.includes('--vulkan'))
const results = {}
try {
  for (const [mode, text] of [
    ['kit', 'whole'],
    ['kit', 'plain'],
    ['kit', 'runs'],
    ['three', 'browser'],
  ]) {
    const page = await h.open(mode, 1280, 1, { text })
    await page.screenshot({ path: 'output/shape-' + text + '.png' })
    const cdp = await page.context().newCDPSession(page)
    const rows = (results[text] = [])
    for (let chunk = 0; chunk < 12; chunk++) {
      const resources = await page.evaluate(async (c) => {
        for (let i = 0; i < 60; i++) {
          await new Promise(requestAnimationFrame)
          lab.render((60 * c + i) / 30)
        }
        return lab.stats()
      }, chunk)
      await cdp.send('HeapProfiler.collectGarbage')
      const { usedSize, backingStorageSize } = await cdp.send('Runtime.getHeapUsage')
      rows.push({ frames: (chunk + 1) * 60, usedSize, backingStorageSize, ...resources })
      console.log(text, rows.at(-1))
      if (resources.wasmBytes > 512 * 2 ** 20) break
    }
    await page.close()
  }
  await writeFile('output/residence.json', JSON.stringify(results, null, 2) + '\n')
} finally {
  await h.close()
}
