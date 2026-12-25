import fs from 'node:fs'
import path from 'node:path'
import {serve} from './server.mjs'

const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const pct=(items,p)=>items.length?items.slice().sort((a,b)=>a-b)[Math.min(items.length-1,Math.floor(items.length*p))]:null
const round=n=>Number.isFinite(n)?Number(n.toFixed(2)):null

// Executed inside Chromium. Sample media independently of text fades and the page background.
async function sweep({selector}){
  const host=document.querySelector(selector)
  if(!host)throw Error('Missing host: '+selector)
  const root=host.shadowRoot||host, stage=host.shadowRoot?.querySelector('section')
  const y=host.getBoundingClientRect().top+scrollY-(stage?parseFloat(getComputedStyle(stage).top)||0:0)
  const length=host.offsetHeight-(stage?.offsetHeight||innerHeight)
  if(length<2)throw Error('Selected section needs more than one screen of scroll')
  const tiny=document.createElement('canvas')
  tiny.width=tiny.height=24
  const ctx=tiny.getContext('2d',{willReadFrequently:true})
  const tick=()=>new Promise(requestAnimationFrame)
  let prev=null,readable=true
  function pixels(){
    const el=host.matches('video,canvas')?host:[...root.querySelectorAll('canvas,video')].find(v=>v.getClientRects().length&&!v.hidden)
    if(!readable||!el||el.readyState<2)return {}
    try{
      ctx.clearRect(0,0,24,24)
      ctx.drawImage(el,0,0,24,24)
      const now=ctx.getImageData(0,0,24,24).data
      let diff=0,light=0,alpha=0
      for(let i=0;i<now.length;i+=4){
        alpha+=now[i+3];light+=now[i]+now[i+1]+now[i+2]
        if(prev)for(let j=i;j<i+3;j++)diff+=Math.abs(now[j]-prev[j])
      }
      prev=now
      return {delta:diff/1728,blank:alpha===0||light<1728}
    }catch{readable=false;return {}}
  }
  const samples=[]
  for(const [name,start,end,duration] of [['slow',0,.57,1500],['fast',.57,1,420],['stop',1,1,320],['reverse',1,0,1300],['settle',0,0,480]]){
    const t0=await tick()
    let t=t0
    do{
      const progress=Math.min(1,(t-t0)/duration)
      const target=start+(end-start)*progress
      scrollTo({top:y+length*target,behavior:'instant'})
      t=await tick()
      samples.push({name,t,target,actual:(scrollY-y)/length,shown:host.stats?.shown??null,...pixels()})
    }while(Math.abs(samples.at(-1).target-end)>.00001||t-t0<duration)
  }
  return {samples,state:host.stats||{},transfer:performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)}
}
export function summarize({samples,state,transfer}){
  const motion=samples.filter(s=>['slow','fast','reverse'].includes(s.name))
  const intervals=motion.flatMap((s,i)=>i&&motion[i-1].name===s.name?[s.t-motion[i-1].t]:[])
  const deltas=motion.filter(s=>s.delta!==undefined).map(s=>s.delta)
  const lags=[],errors=[]
  for(const [i,s] of motion.entries()){
    if(s.shown==null)continue
    errors.push(Math.abs(s.shown-s.target)*100)
    let j=i
    while(j>0&&motion[j-1].name===s.name&&Math.abs(motion[j-1].target-s.shown)<Math.abs(motion[j].target-s.shown))j--
    lags.push(s.t-motion[j].t)
  }
  const seconds=intervals.reduce((a,b)=>a+b,0)/1000
  return {
    mode:state.mode||'external', variant:state.variant||'external',
    rafHz:round(intervals.length/seconds),longIntervals:intervals.filter(n=>n>25).length,
    changedSamples:deltas.length?deltas.filter(d=>d>.15).length:null,
    blankCandidates:deltas.length?samples.filter(s=>s.blank).length:null,
    maxPixelStep:round(pct(deltas,1)),p95PixelStep:round(pct(deltas,.95)),
    p95TrackingErrorPct:round(pct(errors,.95)),estimatedLagMs:round(pct(lags,.95)),
    reachedEnd:samples.some(s=>s.actual>.99),returned:samples.at(-1).actual<.01,
    previewSamples:state.previewSamples??null,mediaFailures:state.failures??null,transferKiB:round(transfer/1024)
  }
}

