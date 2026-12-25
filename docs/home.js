const video = document.querySelector('.reel video')
const slider = document.querySelector('#playhead')
const output = document.querySelector('output')
const reel = document.querySelector('.reel')
const stage = document.querySelector('.stage')
const descriptions = video.querySelector('track')
const saveData = navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType)
const pad = n => String(n).padStart(2, '0')
const clamp = n => Math.min(239, Math.max(0, Math.round(n)))
let target = 0
let pending = false
let carSheet

function seek() {
  if (video.readyState >= 1 && !video.seeking && Math.abs(video.currentTime - target / 24) > 0.01) {
    video.currentTime = target / 24
  }
}

function describeFrame() {
  const cues = Array.from(descriptions.track.cues || [])
  const shot = cues.find(c => target / 24 >= c.startTime && target / 24 < c.endTime)
  slider.setAttribute('aria-valuetext', 'Frame ' + (target + 1) + ' of 240' + (shot ? '. ' + shot.text : ''))
}

function showFrame(n, fromControl = false) {
  target = clamp(n)
  slider.value = String(target)
  slider.style.setProperty('--progress', (target / 239 * 100) + '%')
  output.textContent = pad(Math.floor(target / 24)) + ':' + pad(target % 24)
  describeFrame()
  if (video.seeking || Math.abs(video.currentTime-target/24)>.04) carSheet?.show(target/239)
  else carSheet?.clear()
  if (!video.hasAttribute('src') && target > 0 && (fromControl || !saveData)) {
    video.preload = 'auto'
    video.src = video.dataset.src
  }
  seek()
}

function update() {
  pending = false
  const travel = reel.offsetHeight - stage.offsetHeight
  const top = reel.getBoundingClientRect().top
  if (top < -reel.offsetHeight || top > 0) return
  if (travel > 0) showFrame(-top / travel * 239)
}

function schedule() {
  if (!pending) {
    pending = true
    requestAnimationFrame(update)
  }
}

if (video.canPlayType('video/mp4')) {
  descriptions.track.mode = 'hidden'
  descriptions.addEventListener('load', describeFrame)
  video.addEventListener('loadedmetadata', seek)
  video.addEventListener('seeked', seek)
  video.addEventListener('error', () => {
    slider.closest('.transport').hidden = true
    document.documentElement.classList.remove('scrub')
    video.removeEventListener('loadedmetadata', seek)
    video.removeAttribute('src')
    video.load()
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
  }, {once: true})
  slider.addEventListener('input', () => {
    showFrame(slider.valueAsNumber, true)
    const travel = reel.offsetHeight - stage.offsetHeight
    if (travel > 0) window.scrollTo(0, reel.offsetTop + travel * target / 239)
  })
  document.documentElement.classList.add('scrub')
  slider.closest('.transport').hidden = false
  window.addEventListener('scroll', schedule, {passive: true})
  window.addEventListener('resize', schedule)
  showFrame(0)
  update()
}

for (const copy of document.querySelectorAll('[data-copy]')) {
  const prompt = document.getElementById(copy.dataset.copy)
  const fa = copy.closest('[lang="fa"]')
  copy.hidden = false
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(prompt.textContent)
      copy.textContent = fa ? 'Ú©Ù¾ÛŒ Ø´Ø¯' : 'Copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(prompt)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      copy.textContent = fa ? 'Ù…ØªÙ† Ø§Ù†ØªØ®Ø§Ø¨ Ø´Ø¯ØŒ Ú©Ù¾ÛŒ Ú©Ù†ÛŒØ¯' : 'Selection ready to copy'
    }
  })
}
if (location.protocol === 'file:') {
  for (const link of document.querySelectorAll('a[href$="/"]')) {
    if (link.protocol === 'file:') link.href += 'index.html'
  }
}

// Use the same small preview sheets as the generated pages during a pending seek.
function contactSheet(canvas) {
  let image, aspect, index = -1, target = 0
  function paint() {
    const n = Math.min(47,Math.floor(target * 48))
    // The WebP header can expose dimensions before the pixels are available.
    // Only cache a tile after the full sheet has arrived.
    if (!image?.complete || !image.naturalWidth || (!canvas.hidden && n === index)) return
    const w = image.naturalWidth / 8, h = image.naturalHeight / 6
    // Even-sized codec tiles can differ from the film by a pixel (144x82
    // vs 144x81). Restore its aspect without enlarging the backing store.
    const width=aspect?Math.min(w,Math.round(h*aspect)):w
    const height=aspect?Math.min(h,Math.round(w/aspect)):h
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    canvas.getContext('2d').drawImage(image, n%8*w, Math.floor(n/8)*h, w,h, 0,0,width,height)
    canvas.hidden = false
    index = n
  }
  let wanted=false
  return {
    load(path,ratio) {
      aspect=ratio
      index = -1
      image = new Image()
      image.onload = () => { if(wanted) paint() }
      image.src = path
    },
    show(x) { target=x; wanted=true; paint() },
    clear() { wanted=false; canvas.hidden=true }
  }
}

