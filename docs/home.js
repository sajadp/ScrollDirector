const video = document.querySelector('video')
const slider = document.querySelector('#playhead')
const output = document.querySelector('output')
const reel = document.querySelector('.reel')
const stage = document.querySelector('.stage')
const descriptions = video.querySelector('track')
const pad = n => String(n).padStart(2, '0')
const clamp = n => Math.min(239, Math.max(0, Math.round(n)))
let target = 0
let pending = false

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

function showFrame(n) {
  target = clamp(n)
  slider.value = String(target)
  slider.style.setProperty('--progress', (target / 239 * 100) + '%')
  output.textContent = pad(Math.floor(target / 24)) + ':' + pad(target % 24)
  describeFrame()
  if (!video.hasAttribute('src') && target > 0) {
    video.preload = 'auto'
    video.src = video.dataset.src
  }
  seek()
}

function update() {
  pending = false
  const travel = reel.offsetHeight - stage.offsetHeight
  const top = reel.getBoundingClientRect().top
  if (top < -reel.offsetHeight && !video.hasAttribute('src')) return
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
    showFrame(slider.valueAsNumber)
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

const copy = document.querySelector('#copy')
if (navigator.clipboard) {
  copy.hidden = false
  copy.addEventListener('click', async () => {
    const prompt = document.querySelector('blockquote')
    try {
      await navigator.clipboard.writeText(prompt.textContent)
      copy.textContent = 'Copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(prompt)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      copy.textContent = 'Select and copy'
    }
  })
}
if (location.protocol === 'file:') {
  for (const link of document.querySelectorAll('a[href$="/"]')) {
    if (link.protocol === 'file:') link.href += 'index.html'
  }
}
