// Step through each real page. A seek must resolve before we take a browser screenshot.
// The MP4 has the source frame rate. This process is intentionally slower than live playback.
import {chromium} from 'playwright'
import {serve} from '../skills/scrolldirector/scripts/server.mjs'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
const root=process.env.SD_OUTPUT||'docs'
const media=JSON.parse(readFileSync(join(root,'films.json')))
const out='.work/recorded'
mkdirSync(out,{recursive:true})
mkdirSync('artifacts',{recursive:true})
const web=await serve(root)
const browser=await chromium.launch({channel:process.env.SD_CHANNEL})
let frame=0
const trace=[]
try{
  const page=await browser.newPage({viewport:{width:1600,height:900},deviceScaleFactor:1})
  for(const [scene,{frames}] of Object.entries(media)){
    await page.goto(web.url+scene+'/')
    await page.waitForFunction(()=>document.querySelector('sd-story')?.stats?.shown===0)
    // The player defers the first MP4 request until the visitor moves.
    await page.evaluate(()=>scrollTo(0,innerHeight*.25))
    await page.waitForFunction(()=>document.querySelector('sd-story').shadowRoot.querySelector('video').readyState>=2)
    for(let i=0;i<frames;i++){
      const target=i/(frames-1)
      const sample=await page.evaluate(async p=>{
        const el=document.querySelector('sd-story')
        const v=el.shadowRoot.querySelector('video')
        scrollTo(0,p*(document.documentElement.scrollHeight-innerHeight))
        const deadline=performance.now()+4500
        do{
          await new Promise(requestAnimationFrame)
          if(performance.now()>deadline)throw Error('Seek timed out at '+p)
        }while(v.seeking||v.readyState<2||!el.shadowRoot.querySelector('canvas').hidden||Math.abs(el.stats.target-p)>.0009||Math.abs(el.stats.shown-p)>.003)
        await new Promise(requestAnimationFrame)
        return {target:p,time:v.currentTime,shown:el.stats.shown,chapter:el.shadowRoot.querySelector('h2').textContent}
      },target)
      const path=join(out,String(frame).padStart(4,'0')+'.jpg')
      await page.screenshot({path,type:'jpeg',quality:94})
      trace.push({frame,scene,...sample})
      frame++
    }
    console.log(scene,frame)
  }
}finally{await browser.close();web.close()}
writeFileSync('artifacts/film-capture.json',JSON.stringify(trace,null,2))
const run=(...opts)=>execFileSync('ffmpeg',['-v','error','-y','-framerate','24','-i',out+'/%04d.jpg','-frames:v',String(frame),...opts],{stdio:'inherit'})
run('-pix_fmt','yuv420p','-c:v','libx264','-preset','fast','-crf','17','-movflags','+faststart','artifacts/ScrollDirector-Films.mp4')
// A shorter README cut uses real excerpts without additional titles or effects.
const excerpts="select='between(t,0,1.35)+between(t,6.6,7.55)+between(t,10,10.8)+between(t,13,15.75)+between(t,19,20.00)+between(t,24.3,26.35)',setpts=N/24/TB,"
run('-filter_complex',excerpts+"fps=8,scale=672:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=bayer:bayer_scale=5",'-loop','0','films.gif')
// Export the same cut from the captures, before GIF palette reduction.
for (const [width,quality,file] of [[864,62,'films-wide.webp'],[480,54,'films-preview.webp']]) {
  run('-vf',excerpts+'fps=8,scale='+width+':-2:flags=lanczos','-c:v','libwebp_anim','-quality',String(quality),'-loop','0',file)
}
