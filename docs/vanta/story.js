(() => {
  if (customElements.get('sd-story')) return
  const clamp = n => Math.max(0, Math.min(1, n))
  const pad = n => String(n).padStart(2, '0')
  const runtimeURL=document.currentScript?.src
  const template = document.createElement('template')
  template.innerHTML = `
<style>
:host{display:block;position:relative;background:var(--bg);color:var(--ink);font:16px/1.35 Arial,Helvetica,sans-serif;isolation:isolate;text-align:start;container-type:inline-size}
*{box-sizing:border-box}
section{position:sticky;top:var(--sd-top,0px);height:calc(100svh - var(--sd-top,0px));min-height:300px;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;padding:clamp(18px,4.6svh,64px) 5.4cqw;background:var(--bg)}
h2,p{margin:0}a,button{font:inherit;background:none;border:0;text-decoration:none;color:inherit;padding:0;cursor:pointer}button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid var(--accent);outline-offset:5px}
header,footer,.logo,nav,.open,.move,.meter,.group{display:flex;align-items:center}
header,footer{justify-content:space-between;gap:12px}
header,footer,article{position:relative}
.logo{gap:10px;font-weight:bold;font-size:clamp(17px,1.6cqw,26px);letter-spacing:-.055em}
svg{display:block}.logo svg{width:1.55em;color:var(--accent)}
nav{gap:clamp(16px,3cqw,54px);font-size:15px}
nav a{opacity:.64;padding:7px 0;border-bottom:2px solid transparent}
nav a:hover,nav [aria-current]{opacity:1;border-color:var(--accent)}
.open,.cta{border:1px solid color-mix(in srgb,currentColor 34%,transparent);border-radius:40px;padding:12px 19px;font-size:14px;gap:10px}
.open:hover,.move:hover,.cta:hover{background:#ffffff1a}
.visual{position:absolute;inset:0;inset-inline-start:37%;pointer-events:none}
.sculpture .visual{mask-image:radial-gradient(ellipse closest-side,#000 88%,transparent 103%)}
.visual>*{width:100%;height:100%;object-fit:contain;position:absolute;inset:0}
.visual:has(video.presented,canvas:not([hidden])) img,.visual:has(canvas:not([hidden])) video{visibility:hidden}
.cover .visual{inset:0;mask-image:none}
.cover .visual>*{object-fit:cover}
.cover .visual:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#000b,transparent),linear-gradient(#0008,transparent 25%,transparent 75%,#0009)}
:host([dir=rtl]) .cover .visual:after{transform:scaleX(-1)}
article{margin-inline-start:2cqw;max-width:40%;pointer-events:none;overflow-wrap:anywhere}
.kicker,.counter{font:12px/1.3 Consolas,monospace;text-transform:uppercase;letter-spacing:.13em}
.kicker{display:flex;align-items:center;gap:13px;color:var(--accent);margin-bottom:3.3svh}
.kicker:before{content:'';width:32px;height:1px;background:currentColor}
h2{font-size:min(9.1cqw,14svh);font-weight:500;line-height:.91;letter-spacing:-.077em;white-space:pre-line;text-wrap:balance}
p{font-size:clamp(15px,1.3cqw,23px);line-height:1.52;max-width:34ch;opacity:.76;margin-top:3.5svh;text-wrap:pretty}
:host([dir=rtl]) h2{line-height:1.28;letter-spacing:normal;font-size:min(7cqw,11svh)}
:host([dir=rtl]) .kicker{letter-spacing:normal}
:host([lang|=fa]),:host([lang|=fa]) .kicker{font-family:Vazirmatn,Tahoma,sans-serif}
:host([lang|=fa]) .logo{letter-spacing:normal}
:host([lang|=fa]) p{line-height:1.9;opacity:.94}
:host([lang|=fa]) h2{font-weight:750}
.cta{display:inline-block;margin-top:18px;pointer-events:auto}
footer{gap:4cqw}
.move{border:1px solid #ffffff50;width:42px;height:42px;border-radius:100%;display:grid;place-items:center}
.group{gap:14px;font-size:14px}
.meter{flex:1;gap:14px}
.marker{display:flex;align-items:center;height:44px;position:relative;opacity:.75}
.marker:before,.marker:after{content:'';position:absolute;width:100%;height:2px;background:#ffffff45}
.marker:after{background:var(--accent);width:var(--fill)}
.marker[aria-current],.marker:hover{opacity:1}
.counter{min-width:6em;text-align:end}
[hidden]{display:none!important}
dialog{background:#15171f;color:#fafafa;border:1px solid #ffffff30;border-radius:22px;padding:24px;width:min(385px,94vw);max-height:90svh;margin:auto 3vw auto auto;box-shadow:0 10px 60px #0007;font-size:15px}
dialog::backdrop{background:#0002}
dialog button{border:1px solid #fff4;padding:8px 12px;border-radius:20px}
dialog h3{margin:0;font-size:22px}
dialog label{display:block;margin:16px 0 6px}
dialog input,dialog textarea,dialog select{width:100%;accent-color:var(--accent);font:inherit;background:#242630;color:white;border:1px solid #ffffff35;border-radius:8px;padding:9px}
dialog select{margin-top:20px}
dialog .actions{display:flex;gap:8px;margin-top:12px}
dialog .actions button{flex:1;font-size:13px}
dialog button:disabled{opacity:.4;cursor:default}
dialog iframe{box-sizing:content-box;position:fixed;left:calc((97vw - 385px) / 2);top:50%;width:390px;height:844px;transform:translate(-50%,-50%) scale(var(--zoom,.75));border:6px solid #444;border-radius:32px;background:var(--bg)}
@media(max-width:850px){.phone,dialog iframe{display:none}}
dialog .save{background:#fff;color:#16161a;padding:12px 20px;margin-top:20px;width:100%}
:host(.still){height:auto!important}
.stillview{position:relative;height:auto;min-height:100svh;gap:36px}
.stillview .visual{position:relative;inset:auto;height:42svh}
.stillview article{max-width:100%;margin-bottom:22px}
.stillview h2{font-size:clamp(28px,6cqw,80px)}
.stillview p{max-width:60ch}
@container(max-width:740px){
  section{padding:24px 6cqw}
}
@media (orientation:portrait){
  .visual{inset:8% 0 auto;height:50%}
  article{max-width:100%;margin:42svh 0 0}
  h2{font-size:min(13cqw,7.3svh);line-height:1;white-space:normal}
  p{margin-top:1.5svh;font-size:clamp(14px,1.95svh,20px)}
  .kicker{margin-bottom:1.5svh}
  .cover .visual{inset:0;height:100%}
  .cover .visual:after{background:linear-gradient(#0008,transparent 28%,#000b 62%,#000a)}
  :host([dir=rtl]) h2{font-size:10cqw}
}
@container(max-width:760px){
  nav{position:absolute;top:calc(100% + 10px);inset-inline:0;justify-content:center;gap:28px;font-size:14px}
  .open{font-size:13px;padding:9px 13px}
  .counter{min-width:0;font-size:11px}
  .meter{gap:6px}
  .group{gap:8px;font-size:12px}
  .move{width:40px;height:40px}
  .visual:not(.cover .visual){top:12%;height:43%}
}
@media(max-height:660px) and (orientation:portrait){
  section{padding-block:12px}
  article{margin-top:38svh}
  .visual:not(.cover .visual){top:14%;height:39%}
  h2{font-size:min(12cqw,6svh)}
  p{margin-top:6px;font-size:13px}
  .kicker{margin-bottom:6px}
}
@media(max-height:520px) and (orientation:landscape){
 section{padding:12px 4cqw}
 nav{position:static;font-size:12px;gap:18px}
 h2{font-size:11svh}
 p{font-size:13px;margin-top:10px}
 .kicker{font-size:10px;margin-bottom:8px}
 .visual:not(.cover .visual){top:9%;height:82%}
 .group{font-size:11px}
 .open,.cta{padding:7px 10px;margin:0}
}
/* Full bleed film layouts. The base reading view stays available for reduced motion. */
.film:not(.stillview){
  --gutter:4.7cqw;
  padding:clamp(20px,4.6svh,64px) var(--gutter) clamp(20px,4.1svh,60px);
}
.film.cover .visual:after{
  background:linear-gradient(180deg,#040911a1,transparent 24%,transparent 62%,#02040bbf),
             linear-gradient(90deg,rgba(0,0,0,.53),transparent 56%);
}
.film .logo{font-size:clamp(17px,1.58cqw,26px);gap:10px}
.film .logo svg{width:1.55em}
.film header{position:relative;z-index:3}
.film nav{gap:2.4cqw;font-size:clamp(13px,1cqw,17px)}
.film nav a{position:relative;opacity:.72;border:none;padding:10px 0}
.film nav a[aria-current],.film nav a:hover{opacity:1}
.film nav a[aria-current]:after{content:'';position:absolute;bottom:1px;left:0;right:0;height:2px;background:var(--accent)}
.film .open{padding:10px 16px;font-size:14px}
.film:not(.stillview) .copy{position:absolute;inset:0;pointer-events:none}
.film:not(.stillview) article{
  position:absolute;bottom:18svh;inset-inline-start:var(--gutter);margin:0;
  max-width:min(42cqw,780px);transform:translateY(calc(-1.5svh * var(--beat)));
  opacity:var(--visibility,1)
}
.film .kicker{font:600 clamp(10px,.78cqw,14px)/1.3 Arial,sans-serif;letter-spacing:.18em;margin-bottom:2.3svh}
.film .kicker:before{width:24px;height:2px}
.film h2{font-size:min(5.6cqw,10.4svh);line-height:.96;letter-spacing:-.055em;font-weight:600}
.film p{font-size:clamp(15px,1.23cqw,23px);line-height:1.44;opacity:.93;max-width:31ch;margin-top:2.25svh}
.film .play{display:inline-flex;justify-content:center;align-items:center;gap:11px;font-size:14px;min-height:44px}
.play:before{content:'';border-block:6px solid transparent;border-inline-start:10px solid currentColor}
.play[aria-pressed=true]:before{width:4px;height:13px;border:0;border-inline:3px solid currentColor}
.film .group{gap:10px}
.film .move{width:38px;height:38px;border-color:currentColor}
.film footer{gap:2.7cqw;z-index:1}
.film .meter{gap:.65cqw}
.film .marker{opacity:1;align-items:flex-end;font-size:clamp(11px,.87cqw,16px);min-width:0}
.film .marker span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;opacity:.73;max-width:100%}
.film .marker[aria-current] span{opacity:1}
.film .marker:before,.film .marker:after{top:12px}
.film .marker:before{background:currentColor;opacity:.28}
.film .marker:after{background:var(--accent)}
.film .counter{font-size:12px;min-width:auto;letter-spacing:.045em}
.track:not(.stillview) article.lead{top:18svh;bottom:auto;max-width:60cqw}
.track h2{text-transform:uppercase;font:bold italic min(5.4cqw,10svh)/.94 Arial,sans-serif;letter-spacing:-.078em}
.track .lead h2{font-size:min(9.7cqw,16.3svh);transform:scaleX(1.09);transform-origin:left}
.track .lead p{max-width:29ch}
.track .kicker{color:#fff}
.track .kicker:before{width:34px;background:repeating-linear-gradient(90deg,var(--accent) 0 8px,transparent 8px 12px);height:12px;transform:skewX(-23deg)}
.track:not(.stillview) article.high{top:20svh;bottom:auto}
.track:not(.stillview)[data-place=high] .visual:after{background:linear-gradient(#05070bbb,transparent 60%,#030511d9),linear-gradient(90deg,#05070887,transparent 40%)}
.track:not(.stillview)[data-place=low] .visual:after{background:linear-gradient(#03050ba6,transparent 26%,transparent 43%,#060609e6),linear-gradient(45deg,#06060987,transparent 50%)}
.edition.cover .visual:after{background:linear-gradient(90deg,#ede7dc88,transparent 43%)}
.edition:not(.stillview) header:before{content:'';position:absolute;inset:-6svh -5cqw -5svh;z-index:-1;background:linear-gradient(#ede8def5,#ede8deb0 58%,transparent);pointer-events:none}
.edition nav a{opacity:.9}
.edition .logo,.edition .open,.edition nav{text-shadow:0 0 7px #f4ede3}
.track:not(.stillview) nav,.passage:not(.stillview) header{text-shadow:0 1px 5px #000b}
.passage:not(.stillview) .lead .kicker,.passage:not(.stillview) .lead p{text-shadow:0 1px 10px #000,0 1px 4px #000b}
.edition:not(.stillview) article{max-width:36cqw}
.edition:not(.stillview) article.lead{bottom:50%;transform:translateY(calc(50% - 3svh * var(--beat)))}
.edition h2{font-family:Georgia,'Times New Roman',serif;font-weight:400;line-height:.94;letter-spacing:-.072em}
.edition .lead h2{font-size:min(10.3cqw,19svh)}
.edition .kicker{color:inherit;letter-spacing:.2em}
.edition .kicker:before{height:15px;width:15px;border-radius:100%;background:var(--accent)}
.edition .open:hover,.edition .move:hover{background:#0001}
.edition .marker:before,.edition .marker:after{height:3px}
.edition:not(.stillview)[data-place=low] .visual:after{background:linear-gradient(0deg,#ede6d9d9,transparent 27%),linear-gradient(54deg,#efe8dbfa,transparent 40%)}
.edition:not(.stillview) article.low{bottom:15svh}
.edition article.low h2{font-size:min(4.5cqw,8svh)}
.edition article.low p{margin-top:1.4svh;max-width:29ch}
.passage.cover .visual:after{background:linear-gradient(#070d2199,transparent 27%,transparent 40%,#04112ac4),radial-gradient(ellipse at center,transparent 18%,#05092857)}
.passage:not(.stillview) article.lead{inset-inline:0;bottom:50%;max-width:none;text-align:center;transform:translateY(50%) scale(calc(1 + .26 * var(--beat)))}
.passage .lead .kicker{justify-content:center;color:#fff;letter-spacing:.35em}
.passage .lead .kicker:before{display:none}
.passage .lead h2{font-size:min(11.25cqw,21svh);font-weight:500;letter-spacing:.27em;text-indent:.27em;text-transform:uppercase}
.passage .lead p{margin-inline:auto;max-width:45ch}
.passage:not(.stillview) article{filter:drop-shadow(0 3px 21px #010817d4)}
.passage:not(.stillview)[data-place=low] .visual:after{background:linear-gradient(#000c2399,transparent 35%,#000b22e8),linear-gradient(45deg,#03081688,transparent 57%)}
.passage .kicker{color:#fff}
.passage .kicker:before{background:var(--accent)}
.film.stillview .visual{height:50svh}
.film.stillview h2{font-size:clamp(28px,6cqw,84px)}
.film.stillview header{margin-bottom:40px}
@media (orientation:portrait){
  .film:not(.stillview) article,.film:not(.stillview) article.lead,.film:not(.stillview) article.high,.film:not(.stillview) article.low{
    top:auto;bottom:16svh;inset-inline:6cqw;max-width:none;transform:translateY(calc(-1svh * var(--beat)));text-align:start
  }
  .film:not(.stillview) .kicker{margin-bottom:1.4svh;font-size:10px}
  .film:not(.stillview) h2,.film:not(.stillview) article.low h2{font-size:min(10.8cqw,7.2svh)}
  .film:not(.stillview) article.lead h2{font-size:min(14cqw,8svh)}
  .track .lead h2{transform:none}
  .film:not(.stillview) article p{margin:1.5svh 0 0;max-width:38ch;font-size:clamp(14px,1.92svh,19px)}
  .passage:not(.stillview) article.lead{bottom:47%;text-align:center;transform:translateY(50%)}
  .passage:not(.stillview) article.lead h2{letter-spacing:.18em;text-indent:.18em}
  .passage:not(.stillview) article.lead p{margin-inline:auto}
  .track.cover:not(.stillview) .visual:after,.passage.cover:not(.stillview) .visual:after{background:linear-gradient(#060819a6,transparent 31%,transparent 48%,#010714a8 72%,#020816e8)}
  .edition.cover:not(.stillview) .visual:after{background:linear-gradient(#f4eee674,transparent 20%,transparent 51%,#e6dccdee 79%)}
}
@container(max-width:850px){
  .edition:not(.stillview) header:before{bottom:-85px;background:linear-gradient(#eee9e0f7,#eee9e0d9 76%,transparent)}
  .film .counter,.film .marker span,.film .group span{display:none}
  .film .play{font-size:13px;gap:6px}
  .film .marker:before,.film .marker:after{top:21px}
  .film .meter{gap:5px}
  .film footer{gap:4cqw}
  .film nav{gap:6cqw}
  .film .open{padding:9px 13px;font-size:13px}
}
@media(max-height:540px) and (orientation:landscape){
 .film:not(.stillview){padding-block:10px}
 .film:not(.stillview) article,.film:not(.stillview) article.low{bottom:20svh}
 .film:not(.stillview) article p{font-size:12px;max-width:34ch;margin-top:8px}
 .film:not(.stillview) .kicker{font-size:9px;margin-bottom:8px}
 .film nav{gap:18px}
 .film .counter,.film .marker span,.film .group span{display:none}
 .film .marker:before,.film .marker:after{top:21px}
}

</style>
<section>
<div class="visual"><img alt=""><video muted playsinline preload="auto" aria-hidden="true"></video><canvas aria-hidden="true"></canvas></div>
<header>
<div class="logo"><svg viewBox="0 0 34 32" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
<path d="M1 22 13 3M5 26 19 3M10 29 25 3M16 29 30 6M22 29 33 11"/></svg><span></span></div>
<nav aria-label="Studies"></nav>
<button class="open"><svg viewBox="0 0 20 20" width="17" stroke="currentColor" fill="none" stroke-width="1.5" aria-hidden="true"><path d="M1 6h9m4 0h5M1 14h5m4 0h9"/><circle cx="12" cy="6" r="2"/><circle cx="8" cy="14" r="2"/></svg><span></span></button>
</header>
<div class="copy"></div>
<footer><div class="group"><button class="move" aria-label="Next chapter"><svg aria-hidden="true" width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3v17m-7-7 7 7 7-7"/></svg></button><span></span></div>
<button hidden class="play" aria-pressed="false">Play film</button>
<div class="meter"></div><div class="counter" dir="ltr"></div></footer>
</section>
<dialog aria-label="Timeline editor"><header><h3>Timeline</h3><button class="close">Done</button></header>
<select aria-label="Select chapter"></select>
<div class="actions"><button class="add">Add</button><button class="remove">Remove</button><button class="phone">Phone view</button></div>
<label>Chapter starts at <output></output><input type="range" step="0.001"></label>
<label>Headline<textarea rows="2"></textarea></label>
<label>Description<textarea rows="3"></textarea></label>
<label>Scroll length in screens<input type="number" min="1" max="40" step="0.5"></label>
<button class="save">Export story.json</button></dialog>`
  class Story extends HTMLElement {
    connectedCallback(){
      if(this.run)return
      const data=this.querySelector('script[type="application/json"]')
      if(!data){this.wait=new MutationObserver(()=>{if(this.querySelector('script')?.textContent){this.wait.disconnect();this.connectedCallback()}});this.wait.observe(this,{childList:true,subtree:true});return}
      const {media,config:c,editor}=JSON.parse(data.textContent)
      const root=this.shadowRoot||this.attachShadow({mode:'open'})
      root.replaceChildren(template.content.cloneNode(true))
      const q=sel=>root.querySelector(sel), all=sel=>[...root.querySelectorAll(sel)]
      const stage=q('section'), video=q('video'),canvas=q('canvas'),poster=q('img'),base=this.dataset.base||'./'
      const chapters=c.chapters, reduced=matchMedia('(prefers-reduced-motion: reduce)')
      const abort=new AbortController()
      this.run=abort
      const on=(el,type,fn)=>el.addEventListener(type,fn,{passive:true,signal:abort.signal})
      for(const [key,value] of Object.entries({bg:'#090b12',ink:'#ffffff',accent:'#90e6ff'}))this.style.setProperty('--'+key,c[key]||value)
      stage.classList.toggle('cover',c.layout==='cover')
      if(c.style)stage.classList.add('film',c.style)
      stage.classList.toggle('sculpture',Boolean(c.gallery))
      poster.alt=c.alt||''
      q('.logo span').textContent=c.brand||'ScrollDirector'
      q('.open span').textContent=c.editLabel||'Edit timeline'
      q('nav').hidden=!c.gallery
      for(const item of c.gallery||[]){
        const a=document.createElement('a')
        a.href=base+'../'+item.slug+'/index.html'
        a.textContent=item.name
        if(item.slug===c.active)a.setAttribute('aria-current','page')
        q('nav').append(a)
      }
      const state=this.stats={target:0,shown:null,mode:'poster',cache:0,failures:0}
      let asset,epoch=0,raf=0,idx=-1,still=false,desired=-1,shown=-1,direction=1,cap=8,sheet=null,slow=false,settleTimer=0
      const cache=new Map(), pending=new Set()
      let strip=null, waiting=false, conserve=false, source='', lastTile=-1
      function previewTarget(){
        if(!strip||playing||Math.abs(state.target-(state.shown??0))<.015)return
        const n=Math.min(47,Math.floor(state.target*48))
        if(!canvas.hidden&&n===lastTile)return
        const w=strip.width/8,h=strip.height/6
        const ratio=asset.width/asset.height
        const width=Math.min(w,Math.round(h*ratio)),height=Math.min(h,Math.round(w/ratio))
        if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
        canvas.getContext('2d').drawImage(strip,n%8*w,Math.floor(n/8)*h,w,h,0,0,width,height)
        canvas.hidden=false
        shown=-1
        lastTile=n
        state.previewSamples++
        state.shown=(n+.5)/48
      }
      // Decode readiness alone cannot retire the poster or the last good tile.
      let ticket=0,cancelPresentation
      function cancelFrame(){
        ticket++
        cancelPresentation?.()
        cancelPresentation=null
      }
      function armFrame(){
        cancelFrame()
        const id=ticket
        function present(_,frame){
          if(id!==ticket||video.error||state.mode!=='video')return
          cancelPresentation=null
          const end=Math.max(0,video.duration-1/asset.fps)
          // A paused seek can present its only frame before seeked. The
          // compositor timestamp outranks seeking/readyState in that case.
          const target=playing?video.currentTime:end*state.target
          const offTarget=(!playing||video.seeking)&&
            Math.abs((frame?.mediaTime??video.currentTime)-target)>1/asset.fps
          if(offTarget||(!frame&&(video.seeking||video.readyState<2))){
            if(frame)armFrame()
            return
          }
          video.classList.add('presented')
          video.style.opacity=1
          canvas.hidden=true
          state.shown=end?video.currentTime/end:0
        }
        if(typeof video.requestVideoFrameCallback==='function'){
          const handle=video.requestVideoFrameCallback(present)
          cancelPresentation=()=>video.cancelVideoFrameCallback?.(handle)
        }else if(!video.seeking&&video.readyState>=2){
          let handle=requestAnimationFrame(()=>{handle=requestAnimationFrame(present)})
          cancelPresentation=()=>cancelAnimationFrame(handle)
        }
      }
      function prime(){
        if(!video.hasAttribute('src')){
          video.src=base+source
          video.muted=true
          armFrame()
        }
      }
      function showVideo(){
        state.mode='video'
        video.hidden=false
        video.style.opacity=0
        if(!asset.strip)prime()
        seek()
      }
      let playing=false, playbackFrame=0
      const play=q('.play')
      function stopPlayback(){
        if(!playing)return
        playing=false
        cancelAnimationFrame(playbackFrame)
        video.pause()
        play.setAttribute('aria-pressed','false')
        play.textContent='Play film'
      }
      function seek(){
        if(playing||state.mode!=='video')return
        previewTarget()
        if(!video.hasAttribute('src')&&state.target>0&&!conserve&&!waiting)prime()
        if(video.seeking||video.readyState<2)return
        const end=Math.max(0,video.duration-1/asset.fps), time=end*state.target
        if(Math.abs(time-video.currentTime)>.5/asset.fps){
          video.currentTime=time
          armFrame()
        }else if(!cancelPresentation&&(!video.classList.contains('presented')||!canvas.hidden)){
          armFrame()
        }
      }
      on(video,'loadeddata',seek)
      on(video,'seeked',seek)
      on(video,'playing',()=>{if(playing&&!cancelPresentation)armFrame()})
      on(video,'error',()=>{
        if(state.mode!=='video')return
        cancelFrame()
        stopPlayback()
        play.hidden=video.hidden=canvas.hidden=true
        video.classList.remove('presented')
        state.failures++
        state.mode='poster'
        state.shown=null
      })
      // Preserve source aspect and cap backing pixels at native resolution.
      // Contact sheets stay at their small native tile size.
      function drawFrame(hit){
        const fit=c.layout==='cover'?Math.max:Math.min
        const scale=Math.min(1,devicePixelRatio*fit(canvas.clientWidth/hit.width,canvas.clientHeight/hit.height))
        const w=Math.max(1,Math.round(hit.width*scale)),h=Math.max(1,Math.round(hit.height*scale))
        if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
        canvas.getContext('2d').drawImage(hit,0,0,w,h)
      }
      function pump(){
        if(state.mode!=='frames'||desired<0||waiting)return
        const hit=cache.get(desired)
        if(hit&&shown!==desired){
          canvas.hidden=false
          drawFrame(hit)
          shown=desired
          lastTile=-1
          state.shown=desired/Math.max(1,asset.count-1)
        }
        if(!hit)previewTarget()
        // During a network stall, use a small contact sheet. Never clear a good
        // image while waiting for the full resolution replacement.
        if(!hit && sheet && Math.abs(state.target-(state.shown??0))>.04){
          const index=Math.min(35,Math.floor(state.target*36))
          const w=sheet.width/6,h=sheet.height/6
          if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
          canvas.getContext('2d').drawImage(sheet,index%6*w,Math.floor(index/6)*h,w,h,0,0,w,h)
          state.shown=(index+.5)/36
          state.previewSamples++
          shown=-1
          canvas.hidden=false
        }
        if(slow&&(sheet||strip)&&settleTimer)return
        const list=slow?[desired]:[desired,desired+direction,desired-direction,desired+2*direction,desired+3*direction,desired-2*direction]
        for(const f of list){
          if(pending.size>=3)break
          if(f<0||f>=asset.count||pending.has(f)||cache.has(f))continue
          const id=epoch, image=new Image(), started=performance.now()
          pending.add(f)
          image.onload=()=>{
            if(id!==epoch||state.mode!=='frames')return
            if(performance.now()-started>180)slow=true
            pending.delete(f)
            cache.set(f,image)
            while(cache.size>cap){
              let far=f
              for(const i of cache.keys())if(Math.abs(i-desired)>Math.abs(far-desired))far=i
              cache.delete(far)
            }
            state.cache=cache.size
            pump()
          }
          image.onerror=()=>{if(id===epoch&&state.mode==='frames'){state.failures++;cache.clear();state.cache=0;showVideo()}}
          image.src=base+asset.key+'/'+String(f).padStart(5,'0')+'.webp'
        }
      }
      const drawCopy=i=>{
        const s=chapters[i],article=document.createElement('article')
        if(c.style)article.classList.add(s.place||(i?'low':'lead'))
        for(const [tag,text] of [['div',s.label??c.label],['h2',s.title],['p',s.text]]){
          if(!text)continue
          const el=document.createElement(tag)
          if(tag==='div')el.className='kicker'
          el.textContent=text
          article.append(el)
        }
        if(i===chapters.length-1&&c.url){
          const a=document.createElement('a');a.href=c.url;a.className='cta';a.textContent=c.cta||'Continue';article.append(a)
        }
        return article
      }
      const distance=()=>Math.max(1,this.offsetHeight-stage.offsetHeight)
      const top=()=>parseFloat(getComputedStyle(stage).top)||0
      const jump=(p,smooth=true)=>window.scrollBy({top:this.getBoundingClientRect().top-top()+p*distance(),behavior:smooth?'smooth':'instant'})
      // The play control advances the same page. Any user gesture returns control.
      function follow(){
        if(!playing)return
        const p=clamp(video.currentTime/Math.max(.001,video.duration-1/asset.fps))
        state.shown=p
        jump(p,false)
        if(p===1||video.ended){stopPlayback();schedule();return}
        playbackFrame=requestAnimationFrame(follow)
      }
      on(play,'click',async()=>{
        if(playing){stopPlayback();return}
        if(state.mode!=='video')return
        prime()
        const start=state.target>.998?0:state.target
        video.currentTime=start*Math.max(0,asset.duration-1/asset.fps)
        playing=true
        play.setAttribute('aria-pressed','true')
        play.textContent='Pause'
        try{await video.play();if(playing)follow()}catch{stopPlayback()}
      })
      for(const type of ['wheel','touchstart','keydown'])on(window,type,stopPlayback)
      on(stage,'pointerdown',e=>{if(!play.contains(e.target))stopPlayback()})
      on(document,'visibilitychange',()=>{if(document.hidden)stopPlayback()})
      function update(){
        raf=0
        if(still)return
        const p=clamp((top()-this.getBoundingClientRect().top)/distance())
        state.target=p
        if(state.mode==='frames'){
          const f=Math.round(p*(asset.count-1))
          if(f!==desired){
            direction=f>desired?1:-1;desired=f
            if(slow&&(sheet||strip)){
              clearTimeout(settleTimer)
              settleTimer=setTimeout(()=>{settleTimer=0;pump()},110)
            }
            pump()
          }
        }else seek()
        const i=chapters.findLastIndex(s=>s.at<=p+.0005)
        if(c.style){
          const end=chapters[i+1]?.at??1
          const t=clamp((p-chapters[i].at)/(end-chapters[i].at))
          stage.dataset.place=chapters[i].place||(i?'low':'lead')
          stage.style.setProperty('--beat',t)
          const fadeIn=i?clamp(.86+2*t):1
          const fadeOut=i===chapters.length-1?1:clamp(.84+(1-t)*5)
          stage.style.setProperty('--visibility',dialog.open?1:Math.min(fadeIn,fadeOut))
        }
        if(idx!==i){
          idx=i
          q('.copy').replaceChildren(drawCopy(i))
          if(!dialog.open&&p>0&&p<1)q('article').animate([{opacity:.36,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:210,easing:'ease-out'})
          q('.counter').textContent=pad(i+1)+' / '+pad(chapters.length)
          all('.marker').forEach((el,j)=>j===i?el.setAttribute('aria-current','step'):el.removeAttribute('aria-current'))
        }
        const back=p>=.999
        q('.move').style.transform=back?'rotate(180deg)':''
        q('.move').setAttribute('aria-label',back?'Back to start':'Next chapter')
        q('.group span').textContent=back?(c.backLabel||'Back to start'):(c.nextLabel||'Scroll to explore')
        all('.marker').forEach((el,j)=>{
          const a=chapters[j].at,b=chapters[j+1]?.at??1
          el.style.flex=b-a
          el.style.setProperty('--fill',100*clamp((p-a)/(b-a))+'%')
        })
      }
      const schedule=()=>{if(!raf&&!still)raf=requestAnimationFrame(update.bind(this))}
      const size=()=>{this.style.height=(100+100*(c.distance||4))+'svh'}
      const reset=()=>{
        stopPlayback()
        cancelFrame()
        video.classList.remove('presented')
        play.hidden=true
        epoch++
        sheet=strip=null;waiting=false;lastTile=-1;slow=false;clearTimeout(settleTimer);settleTimer=0;state.previewSamples=0
        pending.clear();cache.clear();idx=desired=shown=-1
        Object.assign(state,{shown:null,cache:0,mode:'poster'})
        const net=navigator.connection, low=net?.saveData||/2g/.test(net?.effectiveType)||navigator.deviceMemory<=2
        const portraitCut=media.small&&media.small.height>media.small.width&&media.wide.width>=media.wide.height
        asset=media.small&&(innerHeight>innerWidth||(!portraitCut&&(low||innerWidth<=740)))?media.small:media.wide
        state.variant=asset.key
        conserve=!!(net?.saveData||/2g/.test(net?.effectiveType))
        source=asset.lite&&(low||innerWidth<960||!(net?.downlink>=7))?asset.lite:asset.mp4
        poster.fetchPriority='high'
        poster.src=base+(asset.cover||asset.poster)
        video.hidden=canvas.hidden=true
        video.removeAttribute('src');video.load()
        still=reduced.matches||innerHeight<300
        this.classList.toggle('still',still)
        stage.classList.toggle('stillview',still)
        q('footer').hidden=still
        q('.open').hidden=still||!editor
        size()
        if(still){q('.copy').replaceChildren(...chapters.map((_,i)=>drawCopy(i)));return}
        cap=Math.max(6,Math.min(16,Math.floor(48*1024**2/(4*asset.width*asset.height))))
        if(asset.strip){
          const image=new Image(),id=epoch
          waiting=true
          slow=!!(net?.downlink<3||net?.effectiveType==='3g')
          function resume(){
            if(id!==epoch)return
            waiting=false
            if(state.mode==='frames')pump()
            else seek()
          }
          image.onload=()=>{if(id===epoch){strip=image;resume()}}
          image.onerror=resume
          image.fetchPriority='high'
          image.src=base+asset.strip
          state.shown=0
          // A stalled strip must never prevent an ordinary video seek.
          setTimeout(resume,1500)
        }
        if(conserve&&!asset.strip){state.mode='poster'}
        else if(asset.count&&!low&&navigator.hardwareConcurrency!==1){
          state.mode='frames'
          if(asset.preview&&!asset.strip){
            const image=new Image(),id=epoch
            image.onload=()=>{if(id===epoch){sheet=image;pump()}}
            image.src=base+asset.preview
          }
        }
        else showVideo()
        play.hidden=!c.style||state.mode!=='video'
        schedule()
      }
      function controls(){
        q('.meter').replaceChildren()
        q('select').replaceChildren()
        for(const [i,s] of chapters.entries()){
        const marker=document.createElement('button')
        marker.className='marker'
        marker.setAttribute('aria-label',s.title)
        if(c.style){
          const caption=document.createElement('span')
          caption.textContent=pad(i+1)+'   '+(s.cue||s.title)
          marker.append(caption)
        }
        marker.onclick=()=>{stopPlayback();jump(s.at)};q('.meter').append(marker)
        q('select').add(new Option('Chapter '+(i+1),i))
      }
      }
      on(q('.move'),'click',()=>jump(state.target>=.999?0:(chapters[idx+1]?.at??1)))
      controls()
      const dialog=q('dialog'), select=q('select'), pos=q('[type=range]'), length=q('[type=number]'), [title,text]=all('textarea')
      let phone
      function refreshPhone(){
        if(!phone)return
        const doc=phone.contentDocument
        const el=doc.createElement('sd-story')
        el.lang=c.lang||'en';el.dir=c.dir||'ltr'
        el.dataset.base=new URL(base,document.baseURI).href
        const settings=doc.createElement('script')
        settings.type='application/json'
        settings.textContent=JSON.stringify({media,config:c,editor:false})
        el.append(settings)
        doc.body.replaceChildren(el)
        const travel=el.offsetHeight-phone.contentWindow.innerHeight
        phone.contentWindow.scrollTo(0,Math.ceil(travel*chapters[select.selectedIndex].at))
      }
      function closePhone(){
        phone?.remove();phone=null;q('.phone').textContent='Phone view'
      }
      on(q('.phone'),'click',()=>{
        if(phone)return closePhone()
        phone=document.createElement('iframe')
        phone.title='390 Ã— 844 preview'
        phone.style.setProperty('--zoom',Math.min(1,innerHeight*.87/844))
        dialog.append(phone)
        const doc=phone.contentDocument
        doc.body.style.margin=0
        const runtime=doc.createElement('script')
        runtime.src=runtimeURL;runtime.onload=refreshPhone;doc.head.append(runtime)
        q('.phone').textContent='Hide phone'
      })
      on(dialog,'close',closePhone)
      for(const action of ['add','remove'])on(q('.'+action),'click',()=>{
        const i=select.selectedIndex
        if(action==='add'){
          const at=Number(((chapters[i].at+(chapters[i+1]?.at??.99))/2).toFixed(3))
          chapters.splice(i+1,0,{at,title:'New chapter',text:''})
        }else chapters.splice(i,1)
        controls();idx=-1
        select.selectedIndex=action==='add'?i+1:i-1
        edit();schedule()
      })
      function edit(){
        const i=select.selectedIndex,s=chapters[i]
        q('.remove').disabled=!i
        q('.add').disabled=chapters.length>=24||(chapters[i+1]?.at??.99)-s.at<.003
        pos.disabled=!i
        pos.min=i?chapters[i-1].at+.001:0
        pos.max=(chapters[i+1]?.at??.99)-.001
        pos.value=s.at;length.value=c.distance||4;title.value=s.title;text.value=s.text
        q('output').value=(100*s.at).toFixed(1)+'%'
        jump(s.at,false);refreshPhone()
      }
      on(q('.open'),'click',()=>{select.selectedIndex=Math.max(0,idx);dialog.showModal();edit()})
      on(q('.close'),'click',()=>dialog.close())
      on(select,'change',edit)
      on(dialog,'input',e=>{
        if(e.target===select)return
        const i=select.selectedIndex,s=chapters[i]
        s.at=+pos.value;s.title=title.value.trim()||'Untitled';s.text=text.value
        all('.marker')[i].setAttribute('aria-label',s.title)
        if(length.valueAsNumber>=1&&length.valueAsNumber<=40)c.distance=length.valueAsNumber
        q('output').value=(100*s.at).toFixed(1)+'%'
        q('.add').disabled=chapters.length>=24||(chapters[i+1]?.at??.99)-s.at<.003
        idx=-1;size();jump(s.at,false);schedule();refreshPhone()
      })
      on(q('.save'),'click',()=>{
        const a=document.createElement('a')
        a.href=URL.createObjectURL(new Blob([JSON.stringify(c,null,2)],{type:'application/json'}))
        a.download='story.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
      })
      on(window,'scroll',schedule)
      on(reduced,'change',reset)
      let width=innerWidth,portrait=innerHeight>innerWidth
      on(window,'resize',()=>{
        if(width!==innerWidth||portrait!==(innerHeight>innerWidth)){width=innerWidth;portrait=innerHeight>innerWidth;reset()}
        else {
          if(state.mode==='frames'&&cache.has(shown))drawFrame(cache.get(shown))
          schedule()
        }
      })
      this.stop=()=>{cancelFrame();stopPlayback();epoch++;clearTimeout(settleTimer);abort.abort();cancelAnimationFrame(raf);video.removeAttribute('src');video.load()}
      reset()
    }
    disconnectedCallback(){this.wait?.disconnect();this.stop?.();this.run=null}
  }
  customElements.define('sd-story',Story)
})()
