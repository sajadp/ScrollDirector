import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fragment,validate,plan} from '../skills/scrolldirector/scripts/build.mjs'
import {serve} from '../skills/scrolldirector/scripts/server.mjs'
import {summarize} from '../skills/scrolldirector/scripts/lab.mjs'
const chapters=[{title:'</script><img src=x>',text:'safe',at:0}]
test('timeline and link validation',()=>{
  assert.throws(()=>validate({chapters:[...chapters,...chapters]}))
  assert.throws(()=>validate({chapters,url:'javascript:alert(1)'}))
  assert.throws(()=>validate({chapters,distance:0}))
  const markup=fragment(validate({chapters}),{wide:{poster:'wide.jpg'}})
  assert.ok(!markup.includes('<img src=x>'))
})
test('adaptive media plan',()=>{
  assert.ok(plan({duration:5},'auto').frames)
  assert.ok(!plan({duration:48},'auto').frames)
  assert.throws(()=>plan({},'unknown'))
})
test('range requests and private files',async t=>{
  const server=await serve('docs')
  t.after(()=>server.close())
  const res=await fetch(server.url+'phase/wide.mp4',{headers:{Range:'bytes=0-9'}})
  assert.equal(res.status,206)
  assert.equal((await res.arrayBuffer()).byteLength,10)
  assert.equal((await fetch(server.url+'phase/%2e%2e%2f.git/config')).status,403)
  assert.equal((await fetch(server.url+'phase/wide.mp4',{headers:{Range:'bytes=64-32'}})).status,416)
})
test('motion trace counts dark samples and distinguishes cadence',()=>{
  const data=summarize({state:{mode:'frames'},samples:[0,1,2].map(i=>({t:20*i,name:'slow',target:i/2,shown:i/2,blank:i===1,delta:i*5,actual:i/2})),transfer:1024})
  assert.equal(data.rafHz,50)
  assert.equal(data.blankCandidates,1)
  assert.equal(data.p95TrackingErrorPct,0)
  assert.equal(data.reachedEnd,true)
})
