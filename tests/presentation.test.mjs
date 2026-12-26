import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync, mkdirSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {chromium} from 'playwright'
import {serve} from '../skills/scrolldirector/scripts/server.mjs'

let browser, web
test.before(async()=>{
  web=await serve('docs')
  const channel=process.env.SD_CHANNEL ||
    (process.platform==='win32'&&!existsSync(chromium.executablePath())?'msedge':undefined)
  browser=await chromium.launch({channel})
})
test.after(async()=>{ await browser?.close(); web?.close() })

async function open(t,dpr=1,saveData=false,errors=[]){
  const page=await browser.newPage({viewport:{width:1280,height:760},deviceScaleFactor:dpr})
  page.setDefaultTimeout(8000)
  page.on('pageerror',err=>errors.push(err.message))
  if(t)t.after(async()=>{await page.close();assert.deepEqual(errors,[])})
  await page.addInitScript(saveData=>{
    Object.defineProperty(navigator,'connection',{value:{saveData,effectiveType:'4g',downlink:4}})
  },saveData)
  return page
}

// Delay delivery of a *real* compositor callback. A pending seek or loadeddata
// must not discard the still/preview, even if a previous ticket arrives late.
async function holdFrames(page){
  await page.addInitScript(()=>{
    const native=HTMLVideoElement.prototype.requestVideoFrameCallback
    window.framesHeld=[]
    window.holdTarget=null
    HTMLVideoElement.prototype.requestVideoFrameCallback=function(fn){
      return native.call(this,(now,meta)=>{
        const run=()=>fn(now,meta)
        // Do not starve a paused decoder of its next callback by holding a
        // frame from before the seek. Only hold real presentation events
        // at the requested time once the quality-switch test sets a target.
        const offTarget=window.holdTarget!==null&&Math.abs(meta.mediaTime-window.holdTarget)>.007*(215/24)
        if(window.passFrames||offTarget)run()
        else framesHeld.push({run,width:this.videoWidth,mediaTime:meta.mediaTime})
      })
    }
  })
}
async function release(page,passFrames=false){
  await page.evaluate(passFrames=>{
    window.passFrames=passFrames
    for(const frame of framesHeld.splice(0))frame.run()
  },passFrames)
}

for(const dpr of [1,2]){
  test('poster waits for presentation, stale HD tickets cannot clear a paused preview at DPR '+dpr,async t=>{
    const page=await open(t,dpr)
    await holdFrames(page)
    await page.goto(web.url)
    const clip=page.locator('#sonora'),poster=page.locator('.shot img'),canvas=page.locator('.shot canvas')
    await page.waitForFunction(()=>document.querySelector('#sonora').currentTime>.18)
    assert.ok(await poster.isVisible(),'keep the poster until a callback is delivered')
    await page.waitForFunction(()=>framesHeld.length)
    await release(page)
    await poster.waitFor({state:'hidden'})
    await page.locator('.opening .toggle').click()
    const at=await clip.evaluate(v=>v.currentTime)
    await page.evaluate(at=>{window.holdTarget=at},at)
    const quality=page.locator('.quality')
    for(const width of [1920,960]){
      await quality.click()
      await page.waitForFunction(w=>{
        const v=document.querySelector('#sonora')
        return framesHeld.some(f=>f.width===w)&&v.videoWidth===w&&!v.seeking&&v.readyState>=2
      },width)
      assert.ok(await canvas.isVisible())
      assert.ok(await clip.evaluate(v=>v.paused&&!v.classList.contains('ready')))
    }
    await page.evaluate(()=>{
      const old=framesHeld.findIndex(f=>f.width===1920)
      if(old<0)throw Error('missing real stale HD frame')
      framesHeld.splice(old,1)[0].run()
    })
    assert.ok(await canvas.isVisible())
    // Deliver the current source's actual presented target frame. The stale HD
    // frame above must not have cleared the preview.
    await release(page,true)
    await canvas.waitFor({state:'hidden'})
    assert.ok(await clip.evaluate((v,at)=>v.paused&&Math.abs(v.currentTime-at)<.05,at))
    assert.equal(await poster.isVisible(),false)
  })
}

