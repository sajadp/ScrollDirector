import {chromium} from 'playwright'
import {serve} from '../skills/scrolldirector/scripts/server.mjs'
import fs from 'node:fs'
const server=await serve('docs')
const b=await chromium.launch({channel:process.env.SD_CHANNEL})
const out=[]
try{
for(const path of (['/sonora/','/talus/','/fa/','/vanta/','/phase/','/bloom/','/orbit/'])){
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const net=await p.context().newCDPSession(p)
 await net.send('Network.enable')
 await net.send('Network.setCacheDisabled',{cacheDisabled:true})
 await net.send('Network.emulateNetworkConditions',{offline:false,latency:180,downloadThroughput:125000,uploadThroughput:62500,connectionType:'cellular3g'})
 let bytes=0,files=[]
 net.on('Network.dataReceived',e=>bytes+=e.encodedDataLength)
 p.on('request',req=>files.push(req.url().split('/').pop().split('?')[0]))
 p.on('pageerror',e=>console.log(e.message))
 await p.goto(server.url+path.slice(1),{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>!!document.querySelector('sd-story')?.stats)
 await p.waitForTimeout(1400)
 const cold=Math.round(bytes/1024)
 const samples=await p.evaluate(async()=>{
  const el=document.querySelector('sd-story')
  const result=[]
  for(const x of [.28,.57,.81,.39,.1]){
    scrollTo(0,x*((el||document.documentElement).offsetHeight-innerHeight))
    await new Promise(r=>setTimeout(r,190))
    const s=el?.stats
    result.push([x,s?.shown==null?'—':Number(s.shown.toFixed(2)),s?.mode,Math.round(scrollY)])
  }
  return result
 })
 await p.waitForTimeout(120)
 const r={path,coldKiB:cold,bytesKiB:Math.round(bytes/1024),files:files.slice(0,14),samples,paints:await p.evaluate(()=>performance.getEntriesByType('paint').map(e=>[e.name,Math.round(e.startTime)]))}
 out.push(r);console.log(JSON.stringify(r));await p.close()
}
fs.mkdirSync('.work',{recursive:true})
fs.writeFileSync('.work/network.json',JSON.stringify(out,null,2))
}finally{await b.close();server?.close()}
