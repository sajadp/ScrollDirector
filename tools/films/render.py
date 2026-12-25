"""Generate the three original, silent master clips with ModernGL."""
from pathlib import Path
import os,sys,subprocess,argparse,importlib
import moderngl as gl
from PIL import Image
from mesh import *
here=Path(__file__).parent
parser=argparse.ArgumentParser()
parser.add_argument("scene",choices=["vanta","sonora","talus"])
parser.add_argument("--out",type=Path,default=Path(".work/films"))
parser.add_argument("--stills",type=float,nargs="+")
parser.add_argument("--mobile",action="store_true")
parser.add_argument("--width",type=int)
parser.add_argument("--frames",type=int,default=192)
parser.add_argument("--ss",type=float,default=1.35)
args=parser.parse_args()
args.out.mkdir(parents=True,exist_ok=True)
name=args.scene+('-portrait' if args.mobile else '')
module=importlib.import_module(args.scene)
w=args.width or (810 if args.mobile else 1920)
h=round(w*(16/9 if args.mobile else 9/16)/2)*2
ctx=gl.create_standalone_context(require=330)
print(name,ctx.info["GL_RENDERER"],w,h,flush=True)
def source(f):return (here/f).read_text(encoding="utf-8")
W,H=round(w*args.ss),round(h*args.ss)
color=ctx.texture((W,H),4,dtype='f2')
depth=ctx.depth_texture((W,H))
depth.compare_func=''
depth.filter=(gl.NEAREST,gl.NEAREST)
for tex in [color,depth]:tex.repeat_x=tex.repeat_y=False
scene=ctx.framebuffer([color],depth)
post=ctx.simple_framebuffer((w,h),components=3)
obj=ctx.program(vertex_shader=source('surface.vert'),fragment_shader=source('surface.frag'))
quad=ctx.program(vertex_shader=source('screen.vert'),fragment_shader=source('finish.frag'))
sheet=ctx.vertex_array(quad,[])
m=Mesh()
module.model(m)
verts,idx=m.buffer()
print(len(verts),'vertices',flush=True)
geo=ctx.vertex_array(obj,[(ctx.buffer(verts),'3f 3f 3f 3f 3f 2f','vert','normal','tint','mat','travel','coord')],ctx.buffer(idx))
quad['pixels']=0;quad['zbuf']=1
def render(t):
    eye,target,fov,dx,dy,explode,bank=module.camera(t,args.mobile)
    f=unit(target-eye);u=v(0,1,0);r=unit(np.cross(f,u));u=unit(np.cross(r,f))
    R=np.array([r*cos(bank)+u*sin(bank),u*cos(bank)-r*sin(bank),-f],dtype=F)
    k=1/np.tan(np.radians(fov/2)); aspect=w/h
    a,b=(.05,750) if args.scene=='talus' else (.03,80)
    M=np.eye(4);M[:3,:3]=R;M[:3,3]=-R@eye
    P=np.array([[k/aspect,0,-dx,0],[0,k,-dy,0],[0,0,-(a+b)/(b-a),-2*a*b/(b-a)],[0,0,-1,0]])
    vp=P@M
    for p in [obj,quad]:
        for key,val in dict(time=t,eye=tuple(eye),world=['vanta','sonora','talus'].index(args.scene),explode=explode).items():
            if key in p:p[key].value=val
    obj['vp'].write(vp.T.astype('f4').tobytes())
    quad['inv'].write(np.linalg.inv(vp).T.astype('f4').tobytes())
    scene.use()
    ctx.enable(gl.DEPTH_TEST)
    scene.clear(0,0,0,0)
    if args.scene=='vanta':
        obj['mirror']=-1.
        geo.render()
    obj['mirror']=1.
    geo.render()
    color.use(0);depth.use(1)
    ctx.disable(gl.DEPTH_TEST)
    post.use()
    sheet.render(vertices=3)
    return post.read(components=3,alignment=1)
if args.stills:
    for t in args.stills:
        im=Image.frombytes("RGB",(w,h),render(t)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
        im.save(args.out/(name+'-%03d.jpg'%round(t*100)),quality=94)
else:
    dst=args.out/(name+'.mp4')
    cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-s',f'{w}x{h}','-pix_fmt','rgb24','-r','24','-i','-','-vf','vflip','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','14','-movflags','+faststart',str(dst)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as encoder:
        for i in range(args.frames):
            encoder.stdin.write(render(i/(args.frames-1)))
            if i%48==0:print(i,flush=True)
    if encoder.returncode:raise SystemExit(encoder.returncode)
    print(dst,flush=True)
