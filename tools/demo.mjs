import fs from 'node:fs'
import {names,render} from './sculpture.mjs'
import {build,publish,preview} from '../skills/scrolldirector/scripts/build.mjs'
const subset=process.argv.slice(2)
for(const [i,name] of names.entries()){
  if(subset.length&&!subset.includes(name))continue
  const story='examples/'+name+'.json', out='docs/'+name, input='.work/'+name+'.mp4'
  if(fs.existsSync(out+'/media.json')){
    const media=JSON.parse(fs.readFileSync(out+'/media.json'))
    for(const a of Object.values(media))if(a.count>12&&!a.preview)a.preview=preview(out,a)
    publish(out,JSON.parse(fs.readFileSync(story)),media,null,true)
    continue
  }
  if(!fs.existsSync(input))await render(i)
  build({story,input,out,limit:1080,mode:i?'video':'auto',editor:true})
}
fs.writeFileSync('docs/index.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=vanta/index.html"><title>ScrollDirector</title><a href="vanta/index.html">Open Vanta</a></html>')
