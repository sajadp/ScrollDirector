// Capture the real landing page at controlled scroll positions. The orange
// mouse is a recording overlay. It follows the position of the sampled scroll.
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {serve} from '../skills/scrolldirector/scripts/server.mjs'
const web=await serve('docs')
const out='.work/scroll-tour'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({channel:process.env.SD_CHANNEL})
try {
  const page=await b.newPage({viewport:{width:1280,height:720}})
  await page.goto(web.url)
  await page.waitForFunction(()=>document.querySelector('#sonora').currentTime>.08)
  await page.locator('.toggle').click()
  await page.evaluate(async()=>{
    const media=document.querySelector('#sonora')
    media.currentTime=0
    if(media.seeking)await new Promise(resolve=>media.addEventListener('seeked',resolve,{once:true}))
    await document.fonts.ready
    await Promise.all(Array.from(document.querySelectorAll('.shelf img')).map(el=>{el.loading='eager';return el.decode()}))
    const pointer=document.createElement('div')
    pointer.id='scroll-pointer'
    pointer.innerHTML='<span></span><b>↓</b>'
    document.body.append(pointer)
  })
  await page.addStyleTag({content:`
    #scroll-pointer{position:fixed;inset:15% 1.15% auto auto;z-index:10;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:4px;padding:12px 9px;border-radius:32px;background:#d74615;color:white;box-shadow:0 6px 26px #5d300f33}
    #scroll-pointer span{width:24px;height:36px;border:2px solid;border-radius:15px;display:block}
    #scroll-pointer span:after{content:'';display:block;background:white;width:3px;height:9px;margin:6px auto;border-radius:5px}
    #scroll-pointer b{font:24px/1 Arial}
  `})
  const frames=[]
  const move=(a,b,n)=>{for(let i=0;i<n;i++)frames.push(a+(b-a)*(.5-.5*Math.cos(Math.PI*i/n)))}
  move(0,0,4)
  move(0,455,21)
  move(455,500,5)
  move(500,1770,21)
  move(1770,1770,6)
  move(1770,517,17)
  move(517,0,20)
  for(const [i,y] of frames.entries()){
    await page.evaluate(async ({y,up})=>{
      const el=document.querySelector('#scroll-pointer')
      el.style.top=(14+y*63/1770)+'%'
      el.querySelector('b').textContent=up?'↑':'↓'
      scrollTo(0,Math.round(y))
      const video=document.querySelector('#sonora')
      const next=()=>new Promise(requestAnimationFrame)
      await next();await next()
      const start=performance.now()
      while(video.seeking||!document.querySelector('.shot canvas').hidden){
        if(performance.now()-start>3000)throw Error('Pending preview at '+y)
        await next()
      }
      await next()
    },{y,up:i>=55})
    await page.screenshot({path:out+'/'+String(i).padStart(3,'0')+'.jpg',quality:94})
  }
  await page.goto(web.url+'fa/')
  await page.evaluate(async()=>{
    await document.fonts.ready
    await document.querySelector('sd-story').shadowRoot.querySelector('img').decode()
  })
  await page.screenshot({path:'docs/persian.jpg',quality:82})
}finally{await b.close();web.close()}
const run=(...args)=>execFileSync('ffmpeg',['-v','error','-y',...args],{stdio:'inherit'})
run('-framerate','12','-i',out+'/%03d.jpg','-frames:v','94','-vf','scale=864:486:flags=lanczos','-c:v','libwebp_anim','-quality','59','-loop','0','scroll-tour.webp')
run('-framerate','12','-i',out+'/%03d.jpg','-frames:v','94','-vf','fps=9,scale=512:288:flags=lanczos','-c:v','libwebp_anim','-quality','52','-loop','0','scroll-tour-small.webp')
run('-i','films.gif','-vf','fps=6,scale=416:-2:flags=lanczos','-c:v','libwebp_anim','-quality','45','-loop','0','films-preview.webp')
