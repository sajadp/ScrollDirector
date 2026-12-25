import fs from 'node:fs'
import {chromium} from 'playwright'
import {execFileSync} from 'node:child_process'
import {serve} from '../skills/scrolldirector/scripts/server.mjs'
const server=await serve('docs')
const browser=await chromium.launch({channel:process.env.SD_CHANNEL})
try{
  const page=await browser.newPage({viewport:{width:1440,height:840}})
  fs.mkdirSync('.work/take',{recursive:true})
  fs.mkdirSync('artifacts',{recursive:true})
  let j=0
  for(const scene of ['phase','bloom','orbit']){
    await page.goto(server.url+scene+'/')
    for(let i=0;i<96;i++){
      const p=.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,(i-12)/78)))
      await page.evaluate(p=>scrollTo(0,p*(document.body.scrollHeight-innerHeight)),p)
      await page.waitForFunction(p=>{
        const s=document.querySelector('sd-story').stats
        return s.shown!==null&&Math.abs(s.shown-p)<.009
      },p,{timeout:5000})
      await page.screenshot({path:'.work/take/'+String(j++).padStart(4,'0')+'.jpg',quality:92})
    }
  }
}finally{await browser.close();server.close()}
const run=(...opts)=>execFileSync('ffmpeg',['-v','error','-y','-framerate','24','-i','.work/take/%04d.jpg',...opts],{stdio:'inherit'})
run('-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','17','-movflags','+faststart','artifacts/ScrollDirector.mp4')
run('-filter_complex','fps=9,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=bayer:bayer_scale=3','-loop','0','preview.gif')