async function probe(browser,url,profile,selector,dir,id){
  const mobile=profile!=='desktop'
  const viewport=mobile?{width:390,height:844}:{width:1280,height:760}
  const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const client=await page.context().newCDPSession(page)
  if(profile==='stress'){
    await client.send('Emulation.setCPUThrottlingRate',{rate:4})
    await client.send('Network.enable')
    await client.send('Network.emulateNetworkConditions',{offline:false,latency:90,downloadThroughput:600000,uploadThroughput:250000})
  }
  try{
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000})
    const host=page.locator(selector).first()
    await host.waitFor({timeout:8000})
    await host.evaluate(h=>h.scrollIntoView({block:'start'}))
    await delay(700)
    await page.screenshot({path:path.join(dir,id+'.jpg'),quality:83})
    const data=await page.evaluate(sweep,{selector})
    const result=summarize(data)
    if(mobile){
      const touch=async(type,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:170,y}]:[]})
      await touch('touchStart',680)
      for(let y=640;y>=140;y-=50){await touch('touchMove',y);await delay(22)}
      await touch('touchEnd')
    }else{
      for(const deltaY of [18,30,65,112,150,90,45,20,8])await page.mouse.wheel(0,deltaY)
    }
    await delay(400)
    result.gestureMoved=await host.evaluate(h=>h.getBoundingClientRect().top< -25)
    if(mobile){
      await page.setViewportSize({width:844,height:390})
      await delay(550)
      result.rotationOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)
      await page.screenshot({path:path.join(dir,id+'-rotated.jpg'),quality:83})
    }
    fs.writeFileSync(path.join(dir,id+'.json'),JSON.stringify({...data,errors}))
    return {...result,pageErrors:errors.length}
  }finally{await page.close()}
}
export async function audit({chromium},target,{out,before,selector='sd-story',channel,stress}){
  if(!out||!target)throw Error('Specify a build folder or URL and --out')
  fs.mkdirSync(out,{recursive:false})
  const browser=await chromium.launch({channel})
  const runs={}
  try{
    for(const [label,source] of Object.entries({before,after:target})){
      if(!source)continue
      const server=/^https?:\/\//i.test(source)?null:await serve(source)
      try{
        for(const profile of ['desktop','mobile',...(stress?['stress']:[])]){
          const id=label+'-'+profile
          runs[id]=await probe(browser,server?.url||source,profile,selector,out,id)
          console.log(id,runs[id])
        }
      }finally{server?.close()}
    }
  }finally{await browser.close()}
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({browser:browser.version(),runs},null,2))
  const ids=Object.keys(runs)
  const safe=v=>String(v??'—').replaceAll('&','&amp;').replaceAll('<','&lt;')
  const table=Object.keys(runs[ids[0]]).map(key=>'<tr><th>'+key+'</th>'+ids.map(id=>'<td>'+safe(runs[id][key])+'</td>').join('')+'</tr>').join('')
  fs.writeFileSync(path.join(out,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ScrollDirector Lab</title>
  <style>body{background:#090c17;color:#edf2ff;font:16px/1.5 system-ui;margin:5% auto;padding:0 4%;max-width:1080px}h1{font-size:clamp(36px,6vw,80px);letter-spacing:-.06em;margin:0}th,td{text-align:left;padding:10px;border-bottom:1px solid #ffffff27}div{overflow:auto}table{width:100%;border-collapse:collapse}a,b{color:#92eaff}img{width:100%;height:220px;object-fit:contain}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:18px}</style>
  <h1>ScrollDirector Lab</h1><p>Chromium ${browser.version()} · Desktop 1280 × 760 · Emulated phone 390 × 844. Slow, fast, stop and reverse, then wheel or touch and rotation. ${stress?'Stress adds 4× CPU slowdown, 90 ms latency and 600 KB/s down.':''}</p>
  <div><table><tr><th>Measurement</th>${ids.map(id=>'<th>'+id+'</th>').join('')}</tr>${table}</table></div>
  <p><b>Read the trace.</b> rAF is browser callback cadence, independent of content changes. Long intervals exceed 25 ms. Pixel steps are mean RGB differences on a 24 × 24 media sample. Changes exceed 0.15. Black or transparent samples and large steps need visual review. Lag estimates use the nearest prior target within the same sweep. Tracking error uses percentage points. Transfer includes resource timings through the sweep. Dashes mean unavailable.</p>
  <section>${ids.map(id=>'<a href="'+id+'.json"><img src="'+id+'.jpg" alt="">'+id+' trace</a>').join('')}</section></html>`)
}
