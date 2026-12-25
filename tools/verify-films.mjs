import {chromium} from 'playwright'
import {serve} from '../skills/scrolldirector/scripts/server.mjs'
import {mkdirSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {join} from 'node:path'
const root=process.env.SD_OUTPUT||'docs'
const media=process.env.SD_MEDIA||'.work/films'
const checks=JSON.parse(readFileSync(join(root,'films.json')))
const out=process.env.SD_SHOTS||'.work/inspect'
mkdirSync(out,{recursive:true})
const web=await serve(root)
const browser=await chromium.launch({channel:process.env.SD_CHANNEL})
const errors=[]
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
try{
 for(const [name,info] of Object.entries(checks)){
  assert.equal(hash(join('examples',name+'.json')),info.config)
  for(const [f,digest] of Object.entries(info.output))assert.equal(hash(join(root,name,f)),digest)
  if(process.env.SD_CHECK_MASTERS){
    for(const [index,suffix] of ['','-portrait'].entries())assert.equal(hash(join(media,name+suffix+'.mp4')),info.master[index])
  }
  const story=JSON.parse(readFileSync(join(root,name,'story.json')))
  for(const [width,height] of [[1440,810],[390,844],[844,390],[320,568]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:width<900})
   page.on('pageerror',e=>errors.push(String(e)))
   await page.goto(web.url+name+'/')
   const hero=page.locator('sd-story')
   const seek=async p=>{
     await page.evaluate(f=>scrollTo(0,f*(document.documentElement.scrollHeight-innerHeight)),p)
     await page.waitForFunction(f=>{
       const s=document.querySelector('sd-story').stats
       return s.shown!==null&&Math.abs(s.shown-f)<.011
     },p,{timeout:5000})
     const stats=await hero.evaluate(el=>el.stats)
     assert.equal(stats.variant,height>width?'small':'wide')
     assert.equal(stats.failures,0)
   }
   for(const [i,s] of story.chapters.entries()){
    await seek(i===0?0:(s.at+(story.chapters[i+1]?.at||1))/2)
    if([1440,390].includes(width))await page.waitForTimeout(280)
    const metrics=await hero.evaluate(el=>{
      const rect=sel=>el.shadowRoot.querySelector(sel).getBoundingClientRect()
      const a=rect('article'),foot=rect('footer'),head=rect('header'),h=rect('h2')
      return {clipped:a.top<head.bottom-1||a.bottom>foot.top+1||h.left<0||h.right>innerWidth+1,heading:el.shadowRoot.querySelector('h2').textContent}
    })
    if(metrics.clipped||metrics.heading!==s.title)errors.push([name,width,i,metrics])
    if([1440,390].includes(width)||metrics.clipped)await page.screenshot({path:join(out,name+'-'+width+'-'+i+'.jpg'),quality:90})
   }
   await seek(1);await seek(.32);await seek(0)
   if(width===1440){
     await page.locator('.play').click()
     await page.waitForFunction(()=>document.querySelector('sd-story').stats.target>.04,null,{timeout:5000})
     await page.mouse.wheel(0,20)
     await page.waitForFunction(()=>document.querySelector('sd-story').shadowRoot.querySelector('.play').getAttribute('aria-pressed')==='false')
     await page.locator('.open').click()
     await page.locator('select').selectOption('2')
     await page.locator('.phone').click()
     await page.frameLocator('iframe').getByRole('heading',{name:story.chapters[2].title}).waitFor({timeout:5000})
     await page.waitForTimeout(350)
     await page.screenshot({path:join(out,name+'-editor.jpg'),quality:90})
     await page.locator('.close').click()
     await page.emulateMedia({reducedMotion:'reduce'})
     await page.waitForFunction(()=>document.querySelector('sd-story').classList.contains('still'))
     assert.equal(await page.locator('article').count(),story.chapters.length)
   }
   await page.close()
  }
  console.log(name,'checked')
 }
}finally{await browser.close();web.close()}
assert.deepEqual(errors,[])
