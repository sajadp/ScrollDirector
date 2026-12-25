// Rebuild the three film examples exclusively through the public skill CLI.
// All authoring (including layout, navigation and headlines) lives in the JSON inputs.
import {execFileSync} from 'node:child_process'
import {existsSync, readFileSync, writeFileSync, mkdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
const root=resolve(process.env.SD_SKILL||'skills/scrolldirector')
const cli=join(root,'scripts/sd.mjs')
const out=process.env.SD_OUTPUT||'docs'
const media=process.env.SD_MEDIA||'.work/films'
const run=(bin,args)=>execFileSync(bin,args,{stdio:'inherit',windowsHide:true})
const hash=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const sources={}
for(const [name,count,ss] of [['vanta',240,1.65],['sonora',216,1.65],['talus',264,1.35]]){
  const story='examples/'+name+'.json'
  const dir=join(out,name)
  if(existsSync(dir))throw Error('Use SD_OUTPUT to choose a new gallery folder. Already exists: '+dir)
  const files=[]
  for(const mobile of [false,true]){
    const f=join(media,name+(mobile?'-portrait':'')+'.mp4')
    const command=['tools/films/render.py',name,'--frames',String(count),'--ss',String(ss),'--out',media,...(mobile?['--mobile']:[])]
    if(!existsSync(f))run(process.env.PYTHON||'python',command)
    files.push(f)
    run(process.execPath,[cli,'inspect',f])
  }
  run(process.execPath,[cli,'build','--input',files[0],'--mobile',files[1],'--story',story,'--out',dir,'--mode','video','--limit','1920','--mobile-limit','1280','--crf',name==='talus'?'22':'20','--editor'])
  const extra=Object.values(JSON.parse(readFileSync(join(dir,'media.json')))).flatMap(a=>[a.cover,a.strip,a.lite].filter(Boolean))
  const checks=Object.fromEntries(['index.html','story.js','story.json','media.json','wide.mp4','small.mp4','wide.jpg','small.jpg','embed.html',...extra].map(f=>[f,hash(join(dir,f))]))
  sources[name]={frames:count,supersampling:ss,config:hash(story),master:files.map(hash),output:checks}
}
mkdirSync(out,{recursive:true})
writeFileSync(join(out,'films.json'),JSON.stringify(sources,null,2)+'\n')
