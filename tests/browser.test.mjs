import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {serve} from '../skills/scrolldirector/scripts/server.mjs'
import fs from 'node:fs'
test('gallery playback, reverse, edit/export, fallbacks and rotation',{timeout:110000},async t=>{
  const web=await serve('docs')
  t.after(()=>web.close())
  const browser=await chromium.launch({channel:process.env.SD_CHANNEL||(!fs.existsSync(chromium.executablePath())&&process.platform==='win32'?'msedge':undefined)})
  t.after(()=>browser.close())
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  const host=page.locator('sd-story')
  const stats=()=>host.evaluate(el=>el.stats)
  const seek=async p=>{
    await page.evaluate(x=>window.scrollTo(0,x*(document.documentElement.scrollHeight-innerHeight)),p)
    await page.waitForFunction(x=>{
      const s=document.querySelector('sd-story').stats
      return s.shown!==null&&Math.abs(s.shown-x)<.014
    },p,{timeout:6000})
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true)
    assert.equal(await page.locator('section').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<2),true)
  }
  for(const name of ['phase','bloom','orbit']){
    await page.goto(web.url+name+'/')
    for(const pos of [0,.45,1,.25,0])await seek(pos)
    assert.equal((await stats()).failures,0)
    assert.ok((await stats()).cache<=16)
    await page.setViewportSize({width:390,height:844})
    await seek(.75)
    assert.equal((await stats()).variant,'small')
    await page.setViewportSize({width:844,height:390})
    await seek(0)
    await page.setViewportSize({width:1280,height:760})
  }
  await page.getByText('Phase',{exact:true}).click()
  await page.waitForURL('**/phase/index.html')
  await page.locator('.open').click()
  await page.locator('.add').click()
  assert.equal(await page.locator('option').count(),4)
  await page.locator('.remove').click()
  assert.equal(await page.locator('option').count(),3)
  await page.locator('.phone').click()
  await page.frameLocator('iframe').locator('h2').waitFor({timeout:4000})
  await page.locator('select').selectOption('1')
  const phone=page.frameLocator('iframe')
  await phone.getByRole('heading',{name:'The crossing'}).waitFor({timeout:4000})
  assert.deepEqual(await phone.locator('body').evaluate(()=>[innerWidth,innerHeight]),[390,844])
  await page.locator('textarea').first().fill('Revised')
  await page.locator('[type=range]').fill('0.4')
  await phone.getByRole('heading',{name:'Revised'}).waitFor({timeout:4000})
  const download=page.waitForEvent('download')
  await page.locator('.save').click()
  const c=JSON.parse(fs.readFileSync(await (await download).path()))
  assert.equal(c.chapters[1].title,'Revised')
  assert.equal(c.chapters[1].at,.4)
  await page.locator('.close').click()
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForFunction(()=>document.querySelector('sd-story').classList.contains('still'))
  assert.equal(await page.locator('article').count(),3)
  assert.equal((await stats()).mode,'poster')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.route('**/*.webp',route=>route.abort())
  await page.reload()
  await seek(.8)
  assert.equal((await stats()).mode,'video')
  assert.deepEqual(errors,[])
})
