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
