#!/usr/bin/env node
import {build,inspect,publish,validate} from './build.mjs'
import {serve} from './server.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {parseArgs} from 'node:util'
import {spawnSync} from 'node:child_process'
import {createRequire} from 'node:module'
export function playwright(){
  try{return createRequire(path.resolve('package.json'))('playwright')}
  catch{return createRequire(import.meta.url)('playwright')}
}
const usage=`ScrollDirector
  doctor
  inspect VIDEO
  build --input VIDEO [--mobile VIDEO] --story JSON --out NEW_DIR [--mode auto|frames|video] [--limit 1600] [--mobile-limit 800] [--crf 18] [--wp slug] [--editor]
  edit DIR --story JSON --out NEW_DIR [--editor] [--wp slug]
  serve DIR [--port 4173]
  audit DIR_OR_URL --out NEW_DIR [--before DIR_OR_URL] [--selector CSS] [--channel msedge] [--stress]`
async function main(){
  const {values:v,positionals:[cmd,arg]}=parseArgs({allowPositionals:true,options:{
    ...Object.fromEntries('input mobile story out mode wp port limit mobile-limit crf channel selector before'.split(' ').map(k=>[k,{type:'string'}])),
    editor:{type:'boolean'},stress:{type:'boolean'},help:{type:'boolean'}
  }})
  if(v.help||!cmd)return console.log(usage)
  switch(cmd){
    case 'doctor':{
      console.log('Node',process.version)
      for(const name of ['ffmpeg','ffprobe']){
        const tool=spawnSync(name,['-version'],{encoding:'utf8',windowsHide:true})
        console.log(name,tool.stdout?.split('\n')[0]||tool.error?.message)
        if(tool.status!==0)process.exitCode=1
      }
      try{console.log('Playwright installed. Bundled Chromium present:',fs.existsSync(playwright().chromium.executablePath()))}
      catch{console.log('Audit optional: npm i -D playwright && npx playwright install chromium')}
      break
    }
    case 'inspect':console.log(inspect(arg));break
    case 'build':build({...v,limit:v.limit?Number(v.limit):undefined,mobileLimit:Number(v['mobile-limit']??800),crf:Number(v.crf??18)});break
    case 'edit':{
      const config=validate(JSON.parse(fs.readFileSync(v.story,'utf8')))
      const media=JSON.parse(fs.readFileSync(path.join(arg,'media.json'),'utf8'))
      fs.mkdirSync(v.out)
      for(const key of ['wide','small'])for(const ext of ['','.mp4','.jpg','-preview.jpg','-lite.mp4','-strip.webp','-cover.jpg']){
        const file=key+ext,src=path.join(arg,file)
        if(fs.existsSync(src))fs.cpSync(src,path.join(v.out,file),{recursive:true})
      }
      publish(v.out,config,media,v.wp,v.editor)
      break
    }
    case 'serve':console.log((await serve(arg,Number(v.port||4173))).url);break
    case 'audit':{
      const {audit}=await import('./lab.mjs')
      await audit(playwright(),arg,v)
      break
    }
    default:throw Error(usage)
  }
}
main().catch(error=>{console.error(error.message);process.exitCode=1})
