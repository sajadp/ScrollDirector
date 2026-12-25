// Orthographic ray casting of spinning ellipsoids. All art is generated locally.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync} from 'node:fs'
const {sin,cos,hypot,sqrt,exp,abs,max,min,PI}=Math
const TAU=2*PI
export const names=['phase','bloom','orbit']
const palettes=[
 [[7,9,16],[49,59,208],[70,218,250],[250,124,64],[245,195,255]],
 [[19,6,12],[185,18,40],[255,115,40],[255,205,127],[255,149,187]],
 [[5,15,16],[18,116,112],[126,255,170],[244,223,105],[178,208,255]]]
function path(k,t,p){
  const a=p*TAU
  let x,y,z
  if(k===0){
    const r=0.235+0.086*cos(3*t+a)
    x=r*cos(2*t);y=r*sin(2*t);z=.145*sin(3*t+a)
  }else if(k===1){
    const r=.238+.069*cos(6*t-a)
    x=r*cos(t);y=r*sin(t);z=.129*sin(6*t-a)
  }else{
    const r=.26+.051*sin(3*t+a)
    x=r*cos(t);y=r*sin(t);z=.18*cos(3*t+a)
  }
  const b=.46*sin(a+.7)+.3, c=.7+a*.61
  const w=y*cos(b)-z*sin(b)
  return [x*cos(c)-w*sin(c),x*sin(c)+w*cos(c),y*sin(b)+z*cos(b)]
}
export function frame(k,p,n){
  const [bg,blue,ice,fire,pearl]=palettes[k]
  const pixels=Buffer.alloc(n*n*3), depth=new Float32Array(n*n).fill(-n)
  const nx=new Float32Array(n*n),ny=new Float32Array(n*n),nz=new Float32Array(n*n),angle=new Float32Array(n*n)
  const count=[178,154,118][k]
  for(let i=0;i<count;i++){
    const t=i*TAU/count,[x,y,z]=path(k,t,p),[u,v,w]=path(k,t+.0001,p)
    const len=hypot(u-x,v-y,w-z),a=(u-x)/len,b=(v-y)/len,c=(w-z)/len
    const radius=n*([.099,.098,.107][k]+.014*sin(t*5+p*TAU))
    const h=n*(k===2?.014:.0066)
    // Ray/ellipsoid intersection in tangent space.
    const m=radius**2/h**2-1, A=1+m*c*c
    const cx=n*(.5+x),cy=n*(.5+y)
    for(let row=max(0,Math.floor(cy-radius));row<min(n,cy+radius);row++){
      const dy=row-cy
      for(let col=max(0,Math.floor(cx-radius));col<min(n,cx+radius);col++){
        const dx=col-cx,d=a*dx+b*dy,B=m*c*d,D=B*B-A*(dx*dx+dy*dy+m*d*d-radius**2)
        if(D<0)continue
        const dz=(sqrt(D)-B)/A, idx=row*n+col
        if(depth[idx]>=dz+n*z)continue
        const f=m*(d+c*dz),X=dx+a*f,Y=dy+b*f,Z=dz+c*f,L=sqrt(X*X+Y*Y+Z*Z)
        nx[idx]=X/L;ny[idx]=Y/L;nz[idx]=Z/L;angle[idx]=t
        depth[idx]=dz+n*z
      }
    }
  }
  for(let i=0;i<n*n;i++){
    if(depth[i]===-n){for(let j=0;j<3;j++)pixels[i*3+j]=bg[j];continue}
    const x=nx[i],y=ny[i],z=nz[i],t=angle[i]
    const rx=2*x*z, ry=2*y*z, rz=2*z*z-1
    const stripe=rx+.38*ry+.18*sin(4*t+p*TAU)
    const key=exp(-48*(stripe+.46)**2)+.55*exp(-190*(ry+.36*rx+.7)**2)
    const glint=exp(-460*(stripe+.52)**2)+exp(-210*(ry-.33)**2)*.48
    const edge=(1-z)**3
    const warm=max(0,cos(2*t+1.6+p*TAU)+.2)*max(.08,rx+.55)
    const deep=.45+.38*rz+.12*sin(6*t)
    let shade=1
    for(const scale of [.006,.018,.046,.09]){
      const s=Math.floor(scale*n)
      if(depth[i-s*n-s]>depth[i]+s*.8)shade*=.74
    }
    for(let j=0;j<3;j++){
      const light=blue[j]*deep+ice[j]*(key*.92+edge*.62)+fire[j]*warm+pearl[j]*glint
      pixels[i*3+j]=min(255,max(0,275*(1-exp(-light*shade/196))+bg[j]*.5))
    }
  }
  return pixels
}
export async function render(k,n=2160,frames=144){
  mkdirSync('.work',{recursive:true})
  const file='.work/'+names[k]+'.mp4'
  const enc=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-s',n+'x'+n,'-r','24','-pixel_format','rgb24','-i','-','-vf','scale=1080:1080:flags=lanczos','-c:v','libx264','-preset','veryfast','-crf','13','-pix_fmt','yuv420p',file],{stdio:['pipe','inherit','inherit']})
  const end=once(enc,'close')
  for(let f=0;f<frames;f++) if(!enc.stdin.write(frame(k,f/frames,n)))await once(enc.stdin,'drain')
  enc.stdin.end()
  if((await end)[0])throw Error('Failed to render '+file)
  return file
}
