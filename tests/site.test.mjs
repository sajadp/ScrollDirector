import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'
import {join} from 'node:path'
import {chromium} from 'playwright'
import {serve} from '../skills/scrolldirector/scripts/server.mjs'

test('the sitemap, public links and metadata point to distributed files', () => {
  const base = 'https://sajadp.github.io/ScrollDirector/'
  const sitemap = readFileSync('docs/sitemap.xml','utf8')
  const pages = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), m => m[1])
  assert.equal(new Set(pages).size, 9)
  for (const url of pages) {
    assert.ok(url.startsWith(base))
    const path = join('docs', url.slice(base.length), 'index.html')
    const html = readFileSync(path, 'utf8')
    assert.match(html, /<title>[^<]+<\/title>/)
    if (url !== base && !url.endsWith('scroll-driven-video/')) continue
    assert.ok(html.includes('rel="canonical" href="' + url + '"'))
    assert.ok(html.includes('property="og:url" content="' + url + '"'))
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])
    assert.equal(schema.url || schema.mainEntityOfPage, url)
    for (const [, ref] of html.matchAll(/(?:href|src|poster|property="og:image" content)="([^"]+)"/g)) {
      const target = new URL(ref, url).href.split('#')[0]
      if (!target.startsWith(base)) continue
      const rel = target.slice(base.length) + (target.endsWith('/') ? 'index.html' : '')
      assert.ok(existsSync(join('docs',rel)), rel)
    }
  }
})

test('the landing page supports keyboard seeking and reduced motion', {timeout: 60000}, async t => {
  const web = await serve('docs')
  t.after(() => web.close())
  const channel = process.env.SD_CHANNEL ||
    (process.platform === 'win32' && !existsSync(chromium.executablePath()) ? 'msedge' : undefined)
  const browser = await chromium.launch({channel})
  t.after(() => browser.close())
  const page = await browser.newPage({viewport: {width: 1280, height: 800}})
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', {
    value: {saveData: false, effectiveType: '3g', downlink: 1.4}
  }))
  await page.goto(web.url)
  await page.waitForFunction(()=>document.querySelector('#sonora').currentTime > .1)
  await page.setViewportSize({width:1920,height:850})
  const clip = page.locator('#sonora')
  const hd = page.getByRole('button',{name:'High definition'})
  assert.match(await clip.getAttribute('src'), /wide-lite\.mp4$/)
  await hd.click()
  await page.waitForFunction(()=>document.querySelector('#sonora').videoWidth === 1920 &&
    document.querySelector('#sonora').classList.contains('ready'))
  assert.equal(await hd.getAttribute('aria-pressed'),'true')
  assert.equal(await page.locator('.shot img').isVisible(),false)
  assert.equal(await clip.evaluate(el=>getComputedStyle(el).maskImage),'none')
  await page.mouse.wheel(0,320)
  await page.waitForFunction(()=>document.querySelector('#sonora').paused && document.querySelector('.opening.manual'))
  await page.waitForFunction(()=>!document.querySelector('#sonora').seeking && document.querySelector('.shot canvas').hidden)
  const at = await clip.evaluate(el=>el.currentTime)
  await hd.click()
  await page.waitForFunction(()=>document.querySelector('#sonora').videoWidth === 960 &&
    document.querySelector('#sonora').classList.contains('ready') && !document.querySelector('#sonora').seeking)
  assert.ok(Math.abs(await clip.evaluate(el=>el.currentTime)-at)<.1)
  await page.setViewportSize({width:1280,height:800})
  assert.equal(await page.locator('.reel video').getAttribute('src'), null)
  const slider = page.getByRole('slider')
  await slider.press('End')
  await page.waitForFunction(() => document.querySelector('.reel video').currentTime > 9.5)
  await page.waitForFunction(() => document.querySelector('#playhead').getAttribute('aria-valuetext').includes('tail'))
  await slider.press('Home')
  await page.waitForFunction(() => document.querySelector('.reel video').currentTime < .1)
  assert.match(await slider.getAttribute('aria-valuetext'),/roadster/)
  await page.emulateMedia({reducedMotion: 'reduce'})
  await page.reload()
  const travel = await page.evaluate(() => document.querySelector('.reel').offsetHeight - document.querySelector('.stage').offsetHeight)
  assert.equal(travel,0)
  assert.equal(await page.locator('#sonora').getAttribute('src'), null)
  await page.setViewportSize({width: 360, height: 740})
  for (const path of ['', 'scroll-driven-video/']) {
    await page.goto(web.url + path)
    assert.equal(await page.locator('h1').count(),1)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),360)
  }
  assert.deepEqual(errors,[])
})

test('data saver lets both previews scrub without requesting a video', {timeout: 30000}, async t => {
  const web = await serve('docs')
  t.after(() => web.close())
  const channel = process.env.SD_CHANNEL ||
    (process.platform === 'win32' && !existsSync(chromium.executablePath()) ? 'msedge' : undefined)
  const browser = await chromium.launch({channel})
  t.after(() => browser.close())
  const page = await browser.newPage({viewport: {width: 390, height: 844}})
  const videos = []
  page.on('request', r => { if (r.url().endsWith('.mp4')) videos.push(r.url()) })
  // Simulate a WebP header arriving well before the body, while the user scrolls.
  let releaseSheet
  const delayed = new Promise(resolve => { releaseSheet = resolve })
  await page.route('**/sonora/small-strip.webp', async route => {
    await delayed
    await route.continue()
  })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', {value: {saveData: true, effectiveType: '2g'}})
    const NativeImage = window.Image
    window.Image = function () {
      const img = new NativeImage()
      for (const [key, value] of [['naturalWidth', 656], ['naturalHeight', 876]]) {
        Object.defineProperty(img, key, {configurable: true, value})
        img.addEventListener('load', () => { delete img[key] }, {once: true})
      }
      return img
    }
  })
  await page.goto(web.url, {waitUntil: 'domcontentloaded'})
  assert.ok((await page.locator('.shot img').evaluate(el => el.currentSrc)).endsWith('sonora-small.webp'))
  for (const [section, stage] of [['.opening', '.stage-audio'], ['.reel', '.stage']]) {
    await page.evaluate(([section, stage]) => {
      const area = document.querySelector(section)
      scrollTo(0, area.offsetTop + (area.offsetHeight - document.querySelector(stage).offsetHeight) * .5)
    }, [section, stage])
    const frame = page.locator(section + ' canvas')
    if (section === '.opening') {
      await page.waitForSelector('.opening.manual')
      const waiting = await frame.isHidden()
      releaseSheet()
      assert.ok(waiting, 'keep the poster visible until the sheet is usable')
    }
    await frame.waitFor({state: 'visible', timeout: 5000})
    assert.ok(await frame.evaluate(el => el.getContext('2d').getImageData(0,0,1,1).data[3] > 0))
    const middle = await frame.evaluate(el => el.toDataURL())
    await page.evaluate(() => scrollBy(0, -250))
    await page.waitForFunction(([selector, previous]) =>
      document.querySelector(selector).toDataURL() !== previous, [section + ' canvas', middle], {timeout: 5000})
  }
  assert.deepEqual(videos, [])
})