// Separately verify ordinary playback with no callback interception at all.
// This catches a real-world paused quality-switch stall independently of the
// synthetic stale-ticket test.
for(const dpr of [1,2]){
  test('ordinary paused quality switches settle on the requested frame at DPR '+dpr,async t=>{
    const page=await open(t,dpr)
    await page.goto(web.url)
    const clip=page.locator('#sonora'),canvas=page.locator('.shot canvas')
    await page.waitForSelector('#sonora.ready')
    await page.waitForFunction(()=>document.querySelector('#sonora').currentTime>.18)
    await page.locator('.opening .toggle').click()
    const at=await clip.evaluate(v=>v.currentTime)
    for(const width of [1920,960]){
      await page.locator('.quality').click()
      await page.waitForFunction(([w,at])=>{
        const v=document.querySelector('#sonora')
        return v.paused&&!v.seeking&&v.readyState>=2&&v.videoWidth===w&&v.classList.contains('ready')&&Math.abs(v.currentTime-at)<.05
      },[width,at])
      await canvas.waitFor({state:'hidden'})
      assert.ok(await clip.evaluate(v=>v.paused))
    }
  })
}

test('fallback without rVFC waits for paint opportunities and works while paused',async t=>{
  const page=await open(t)
  await page.addInitScript(()=>{
    HTMLVideoElement.prototype.requestVideoFrameCallback=undefined
    document.addEventListener('loadeddata',event=>{
      if(event.target.id==='sonora')window.early=event.target.classList.contains('ready')
    },true)
  })
  await page.goto(web.url)
  await page.waitForSelector('#sonora.ready')
  assert.equal(await page.evaluate(()=>window.early),false)
  await page.locator('.opening .toggle').click()
  await page.locator('.quality').click()
  await page.waitForSelector('#sonora.ready')
  assert.ok(await page.locator('#sonora').evaluate(v=>v.paused&&v.videoWidth===1920))
})

async function pixels(page,a,b){
  // Decode PNG pixels, not file bytes (metadata and compression can vary).
  return page.evaluate(async images=>{
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
    const frames=[]
    for(const image of images){
      const bitmap=await createImageBitmap(await (await fetch('data:image/png;base64,'+image)).blob())
      canvas.width=bitmap.width
      canvas.height=bitmap.height
      ctx.drawImage(bitmap,0,0)
      bitmap.close()
      frames.push(new Uint32Array(ctx.getImageData(0,0,canvas.width,canvas.height).data.buffer))
    }
    if(frames[0].length!==frames[1].length)throw Error('capture size changed')
    let diff=0
    for(let i=0;i<frames[0].length;i++)if(frames[0][i]!==frames[1][i])diff++
    return diff
  },[a,b].map(x=>x.toString('base64')))
}

// Observe the compositor independently of the player's ready class. Use a
// paused seek because screenshots of a running movie can land on later frames.
async function presentNext(page){
  await page.evaluate(()=>{
    const v=document.querySelector('#sonora')
    const frames=window.presentations=[]
    function record(now,m){
      frames.push({count:m.presentedFrames,frame:Math.round(m.mediaTime*24),
        ms:Math.round(now-window.started),decodeMs:Math.round(m.processingDuration*10000)/10})
      v.requestVideoFrameCallback(record)
    }
    v.requestVideoFrameCallback(record)
    // The player coalesces moves under 1.5 frames. With playback paused,
    // the next presentation after 136 is a direct seek to 138.
    window.moveToFrame=n=>scrollTo(0,Math.ceil((document.querySelector('.opening').offsetHeight-
      document.querySelector('.stage-audio').offsetHeight)*n/215))
    window.moveToFrame(136)
  })
  // Wait for followScroll to consume the new position before changing source.
  await page.waitForFunction(()=>Math.round(parseFloat(document.querySelector('.stage-audio')
    .style.getPropertyValue('--fraction'))*2.15)===136)
  await page.evaluate(()=>{
    window.started=performance.now()
    document.querySelector('.quality').click()
  })
  await page.waitForFunction(()=>{
    const v=document.querySelector('#sonora')
    return presentations.at(-1)?.frame===136&&v.paused&&!v.seeking&&v.classList.contains('ready')
  })
  await page.evaluate(()=>window.moveToFrame(138))
  await page.waitForFunction(()=>{
    const v=document.querySelector('#sonora')
    return presentations.at(-1)?.frame===138&&v.paused&&!v.seeking&&
      v.classList.contains('ready')&&document.querySelector('.shot canvas').hidden
  })
  const frames=await page.evaluate(()=>presentations)
  assert.deepEqual(frames.map(m=>m.frame),[136,138])
  assert.deepEqual(frames.map(m=>m.count),[1,2],'missed a presentation in a fresh context')
  return frames
}

const delays=[0,85,12,175,35,240,5,120,60,205]
function stats(values){
  const sorted=[...values].sort((a,b)=>a-b),mid=sorted.length/2
  return {median:(sorted[Math.floor(mid)]+sorted[Math.ceil(mid)-1])/2,worst:sorted.at(-1)}
}

