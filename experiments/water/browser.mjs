import { chromium } from 'playwright'
import { serve } from './server.mjs'
export async function launch(hardware = false) {
  const args = hardware
    ? ['--enable-gpu', '--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist']
    : []
  const browser = await chromium.launch({ args, executablePath: process.env.CHROMIUM })
  const server = await serve()
  async function open(mode, width = 1600, deviceScaleFactor = 1, params = {}) {
    const page = await browser.newPage({ viewport: { width, height: (width * 9) / 16 }, deviceScaleFactor })
    page.on('pageerror', (e) => console.error(e))
    page.on('console', (m) => {
      if (m.type() === 'error') console.error(m.text().slice(0, 900))
    })
    await page.goto(server.url + '/?' + new URLSearchParams({ mode, t: 1.25, ...params }))
    await page.waitForFunction(() => window.lab || window.failure)
    const failure = await page.evaluate(() => window.failure)
    if (failure) throw Error(failure)
    return page
  }
  return {
    open,
    browser,
    url: server.url,
    close: async () => {
      await browser.close()
      server.close()
    },
  }
}
