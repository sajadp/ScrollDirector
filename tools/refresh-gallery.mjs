// Reuse the distributed MP4s. Keep earlier film checks intact for unchanged files.
import {readFileSync as read, writeFileSync as write, existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {prepareScrub,publish} from '../skills/scrolldirector/scripts/build.mjs'
const digest=path=>createHash('sha256').update(read(path)).digest('hex')
const manifest=JSON.parse(read('docs/films.json'))
for(const name of ['sonora','vanta','talus','fa','phase','bloom','orbit']){
  const dir='docs/'+name+'/'
  const film=manifest[name]
  if(film){
    for(const file of ['wide.mp4','small.mp4','wide.jpg','small.jpg']){
      if(film.output[file]!==digest(dir+file))throw Error('Source changed: '+dir+file)
    }
  }
  const media=JSON.parse(read(dir+'media.json'))
  for(const a of Object.values(media)){
    if(!a.strip||!existsSync(dir+a.strip)||process.argv.includes('--encode'))prepareScrub(dir,a)
  }
  const story=JSON.parse(read(dir+'story.json'))
  publish(dir,story,media,null,true)
  if(film){
    const files=Object.values(media).flatMap(a=>[a.cover,a.strip,a.lite].filter(Boolean))
    for(const f of [...Object.keys(film.output),...files])film.output[f]=digest(dir+f)
  }
  console.log(name)
}
write('docs/films.json',JSON.stringify(manifest,null,2)+'\n')
