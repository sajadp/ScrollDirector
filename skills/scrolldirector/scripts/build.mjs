import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'

const assets=fileURLToPath(new URL('../assets/',import.meta.url))
const read=name=>fs.readFileSync(path.join(assets,name),'utf8')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function validate(c){
  if(!c||typeof c!=='object')throw Error('Missing configuration')
  for(const key of ['brand','label','alt','lang','nextLabel','backLabel','cta','url','editLabel']){
    if(c[key]!==undefined&&typeof c[key]!=='string')throw Error('Expected text for '+key)
  }
  if(!Array.isArray(c.chapters)||!c.chapters.length||c.chapters.length>24)throw Error('Use 1–24 chapters')
  let last=-1
  for(const [i,s] of c.chapters.entries()){
    if(!s||typeof s.title!=='string'||!s.title.trim()||typeof s.text!=='string')throw Error('Each chapter needs title and text')
    if(s.place!==undefined&&!['low','high','lead'].includes(s.place))throw Error('Unknown chapter placement')
    if([s.label,s.cue].some(x=>x!=null&&typeof x!=='string'))throw Error('Use plain text for cues and labels')
    if(!Number.isFinite(s.at)||s.at<=last||s.at>=.99||(!i&&s.at!==0))throw Error('Chapter positions must start at zero and increase below .99')
    last=s.at
  }
  for(const key of ['bg','ink','accent'])if(c[key]&&!/^#[a-fA-F0-9]{6}$/.test(c[key]))throw Error('Invalid color')
  if(c.url&&!/^(https?:\/\/|#|\/(?![\/\\]))[^\s\\]*$/i.test(c.url))throw Error('Use an HTTP(S), root-relative or fragment link')
  if(c.distance!=null&&(!Number.isFinite(c.distance)||c.distance<1||c.distance>40))throw Error('distance must be 1–40')
  if(c.layout&&!['split','cover'].includes(c.layout))throw Error('layout must be split or cover')
  if(c.style!==undefined&&(!['track','edition','passage'].includes(c.style)||c.layout!=='cover'))throw Error('Choose a film style and use the cover layout')
  if(c.dir&&!['rtl','ltr'].includes(c.dir))throw Error('dir must be rtl or ltr')
  if(c.gallery&&(!Array.isArray(c.gallery)||!c.gallery.every(g=>typeof g.name==='string'&&/^[a-z0-9-]+$/.test(g.slug))))throw Error('Invalid gallery')
  return c
}
export function inspect(src){
  if(!fs.statSync(src).isFile())throw Error('Expected a local video')
  const result=JSON.parse(execFileSync('ffprobe',['-v','error','-protocol_whitelist','file','-select_streams','v:0','-show_entries','stream=width,height,duration:format=duration','-of','json',path.resolve(src)],{encoding:'utf8'}))
  const stream=result.streams[0], duration=Number(stream?.duration||result.format.duration)
  if(!stream?.width||!(duration>0&&Number.isFinite(duration)))throw Error('Invalid or empty video')
  return {width:stream.width,height:stream.height,duration}
}
export function plan(info,mode){
  if(!['auto','frames','video'].includes(mode))throw Error('Use auto, video or frames')
  const fps=24
  return {fps,frames:mode==='frames'||(mode==='auto'&&info.duration<=8&&info.duration>=.15)}
}
export function preview(dir,asset){
  const file=asset.key+'-preview.jpg'
  const scale=256/Math.max(asset.width,asset.height)
  const w=Math.max(2,Math.round(asset.width*scale/2)*2),h=Math.max(2,Math.round(asset.height*scale/2)*2)
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-i',path.join(dir,asset.mp4),'-vf',
    'fps='+36/asset.duration+',scale='+w+':'+h+',tile=6x6','-frames:v','1','-q:v','5','-update','1',path.join(dir,file)],{windowsHide:true})
  return file
}
// A single request gets a seekable first pass, even when the MP4 hasn't arrived.
export function prepareScrub(dir,asset){
  const {key,width,height,duration}=asset
  const scale=Math.min(1,144/Math.max(width,height))
  const w=Math.max(2,Math.round(width*scale/2)*2), h=Math.max(2,Math.round(height*scale/2)*2)
  const run=(args,file)=>execFileSync('ffmpeg',['-v','error','-nostdin','-y','-i',path.join(dir,asset.mp4),'-an','-sn','-map_metadata','-1',...args,path.join(dir,file)],{windowsHide:true})
  if(duration<.15)return
  asset.strip=key+'-strip.webp'
  run(['-vf','fps='+48/duration+',scale='+w+':'+h+',tile=8x6','-frames:v','1','-c:v','libwebp','-quality','40'],asset.strip)
  const limit=key==='wide'?960:640
  const resize='scale=w=min('+limit+'\\,iw):h=min('+limit+'\\,ih):force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos'
  asset.cover=key+'-cover.jpg'
  run(['-vf',resize,'-frames:v','1','-q:v','5','-update','1'],asset.cover)
  if(fs.statSync(path.join(dir,asset.mp4)).size>700000){
    asset.lite=key+'-lite.mp4'
    const bitrate=key==='wide'?'1450k':'720k'
    run(['-vf',resize+',setsar=1','-c:v','libx264','-preset','medium','-crf','26','-maxrate',bitrate,'-bufsize',bitrate,'-pix_fmt','yuv420p','-g','12','-bf','0','-movflags','+faststart'],asset.lite)
  }
}
function encode(input,dir,key,mode,limit,crf){
  const info=inspect(input),{fps,frames}=plan(info,mode)
  const scale=w=>'scale=w=min('+w+'\\,iw):h=min('+w+'\\,ih):force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos'
  function run(src,args,file){
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-protocol_whitelist','file','-i',path.resolve(src),'-map','0:v:0','-an','-sn','-dn','-map_metadata','-1',...args,path.join(dir,file)],{stdio:'inherit',windowsHide:true})
  }
  const mp4=key+'.mp4', poster=key+'.jpg'
  run(input,['-vf',scale(limit)+',fps='+fps+',setsar=1','-c:v','libx264','-preset',crf>18?'fast':'veryfast','-crf',String(crf),'-pix_fmt','yuv420p','-g','6','-bf','0','-movflags','+faststart'],mp4)
  const src=path.join(dir,mp4), out=inspect(src)
  run(src,['-frames:v','1','-q:v','2','-update','1'],poster)
  let count=0
  if(frames){
    fs.mkdirSync(path.join(dir,key))
    run(src,['-vf',scale(Math.min(1080,limit)),'-c:v','libwebp','-quality','83','-start_number','0'],key+'/%05d.webp')
    count=fs.readdirSync(path.join(dir,key)).length
  }
  const asset={...out,mp4,poster,fps,count,key}
  if(count>12)asset.preview=preview(dir,asset)
  prepareScrub(dir,asset)
  return asset
}
export function fragment(config,media,base='./',editor=false){
  const settings=JSON.stringify({config,media,editor}).replaceAll('<','\\u003c')
  return '<sd-story lang="'+esc(config.lang||'en')+'" dir="'+(config.dir||'ltr')+'" data-base="'+esc(base)+'">'+
    '<script type="application/json">'+settings+'</script><noscript><img style="max-width:100%" src="'+esc(base+media.wide.poster)+'" alt="'+esc(config.alt||'')+'">'+
    config.chapters.map(s=>'<h2>'+esc(s.title)+'</h2><p>'+esc(s.text)+'</p>').join('')+
    (config.url?'<a href="'+esc(config.url)+'">'+esc(config.cta||'Continue')+'</a>':'')+'</noscript></sd-story>'
}
export function publish(dir,c,media,slug,editor){
  const write=(file,str)=>fs.writeFileSync(path.join(dir,file),str)
  const html=fragment(c,media,'./',editor)
  const runtime=read('story.js')
  const persian=/^fa($|-)/i.test(c.lang||'')
  if(persian)for(const f of ['vazirmatn.woff2','OFL.txt'])fs.copyFileSync(path.join(assets,f),path.join(dir,f))
  const font=persian?'<style>@font-face{font-family:Vazirmatn;src:url(vazirmatn.woff2) format("woff2");font-weight:100 900;font-display:swap}</style>':''
  write('story.js',c.style?runtime.replace('/* film styles */',read('cinema.css')):runtime)
  write('story.json',JSON.stringify(c,null,2))
  write('media.json',JSON.stringify(media,null,2))
  write('embed.html',fragment(c,media,'./')+'<script defer src="./story.js"></script>')
  const poster=media.wide.cover||media.wide.poster
  const hints=media.small?'<link rel="preload" as="image" media="(orientation:portrait)" href="'+esc(media.small.cover||media.small.poster)+'"><link rel="preload" as="image" media="(orientation:landscape)" href="'+esc(poster)+'">':'<link rel="preload" as="image" href="'+esc(poster)+'">'
  write('index.html','<!doctype html><html lang="'+esc(c.lang||'en')+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+hints+font+'<meta name="description" content="'+esc(c.alt||c.chapters[0].text)+'"><title>'+esc(c.chapters[0].title)+' | '+esc(c.brand||'ScrollDirector')+'</title><style>body{margin:0;background:'+(c.bg||'#090b12')+'}</style><body>'+html+'<script src="story.js"></script></body></html>')
  if(slug){
    if(!/^[a-z][a-z0-9-]{0,50}$/.test(slug))throw Error('Use a lowercase WordPress slug')
    write('story.html',fragment(c,media,'__SD_ASSET_URL__'))
    write(slug+'.php',read('wordpress.php').replaceAll('SD_SLUG',slug))
  }
}
export function build({input,mobile,out,story,mode='auto',wp,editor=false,limit=1600,mobileLimit=800,crf=18}){
  if(!input||!out||!story)throw Error('Supply --input, --story and --out')
  if(!Number.isInteger(limit)||limit<128||limit>4096)throw Error('Invalid size limit')
  if(!Number.isInteger(mobileLimit)||mobileLimit<128||mobileLimit>4096)throw Error('Invalid mobile size limit')
  if(!Number.isInteger(crf)||crf<12||crf>35)throw Error('Choose a CRF from 12 to 35')
  const c=validate(JSON.parse(fs.readFileSync(story,'utf8').replace(/^\uFEFF/,'')))
  if(fs.existsSync(out))throw Error('Choose a new output directory: '+out)
  fs.mkdirSync(path.dirname(out),{recursive:true})
  const dir=fs.mkdtempSync(path.join(path.dirname(out),'.sd-build-'))
  try{
    const media={wide:encode(input,dir,'wide',mode,limit,crf)}
    if(mobile||limit>960)media.small=encode(mobile||input,dir,'small',mode,Math.min(limit,mobileLimit),crf)
    publish(dir,c,media,wp,editor)
    fs.renameSync(dir,out)
    console.log(JSON.stringify({out,media,shortcode:wp?'[sd_'+wp.replaceAll('-','_')+']':undefined}))
  }finally{if(fs.existsSync(dir))fs.rmSync(dir,{recursive:true})}
}