const carPreview = document.createElement('canvas')
carPreview.hidden=true
video.after(carPreview)
carSheet = contactSheet(carPreview)
const lazyCar = new IntersectionObserver(entries=>{
  if (!entries.some(entry=>entry.isIntersecting)) return
  video.poster=video.dataset.poster
  carSheet.load('vanta/wide-strip.webp')
  lazyCar.disconnect()
},{rootMargin:'250px'})
lazyCar.observe(reel)
video.addEventListener('seeked',()=>{
  if(Math.abs(video.currentTime-target/24)<.04)carSheet.clear()
})

const opening = document.querySelector('.opening')
const clip = document.querySelector('#sonora')
const stageAudio = document.querySelector('.stage-audio')
const preview = contactSheet(opening.querySelector('canvas'))
const toggle = opening.querySelector('.toggle')
const quality = opening.querySelector('.quality')
const part = opening.querySelector('.part')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const portrait = matchMedia('(max-aspect-ratio: 1/1)')
const beats = [[0,'Headset'],[.15,'Shell'],[.344,'Assembly'],[.62,'Driver'],[.848,'Return']]
let manual=false, desired=0, origin=0, loop=0, pendingFrame=0, paused=false
let wantAuto=false
let useHD, previewTimer
function selectCut(){
  const cut = portrait.matches ? 'small' : 'wide'
  const net = navigator.connection
  const fast = !saveData && (!net || (net.effectiveType === '4g' && net.downlink >= (portrait.matches ? 5 : 8)))
  const hd = useHD ?? fast
  clip.dataset.src = 'sonora/' + cut + (hd ? '.mp4' : '-lite.mp4')
  quality.setAttribute('aria-pressed',String(hd))
  quality.title = hd ? 'Switch to a smaller download' : 'Load the original ' + (portrait.matches ? '720p' : '1080p') + ' film'
}
const travel=()=>Math.max(0,opening.offsetHeight-stageAudio.offsetHeight)
const ratio=()=>Math.min(1,Math.max(0,scrollY/Math.max(1,travel())))
const total=215/24
const read=()=>Math.min(1,clip.currentTime/total)
function paintDial(p){
  const i=beats.findLastIndex(([start])=>start<=p)
  const label=pad(i+1)+' / '+beats[i][1]
  if(part.textContent!==label)part.textContent=label
  stageAudio.style.setProperty('--fraction',(p*100)+'%')
}
function signal(active) {
  toggle.setAttribute('aria-label',active?'Pause preview':'Play preview')
  toggle.querySelector('span').textContent=active?'â…¡':'â–¶'
}
function stopAuto() {
  wantAuto=false
  cancelAnimationFrame(loop)
  clip.pause()
  signal(false)
}
function tick(){
  if(!wantAuto)return
  paintDial(read())
  loop=requestAnimationFrame(tick)
}
// A decoded frame (loadeddata/seeked) may not have reached the compositor.
// Keep one ticket per source or seek. Never poll continuously during playback.
let cancelFrame, generation=0
function invalidateFrame(resetPreview=true){
  generation++
  cancelFrame?.()
  cancelFrame=null
  if(resetPreview){clearTimeout(previewTimer);previewTimer=0}
}
function awaitFrame(){
  invalidateFrame(false)
  const id=generation
  function commit(_,frame){
    if(id!==generation||clip.error)return
    // On pause this may be the only frame, even when seeked is still queued.
    const target=manual?desired*total:clip.currentTime
    const offTarget=(manual||clip.seeking)&&Math.abs((frame?.mediaTime??clip.currentTime)-target)>.007*total
    if(offTarget||(!frame&&(clip.seeking||clip.readyState<2))){
      if(frame)awaitFrame()
      else cancelFrame=null
      return
    }
    cancelFrame=null
    clearTimeout(previewTimer)
    previewTimer=0
    clip.classList.add('ready')
    preview.clear()
  }
  if(typeof clip.requestVideoFrameCallback==='function'){
    const ticket=clip.requestVideoFrameCallback(commit)
    cancelFrame=()=>clip.cancelVideoFrameCallback?.(ticket)
  }else if(!clip.seeking&&clip.readyState>=2){
    // No presentation API: wait through a paint opportunity and recheck.
    let raf=requestAnimationFrame(()=>{raf=requestAnimationFrame(commit)})
    cancelFrame=()=>cancelAnimationFrame(raf)
  }
}
function loadCut(){
  invalidateFrame()
  clip.classList.remove('ready')
  clip.src=clip.dataset.src
  awaitFrame()
}
function startAuto(){
  clearTimeout(previewTimer)
  previewTimer=0
  manual=false
  paused=false
  opening.classList.remove('manual')
  wantAuto=true
  clip.muted=true
  if(!clip.hasAttribute('src')||clip.error)loadCut()
  const src=clip.src
  clip.play().catch(()=>{if(wantAuto&&clip.src===src&&clip.paused)stopAuto()})
  signal(true)
}
function syncClip(){
  if(!manual)return
  if(clip.error){preview.show(desired);return}
  if(Math.abs(read()-desired)>.007||clip.readyState<2||clip.seeking){
    // Let a local seek finish before falling back to the low-resolution sheet.
    // While offline or buffering, still track the most recent scroll position.
    if(!clip.classList.contains('ready') || !opening.querySelector('canvas').hidden){
      preview.show(desired)
    }else if(!previewTimer){
      previewTimer=setTimeout(()=>{
        previewTimer=0
        if(manual)preview.show(desired)
      },95)
    }
    if(!clip.hasAttribute('src')&&!saveData){
      clip.preload='auto'
      loadCut()
    }
    if(clip.readyState>=1&&!clip.seeking&&Math.abs(read()-desired)>.007){
      clip.currentTime=desired*total
      awaitFrame()
    }
  }else if(!cancelFrame&&(!clip.classList.contains('ready')||!opening.querySelector('canvas').hidden||previewTimer)){
    awaitFrame()
  }
}
function followScroll(){
  pendingFrame=0
  if(!travel())return
  if(scrollY>=opening.offsetHeight){
    stopAuto()
    return
  }
  if(scrollY<=0){
    if(manual&&!paused&&!saveData&&!reduce.matches)startAuto()
    else if(manual){
      desired=origin
      paintDial(desired)
      syncClip()
    }
    return
  }
  if(!manual){
    origin=read()
    stopAuto()
    manual=true
    opening.classList.add('manual')
  }
  const position=origin+ratio()
  desired=position>1?position-1:position
  paintDial(desired)
  syncClip()
}
function mount(){
  stopAuto()
  invalidateFrame()
  clip.autoplay=false
  clip.removeAttribute('src')
  clip.load()
  clip.classList.remove('ready')
  preview.clear()
  manual=false
  origin=0
  paintDial(0)
  const cut=portrait.matches?'small':'wide'
  selectCut()
  if(!reduce.matches)preview.load('sonora/'+cut+'-strip.webp',portrait.matches?9/16:16/9)
  if(scrollY>0)followScroll()
  else if(!reduce.matches&&!saveData&&!paused)startAuto()
}
if(clip.canPlayType('video/mp4')){
  document.documentElement.classList.add('live')
  toggle.hidden=false
  quality.hidden=false
  quality.addEventListener('click',()=>{
    const position=manual ? desired : read()
    const resume=wantAuto
    useHD=quality.getAttribute('aria-pressed')!=='true'
    selectCut()
    preview.show(position)
    clip.preload='auto'
    loadCut()
    clip.currentTime=position*total
    if(resume)startAuto()
    else {
      if(!manual)origin=position
      manual=true
      desired=position
      syncClip()
    }
  })
  clip.addEventListener('playing',()=>{
    if(!wantAuto){clip.pause();return}
    cancelAnimationFrame(loop)
    tick()
  })
  for(const name of ['loadedmetadata','loadeddata','seeked','canplay'])clip.addEventListener(name,()=>{
    if(manual)syncClip()
    else if(!cancelFrame&&!clip.classList.contains('ready'))awaitFrame()
  })
  clip.addEventListener('error',()=>{
    invalidateFrame()
    stopAuto()
    clip.classList.remove('ready')
    if(manual)preview.show(desired)
    else preview.clear()
  })
  toggle.addEventListener('click',()=>{
    if(wantAuto){paused=true;stopAuto()}else startAuto()
  })
  window.addEventListener('scroll',()=>{
    if(!pendingFrame)pendingFrame=requestAnimationFrame(followScroll)
  },{passive:true})
  portrait.addEventListener('change',mount)
  reduce.addEventListener('change',mount)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stopAuto()
    else if(!manual&&!paused&&!reduce.matches&&!saveData&&scrollY<opening.offsetHeight)startAuto()
  })
  mount()
}