for(const dpr of [1,2])for(const height of [850,855]){
  test('maximum separation at '+height+'px, DPR '+dpr,async t=>{
    t.diagnostic(browser.version())
    const rows=[]
    for(const [index,delay] of delays.entries()){
      const row={dpr,height,run:index+1,delay,ok:false}
      rows.push(row)
      const errors=[]
      const page=await open(null,dpr,true,errors)
      try{
        let requested=false
        await page.route('**/sonora/wide.mp4',async route=>{
          if(!requested){
            requested=true
            // Vary decoder input arrival only. Never time a screenshot by delay.
            await new Promise(resolve=>setTimeout(resolve,delay))
          }
          await route.continue()
        })
        await compareLayers(page,row)
        assert.ok(requested)
        assert.deepEqual(errors,[])
        row.ok=true
      }catch(error){
        row.error=error.message
      }finally{
        await page.close()
        t.diagnostic('sample '+JSON.stringify(row))
      }
    }
    const passed=rows.filter(row=>row.ok).length
    for(const mode of ['canvas','video']){
      const values=rows.map(row=>row[mode]?.diff).filter(Number.isInteger)
      t.diagnostic(JSON.stringify({dpr,height,mode,passed,runs:rows.length,values,
        ...(values.length?stats(values):{})}))
    }
    assert.equal(passed,delays.length,JSON.stringify(rows.filter(row=>!row.ok)))
  })
}

async function compareLayers(page,row){
  const {dpr,height,run}=row
  await page.setViewportSize({width:1920,height})
  await page.goto(web.url)
  // tools/films/sonora.py holds maximum explosion at t=.570-.718.
  // Start with Save-Data for a deterministic zero origin, then opt into HD.
  await page.evaluate(()=>scrollTo(0,Math.round((document.querySelector('.opening').offsetHeight-
    document.querySelector('.stage-audio').offsetHeight)*138/215)))
  await page.waitForSelector('.shot canvas',{state:'visible'})
  await page.evaluate(async()=>{
    await document.fonts.ready
    await document.querySelector('.shot img').decode()
    await new Promise(resolve=>requestAnimationFrame(resolve))
  })
  const poster=page.locator('.shot picture')
  const shot=()=>page.screenshot({clip:{x:1150,y:140,width:770,height:590},animations:'disabled'})
  for(const mode of ['canvas','video']){
    if(mode==='video')row.frames=await presentNext(page)
    assert.equal(await poster.isVisible(),false)
    const normal=await shot()
    await poster.evaluate(el=>el.style.visibility='hidden')
    const hidden=await shot()
    const baseline=await pixels(page,normal,hidden)
    await poster.evaluate(el=>el.style.visibility='visible')
    assert.ok(await page.locator('.shot img').isVisible())
    const visible=await shot()
    const delta=await pixels(page,hidden,visible)
    // Negative control: deliberately reintroduce a translucent duplicate.
    await poster.evaluate(el=>el.style.cssText='visibility:visible;position:absolute;inset:0;z-index:5;opacity:.5')
    const duplicate=await shot()
    const control=await pixels(page,hidden,duplicate)
    if(process.env.SD_PIXEL_ARTIFACTS){
      const dir=process.env.SD_PIXEL_ARTIFACTS
      mkdirSync(dir,{recursive:true})
      for(const [name,data] of Object.entries({normal,visible,hidden,duplicate})){
        writeFileSync(join(dir,run+'-'+mode+'-'+dpr+'x-'+height+'-'+name+'.png'),data)
      }
    }
    assert.ok(control>1000,'crop must detect a leaked poster')
    row[mode]={baseline,diff:delta,control}
    if(mode==='video'){
      assert.deepEqual(await page.evaluate(()=>presentations),row.frames)
    }
    await poster.evaluate(el=>el.removeAttribute('style'))
  }
  for(const mode of ['canvas','video']){
    assert.equal(row[mode].baseline,0,mode+' poster visible by default')
    assert.equal(row[mode].diff,0,mode+' leaked the underlying poster')
  }
}

