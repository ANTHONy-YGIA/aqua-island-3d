import { test, expect } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
const dir = 'docs/capturas'
mkdirSync(dir, { recursive: true })
let errors
test.beforeEach(async ({ page }) => {
  errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto('/')
  await expect(page.locator('#loading')).toBeHidden()
  await expect(page.locator('nav button')).toHaveCount(6)
})
test.afterEach(() => expect(errors).toEqual([]))
const shot = async (page, name, wait = 250) => {
  await page.waitForTimeout(wait)
  await page.screenshot({ path: dir + '/' + name + '.png' })
}
const action = (page, name) =>
  page
    .locator('[data-action="' + name + '"]')
    .first()
    .click()
const mode = async (page, i) => {
  const b = page.locator('[data-mode="' + i + '"]')
  await b.click()
  await expect(b).toHaveClass('active')
  await page.waitForTimeout(1450)
}
test('Arranque, pausa, hora, meteorología y reinicio', async ({ page }) => {
  await shot(page, 'panorama', 650)
  await action(page, 'pause')
  const time = page.locator('#time'),
    before = await time.innerText()
  await page.waitForTimeout(1200)
  await expect(time).toHaveText(before)
  await action(page, 'pause')
  await expect(time).not.toHaveText(before)
  await action(page, 'settings')
  await page.locator('#cycle').uncheck()
  await shot(page, 'entorno')
  for (const [txt, hour, name] of [
    ['Alba', '06:06', 'amanecer'],
    ['Ocaso', '17:51', 'atardecer'],
    ['Noche', '23:00', 'noche'],
  ]) {
    await page.getByText(txt, { exact: true }).click()
    await expect(time).toHaveText(hour)
    await action(page, 'close')
    await shot(page, name)
    await action(page, 'settings')
  }
  await page.getByText('Día', { exact: true }).click()
  for (const weather of [
    'Parcialmente nublado',
    'Nublado',
    'Niebla',
    'Lluvia',
    'Tormenta',
  ]) {
    await page.locator('#weather').selectOption(weather)
    await expect(page.locator('#climate')).toContainText(weather)
  }
  await action(page, 'close')
  await shot(page, 'tormenta', 2900)
  await page.keyboard.press('r')
  await expect(page.locator('#climate')).toContainText('Soleado')
  await expect(time).toContainText('10:')
  const dl = page.waitForEvent('download')
  await action(page, 'photo')
  expect((await dl).suggestedFilename()).toMatch(/\.png$/)
})
test('Inspección, seis cámaras, cardumen, inmersión y navegación', async ({
  page,
}) => {
  await page.mouse.click(639, 337)
  await expect(page.locator('#info')).toContainText('Molino de viento')
  await page.keyboard.press('x')
  await expect(page.locator('#hint')).toContainText('Corte del océano')
  await shot(page, 'corte', 1600)
  await mode(page, 1)
  await shot(page, 'sendero')
  await mode(page, 2)
  await expect(page.locator('#location')).toHaveText('Arrecife de coral')
  await expect(page.locator('#depth')).toHaveText(/[34]\.\d m/)
  await shot(page, 'arrecife')
  await page.keyboard.press('t')
  await page.locator('#boids').check()
  await page.locator('#vectors').check()
  await shot(page, 'boids', 480)
  await page.locator('#boids').uncheck()
  await page.locator('#vectors').uncheck()
  await action(page, 'close')
  await page.keyboard.press('f')
  await page.waitForTimeout(1600)
  await page.keyboard.press('p')
  let hit = false
  for (const y of [290, 360, 220, 420, 155]) {
    for (const x of [683, 599, 760, 860, 490, 950]) {
      await page.mouse.click(x, y)
      hit = await page.locator('[data-action="follow"]').isVisible()
      if (hit) break
    }
    if (hit) break
  }
  expect(hit).toBeTruthy()
  await shot(page, 'especie')
  await action(page, 'follow')
  await expect(page.locator('#hint')).toContainText('Seguimiento')
  await page.keyboard.press('p')
  await mode(page, 2)
  await action(page, 'Vida')
  await page.locator('#fish').fill('80')
  await page.locator('#schools').fill('3')
  await action(page, 'school')
  await expect(page.locator('#hint')).toContainText('Seguimiento')
  await mode(page, 3)
  await page.keyboard.down('e')
  await page.waitForTimeout(1900)
  await page.keyboard.up('e')
  await expect(page.locator('#depth')).toHaveText('0.0 m')
  await mode(page, 4)
  await page.keyboard.down('w')
  await page.waitForTimeout(940)
  await page.keyboard.up('w')
  await expect(page.locator('#location')).not.toHaveText('Velero · 0.0 kn')
  await shot(page, 'velero')
  await page.keyboard.press('Space')
  await expect(page.locator('#location')).toContainText('0.0 kn')
  await page.keyboard.press('v')
  await mode(page, 5)
  await page.keyboard.press('h')
  await expect(page.locator('#hud')).toBeHidden()
  await shot(page, 'cine')
  await page.keyboard.press('h')
  await mode(page, 0)
})
test('Calidad, depuración, audio y móvil', async ({ page }) => {
  await action(page, 'audio')
  await action(page, 'audio')
  if (await page.evaluate(() => document.fullscreenEnabled)) {
    await action(page, 'full')
    await page.waitForFunction(() => document.fullscreenElement !== null)
    await action(page, 'full')
    await page.waitForFunction(() => !document.fullscreenElement)
  }
  await action(page, 'settings')
  await page.locator('[data-tab="Gráficos"]').click()
  for (const q of ['Bajo', 'Medio', 'Alto', 'Ultra', 'Medio']) {
    await page.locator('#quality').selectOption(q)
    await expect(page.locator('#quality')).toHaveValue(q)
  }
  await action(page, 'close')
  await page.keyboard.press('t')
  await expect(page.locator('#stats')).toContainText('116 peces')
  for (const k of ['axes', 'bounds', 'normals'])
    await page.locator('#' + k).check()
  await shot(page, 'academico')
  for (const k of [
    'grid',
    'trails',
    'vectors',
    'boids',
    'lights',
    'wire',
    'material',
  ]) {
    await page.locator('#' + k).check()
    await page.locator('#' + k).uncheck()
  }
  await action(page, 'reset')
  await page.setViewportSize({ width: 390, height: 844 })
  await shot(page, 'movil', 600)
  const end = await page.locator('nav').boundingBox()
  expect(end.x + end.width).toBeLessThanOrEqual(390)
  await mode(page, 2)
  await expect(page.locator('#location')).toHaveText('Arrecife de coral')
})
test('Muestra a 1080p, perfil Medio', async ({ page, browser }) => {
  await page.setViewportSize({ width: 1920, height: 1080 })
  await action(page, 'settings')
  await page.locator('[data-tab="Gráficos"]').click()
  await page.locator('#quality').selectOption('Medio')
  await action(page, 'close')
  await page.waitForTimeout(1800)
  const sample = await page.evaluate(async () => {
    const gl = document.querySelector('canvas').getContext('webgl2')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const times = []
    await new Promise((done) => {
      function frame(t) {
        times.push(t)
        if (times.length < 121) requestAnimationFrame(frame)
        else done()
      }
      requestAnimationFrame(frame)
    })
    const sorted = times
      .slice(1)
      .map((v, i) => v - times[i])
      .sort((a, b) => a - b)
    const ms = (times.at(-1) - times[0]) / 120
    return {
      width: gl.drawingBufferWidth,
      height: gl.drawingBufferHeight,
      renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'sin dato',
      frames: 120,
      ms,
      fps: 1000 / ms,
      p95: sorted[113],
    }
  })
  await page.keyboard.press('t')
  await expect(page.locator('#stats')).toContainText('FPS')
  const report = {
    ...sample,
    version: browser.version(),
    profile: 'Medio',
    camera: 'Orbital',
    panel: await page.locator('#stats').innerText(),
  }
  console.log(report)
  writeFileSync(dir + '/medicion.json', JSON.stringify(report, null, 2))
  expect(report.width).toBe(1920)
})
