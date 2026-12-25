/** Generate the two responsive README tables from a single set of documented workflows. */
import {writeFileSync,mkdirSync} from 'node:fs'

const skills = [
  ['ScrollDirector', 'Video stories', 'Portrait cut'],
  ['scroll-craft', 'Layered sites', 'Custom layout'],
  ['Scroll Video Website', 'Clip viewer', 'Cover crop'],
  ['lets-scroll', 'Linked scenes', 'Portrait clips']
]
// A dash means not listed in the published workflow. It is not a negative test.
const features = [
  ['Direct MP4 scrubbing', [1,1,0,1], 'M3 5h18v14H3z M10 9l5 3-5 3z'],
  ['WebP frame sequence', [1,0,1,0], 'M7 3h14v14H7z M3 7v14h14 M7 14l4-4 3 3 3-4 4 5'],
  ['In-browser timeline editor', [1,0,0,0], 'M3 6h5m5 0h8M3 12h10m5 0h3M3 18h3m5 0h10 M8 4h5v4H8z M13 10h5v4h-5z M6 16h5v4H6z'],
  ['Scroll tracking error report', [1,0,0,0], 'M3 4v16h18 M6 15l4-6 4 3 6-8 M6 18l4-5 4 3 6-7'],
  ['AI video generation', [0,1,0,1], 'M11 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9z M19 2v5m-2.5-2.5h5']
]
const ink='#201e1c', gray='#57534d', orange='#ff6938', rule='#d9d5cd'
const mark='M1 22 13 3M5 26 19 3M10 29 25 3M16 29 30 6M22 29 33 11'
const phone='M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2z M10 5h4 M11 19h2'
function table(small){
  const w=small?360:900, h=small?514:480, header=small?74:92
  const edges=small?[0,94,174,278,360]:[280,458,597,772,900]
  const center=skills.map((_,i)=>(edges[i]+edges[i+1])/2)
  const out=[]
  const draw=s=>out.push(s)
  const rect=(x,y,width,height,fill,rx=0)=>draw(`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}" rx="${rx}"/>`)
  const text=(x,y,value,size=17,weight=400,color=ink,anchor='middle')=>draw(`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${value}</text>`)
  const path=(d,color,width=1,attr='')=>draw(`<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" ${attr}/>`)
  function tick(x,y,yes,highlight=false,scale=1){
    draw(`<g transform="translate(${x} ${y}) scale(${scale})">`)
    if(yes){
      draw(`<circle r="13" fill="${highlight?orange:'#deeae4'}"/>`)
      path('M-5 0l3.5 3.5 7-8',highlight?ink:'#15563c',2.7)
    }else path('M-5 0h10','#847d73',2)
    draw('</g>')
  }
  function label(name,y,icon){
    if(small){
      path('M13 '+y+'h36M311 '+y+'h36',rule)
      text(w/2,y+5,name.replace('In-browser timeline editor','Timeline editor').replace('Scroll tracking error report','Scroll error report'),14,700)
    }else{
      path(icon,gray,1.85,`transform="translate(22 ${y-11}) scale(.92)"`)
      text(57,y+6,name,17,600,ink,'start')
    }
  }
  draw(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Arial, Helvetica, sans-serif" stroke-linecap="round" stroke-linejoin="round">`)
  draw('<title>Scroll animation skills compared</title>')
  draw('<desc>Read the text comparison below the graphic for mobile layouts, supported media, editing and measurement.</desc>')
  draw(`<clipPath id="frame"><rect width="${w}" height="${h}" rx="14"/></clipPath><g clip-path="url(#frame)">`)
  rect(0,0,w,h,'#f8f6f1')
  rect(edges[0],0,edges[1]-edges[0],h-(small?44:52),'#ffe3d4')
  rect(0,0,w,header,ink)
  rect(edges[0],0,edges[1]-edges[0],header,orange)
  if(!small){
    text(24,40,'Workflow',23,700,'white','start')
    text(24,65,'What each skill includes',16,400,'#d7d4ce','start')
  }
  for(const [i,[name,focus]] of skills.entries()){
    const x=center[i]
    if(!i)path(mark,ink,3,`transform="translate(${x-(small?11:12)} ${small?7:10}) scale(${small ? .65 : .72})"`)
    if(small){
      const parts=[['Scroll','Director'],['scroll-craft'],['Scroll Video','Website'],['lets-scroll']][i]
      parts.forEach((v,j)=>text(x,(i?42:49)+(j-(parts.length-1)/2)*16,v,14,700,i?'white':ink))
    }else{
      text(x,i?44:53,name,i===2?16:18,700,i?'white':ink)
      text(x,i?67:75,focus,15,400,i?'#dad7d1':ink)
    }
  }
  const stride=small?66:56
  const first=small?header+20:header+28
  label('On mobile',first,phone)
  skills.forEach((s,i)=>text(center[i],first+(small?27:6),small?['Portrait cut','New layout','Cover crop','Portrait clips'][i]:s[2],small?12.5:16,i?400:700))
  for(const [i,[name,flags,icon]] of features.entries()){
    const y=first+(i+1)*stride
    if(!small)path('M18 '+(y-28)+'H882',rule)
    label(name,y,icon)
    flags.forEach((on,j)=>tick(center[j],y+(small?27:0),on,!j,small ? .82 : 1))
  }
  const bottom=h-(small?44:52)
  path('M0 '+bottom+'H'+w,rule)
  const keyY=(bottom+h)/2
  tick(small?35:32,keyY,true,false,.75)
  text(small?54:51,keyY+5,'Documented',small?13:15,600,ink,'start')
  tick(small?185:187,keyY,false)
  text(small?200:205,keyY+5,'Not listed in docs',small?13:15,400,gray,'start')
  if(!small){
    for(let i=0;i<23;i++){
      const x=613+i*12
      path('M'+x+' '+keyY+'v'+(i%5===0?-10:-4),'#aaa399',1.5)
    }
    path('M739 '+(keyY-13)+'v24','#d84b16',2.4)
    draw(`<path d="M732 ${keyY-13}h14l-7 8Z" fill="#d84b16"/>`)
  }
  draw('</g></svg>')
  return out.join('\n')+'\n'
}
mkdirSync('media',{recursive:true})
for (const small of [false,true])writeFileSync('media/compare'+(small?'-mobile':'')+'.svg',table(small))