for(const dpr of [1,2]){
  test('frame sequence uses bounded device pixels, survives a missing frame at DPR '+dpr,async t=>{
    const page=await open(t,dpr)
    const movies=[]
    page.on('request',req=>{if(req.url().endsWith('.mp4'))movies.push(req.url())})
    await page.goto(web.url+'phase/')
    const host=page.locator('sd-story')
    for(const n of [0,72,138,36]){
      await page.evaluate(n=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*n/143),n)
      await page.waitForFunction(n=>{
        const el=document.querySelector('sd-story')
        return el.stats.mode==='frames'&&el.stats.shown===n/143&&
          !el.shadowRoot.querySelector('canvas').hidden
      },n)
      const result=await host.evaluate(el=>{
        const canvas=el.shadowRoot.querySelector('canvas')
        return {width:canvas.width,height:canvas.height,
          edge:Math.min(canvas.clientWidth,canvas.clientHeight),cache:el.stats.cache,
          poster:getComputedStyle(el.shadowRoot.querySelector('img')).visibility}
      })
      const expected=Math.min(1080,dpr*result.edge)
      assert.equal(result.width,expected)
      assert.equal(result.height,expected)
      assert.equal(result.poster,'hidden')
      assert.ok(result.cache<=16)
      if(n===72)t.diagnostic('canvas '+expected+' x '+expected+', '+(expected**2*4/1048576).toFixed(2)+' MiB RGBA')
    }
    assert.deepEqual(movies,[])
    await page.route('**/phase/wide/00100.webp',route=>route.abort())
    await page.evaluate(()=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*100/143))
    await page.waitForFunction(()=>{
      const el=document.querySelector('sd-story')
      return el.stats.mode==='video'&&el.stats.failures===1&&el.stats.cache===0&&
        el.shadowRoot.querySelector('video').classList.contains('presented')&&
        el.shadowRoot.querySelector('canvas').hidden
    })
    assert.equal(new Set(movies).size,1)
    await page.setViewportSize({width:390,height:844})
    await page.waitForFunction(()=>{
      const s=document.querySelector('sd-story').stats
      return s.variant==='small'&&s.mode==='frames'&&s.cache>0
    })
  })
}

for(const dpr of [1,2]){
  test('failed paused HD switch keeps a preview, retry restores the correct paused frame at DPR '+dpr,async t=>{
    const page=await open(t,dpr)
    await page.route('**/sonora/wide.mp4',route=>route.abort())
    await page.goto(web.url)
    await page.waitForFunction(()=>document.querySelector('#sonora.ready')?.currentTime>.25)
    await page.locator('.opening .toggle').click()
    const at=await page.locator('#sonora').evaluate(v=>v.currentTime)
    await page.locator('.quality').click()
    await page.waitForFunction(()=>!!document.querySelector('#sonora').error)
    await page.locator('.shot canvas').waitFor({state:'visible'})
    assert.equal(await page.locator('.shot img').isVisible(),false)
    await page.locator('.quality').click()
    await page.waitForFunction(at=>{
      const v=document.querySelector('#sonora.ready')
      return v?.paused&&Math.abs(v.currentTime-at)<.05&&document.querySelector('.shot canvas').hidden
    },at)
  })

  test('video error after frame failure restores the poster and clears stale pixels at DPR '+dpr,async t=>{
    const page=await open(t,dpr)
    await page.route('**/phase/wide/*.webp',route=>route.abort())
    await page.route('**/*.mp4',route=>route.abort())
    await page.goto(web.url+'phase/')
    await page.mouse.wheel(0,600)
    await page.waitForFunction(()=>document.querySelector('sd-story').stats.failures>=2)
    assert.ok(await page.locator('sd-story .visual img').isVisible())
    assert.ok(await page.locator('sd-story canvas').isHidden())
    assert.ok(await page.locator('sd-story video').isHidden())
  })
}

test('standalone video accepts the only matching presented frame before seeked',async t=>{
  const page=await open(t)
  // Recreate Chromium's ordering with a real frame timestamp but force the
  // seeking flag to remain true during callback delivery only.
  await page.addInitScript(()=>{
    const proto=HTMLVideoElement.prototype, native=proto.requestVideoFrameCallback
    proto.requestVideoFrameCallback=function(fn){
      return native.call(this,(now,metadata)=>{
        Object.defineProperty(this,'seeking',{value:true,configurable:true})
        try{fn(now,metadata)}finally{delete this.seeking}
      })
    }
  })
  await page.goto(web.url+'sonora/')
  assert.ok(await page.locator('sd-story .visual img').isVisible())
  await page.evaluate(()=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*138/215))
  await page.waitForFunction(()=>{
    const root=document.querySelector('sd-story').shadowRoot
    const v=root.querySelector('video')
    return v.paused&&Math.round(v.currentTime*24)===138&&
      getComputedStyle(root.querySelector('img')).visibility==='hidden'&&root.querySelector('canvas').hidden
  })
  assert.ok(await page.locator('sd-story .visual img').isHidden())
})
