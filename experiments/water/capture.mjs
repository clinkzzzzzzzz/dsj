import { writeFile, mkdir } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { PNG } from 'pngjs'
import assert from 'node:assert/strict'
import { launch } from './browser.mjs'

const hardware = process.argv.includes('--vulkan')
const h = await launch(hardware)
const report = {}
const save = (name, buffer) => writeFile('output/' + name + '.png', buffer)
const render = (page, t) =>
  page.evaluate((t) => {
    lab.render(t)
  }, t)
const frame = async (page) => PNG.sync.read(await page.screenshot())
function stamp(target, src, x, y, u = 0, v = 0, w = src.width, h = src.height) {
  PNG.bitblt(src, target, u, v, w, h, x, y)
}
function changed(a, b) {
  let diff = 0
  for (let i = 0; i < a.data.length; i += 4) {
    for (let n = i; n < i + 3; n++)
      if (Math.abs(a.data[n] - b.data[n]) > 32) {
        diff++
        break
      }
  }
  return diff
}
async function equipment(mode, row, details) {
  const page = await h.open(mode)
  const base = await frame(page)
  await save(mode, PNG.sync.write(base))
  const result = (report[mode] = await page.evaluate(() => lab.stats()))
  result.chars = await page.evaluate(async () => {
    const { pen } = await import('./drawing.mjs')
    lab.surface.begin(lab.view)
    const w = pen(lab.surface).text(50, 50, '青岚水厂  /  清水输配系统', 30, '#173e34', 730)
    lab.surface.end()
    lab.render(1.25)
    return w
  })
  for (const [i, [x, y]] of [
    [227, 344],
    [560, 185],
    [695, 226],
    [1272, 677],
  ].entries()) {
    await page.evaluate(([x, y]) => lab.zoom(x, y, 4), [x, y])
    const img = await frame(page)
    stamp(details, img, i * 462, row * 374, 0, 0, 456, 368)
  }
  await page.evaluate(() => lab.zoom())
  const rows = new PNG({ width: 1138, height: 4 * 208 - 6 })
  const patches = []
  for (const [i, t] of [4, 5, 6, 8].entries()) {
    await render(page, t)
    const img = await frame(page)
    stamp(rows, img, 0, i * 208, 410, 180, 582, 202)
    stamp(rows, img, 588, i * 208, 1024, 368, 250, 202)
    stamp(rows, img, 844, i * 208, 1257, 362, 294, 202)
    const patch = new PNG({ width: 91, height: 92 })
    stamp(patch, img, 0, 0, 564, 235, 91, 92)
    patches.push(patch)
  }
  result.rotorPixels = [changed(patches[0], patches[1]), changed(patches[0], patches[2])]
  assert.ok(result.rotorPixels[0] > 100)
  assert.equal(result.rotorPixels[1], 0)
  if (mode === 'kit') await save('states', PNG.sync.write(rows))
  await render(page, 1.25)
  if (mode === 'three') {
    result.hits = await page.evaluate(() => {
      const hits = []
      for (const p of lab.render(1.25).pumps) {
        for (let y = -26; y < 26; y += 2) {
          const hit = lab.surface.pick(p.x / 1600, (p.y + y) / 900)
          if (hit) {
            hits.push(hit)
            break
          }
        }
      }
      return hits
    })
    assert.deepEqual(
      result.hits.map((h) => h.id),
      ['P-101', 'P-102', 'P-103'],
    )
  }
  await page.evaluate(() => {
    document.getElementById('edit').click()
  })
  for (const [x, y, u, v] of [
    [1240, 780, 1147, 682],
    [1402, 585, 1362, 561],
    [610, 282, 636, 294],
  ]) {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(u, v, { steps: 4 })
    await page.mouse.up()
  }
  await page.selectOption('#bind', 'C')
  await page.locator('#size').fill('0.83')
  await page.locator('#tint').fill('#30786e')
  result.edited = await page.evaluate(() => {
    window.scrollTo(0, 0)
    const { pumps } = lab.render(1.25)
    const a = pumps[0]
    return [
      lab.work.tangent,
      lab.work.end,
      a.x,
      a.y,
      a.scale,
      a.bind,
      a.flow.value,
      a.shaft.value,
      pumps[1].bind,
      lab.work.annotation,
    ]
  })
  assert.deepEqual(result.edited.slice(0, 9), [[1147, 682], [1362, 561], 636, 294, 0.83, 'C', 0, 1380, 'B'])
  if (mode === 'three') await page.screenshot({ path: 'output/edit.png' })
  await page.close()
  return base
}
async function spatial() {
  const page = await h.open('space')
  report.space = await page.evaluate(() => {
    const hits = []
    for (const yaw of [0, 0.55]) {
      lab.turn(yaw)
      const stack = lab.model.hits(0.48, 0.5)
      hits.push({
        yaw,
        visible: lab.pick(0.48, 0.5),
        stack: [...new Set(stack.map((h) => h.object.userData.id))],
      })
    }
    lab.turn(0)
    return { hits, ...lab.stats() }
  })
  const pair = new PNG({ width: 808, height: 260 })
  for (const [i, hit] of report.space.hits.entries()) {
    await page.evaluate((a) => lab.turn(a), hit.yaw)
    const img = await frame(page)
    hit.rgb = Array.from(img.data.slice(4 * (1600 * 450 + 768), 4 * (1600 * 450 + 768) + 3))
    stamp(pair, img, 408 * i, 0, 568, 320, 400, 260)
  }
  assert.deepEqual(
    report.space.hits.map((x) => x.visible.id),
    ['Impeller', 'Shaft'],
  )
  await save('depth', PNG.sync.write(pair))
  await page.evaluate(() => {
    lab.turn(0)
    lab.model.bloom.strength = 0.43
    lab.model.bloom.radius = 0.48
    lab.model.bloom.threshold = 0.78
    lab.render(1.25)
  })
  const bloom = await frame(page)
  const burn = new PNG({ width: 820, height: 490 })
  stamp(burn, bloom, 0, 0, 390, 167, 820, 490)
  await save('bloom', PNG.sync.write(burn))
  await page.close()
  const layer = await h.open('layer')
  report.layer = await layer.evaluate(() => lab.stats())
  await layer.screenshot({ path: 'output/layer.png' })
  await layer.locator('#outlet').fill('-0.4')
  await layer.locator('#gain').fill('1.3')
  await layer.evaluate(() => {
    window.scrollTo(0, 0)
    lab.turn(0.48)
    lab.render(8.25)
  })
  await layer.screenshot({ path: 'output/reverse.png' })
  report.layer.edited = await layer.evaluate(() => ({
    y: lab.work.outletY,
    gain: lab.work.gain,
    ...lab.stats(),
  }))
  assert.equal(report.layer.edited.y, -0.4)
  await layer.close()
  for (const mode of ['reduced', 'space']) {
    const p = await h.open(mode, 1120)
    await render(p, 5.25)
    await p.screenshot({ path: 'output/' + mode + '-lost.png' })
    await p.close()
  }
}
async function movie(mode) {
  const page = await h.open(mode, 960)
  const folder = 'output/' + mode + '-frames'
  await mkdir(folder, { recursive: true })
  // Offline seek. No capture wall time enters the animation.
  for (let i = 0; i < 144; i++) {
    await page.evaluate((i) => {
      if (lab.model) lab.turn(0.3 * Math.sin((i * Math.PI) / 72))
      lab.render(i / 16 + 0.25)
    }, i)
    await page.screenshot({ path: folder + '/' + i + '.png' })
  }
  await page.close()
  const result = spawnSync(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-framerate',
      '16',
      '-i',
      folder + '/%d.png',
      '-frames:v',
      '144',
      '-vf',
      mode === 'kit' ? 'null' : 'scale=768:432:flags=lanczos',
      '-c:v',
      'libwebp_anim',
      '-quality',
      mode === 'kit' ? '80' : '72',
      '-loop',
      '0',
      'output/' + mode + '.webp',
    ],
    { stdio: 'inherit' },
  )
  if (result.status !== 0) throw Error('ffmpeg with libwebp_anim required for movies')
}
try {
  if (process.argv.includes('--movies')) {
    for (const mode of ['kit', 'space']) await movie(mode)
  } else {
    const details = new PNG({ width: 462 * 4 - 6, height: 374 * 3 - 6 })
    const frames = []
    for (const [row, mode] of ['canvas', 'kit', 'three'].entries()) {
      frames.push(await equipment(mode, row, details))
      report[mode].changed = changed(frames[0], frames.at(-1))
      console.log(mode, report[mode])
    }
    await save('details', PNG.sync.write(details))
    for (const mode of ['kit', 'space']) {
      const page = await h.open(mode, 1280, 2)
      await page.screenshot({ path: 'output/' + mode + '-2x.png' })
      await page.close()
    }
    await spatial()
    console.log(report.space, report.layer)
    await writeFile('output/captures.json', JSON.stringify(report, null, 2) + '\n')
  }
} finally {
  await h.close()
}
