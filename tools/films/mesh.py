"""Small parametric mesh toolkit. Right handed, +Y up, camera starts on +Z."""
import numpy as np
from numpy import sin,cos,pi,sqrt
T=pi*2
F=np.float32
def v(*x): return np.array(x,dtype=F)
def unit(q): return q/np.maximum(np.linalg.norm(q,axis=-1,keepdims=True),1.e-9)
def powr(q,n): return np.sign(q)*abs(q)**n
def rot(k,a):
    i,j=(k+1)%3,(k+2)%3
    r=np.eye(3,dtype=F)
    r[i,i]=r[j,j]=cos(a);r[i,j]=-sin(a);r[j,i]=sin(a)
    return r
def xyz(x,y,z): return np.stack(np.broadcast_arrays(x,y,z),-1)
def mix(a,b,x): return (1-x)*a+x*b
def ease(x):
    k=min(1,max(0,x))
    return k*k*(3-2*k)
def smooth(keys,t):
    # Shape-preserving cubic interpolation with zero velocity at the ends.
    keys=np.array(keys)
    times=keys[:,0]; values=keys[:,1:]
    i=np.clip(np.searchsorted(times,t)-1,0,len(times)-2)
    s=np.diff(values,axis=0)/np.diff(times)[:,None]
    m=np.zeros_like(values)
    m[1:-1]=np.where(s[1:]*s[:-1]>0,2*s[1:]*s[:-1]/np.where(abs(s[1:]+s[:-1])<1e-8,1,s[1:]+s[:-1]),0)
    d=times[i+1]-times[i]
    p=np.clip((t-times[i])/d,0,1)
    return mix(values[i],values[i+1],ease(p))+d*p*(1-p)*((1-p)*m[i]-p*m[i+1])
def grid(u,w):return np.linspace(0,1,u+1)[:,None],np.linspace(0,1,w+1)[None,:]
def rgb(code):
    if isinstance(code,str):return np.array(list(bytes.fromhex(code)),dtype=F)/255
    return np.array(code,dtype=F)
class Mesh:
    def __init__(self):
        self.parts=[];self.indices=[];self.count=0
        self.R=np.eye(3);self.P=np.zeros(3);self.shift=np.zeros(3)
    def surface(self,pos,col,kind=0,rough=.3,metal=.2,norm=None,uv=None):
        p=np.array(pos,dtype=F)
        a,b=p.shape[:2]
        if norm is None:
            dy,dx=np.gradient(p,axis=(0,1))
            for axis,g in [(0,dy),(1,dx)]:
                if np.allclose(p.take(0,axis),p.take(-1,axis),atol=.00001):
                    if axis==0:g[0]=g[-1]=(g[0]+g[-1])/2
                    else:g[:,0]=g[:,-1]=(g[:,0]+g[:,-1])/2
            norm=unit(np.cross(dy,dx))
        data=np.empty((a,b,17),dtype=F)
        data[:,:,:3]=p@self.R.T+self.P;data[:,:,3:6]=norm@self.R.T
        data[:,:,6:9]=rgb(col);data[:,:,9:12]=[kind,rough,metal]
        data[:,:,12:15]=self.shift
        if uv is None:uv=grid(a-1,b-1)
        data[:,:,15]=uv[0];data[:,:,16]=uv[1]
        self.parts.append(data.reshape(-1,17))
        base=np.arange(a*b,dtype='i4').reshape(a,b)[:-1,:-1].ravel()+self.count
        self.indices.append((base[:,None]+np.array([0,b,b+1,0,b+1,1],dtype='i4')).ravel())
        self.count+=a*b
    def box(self,p,size,c,*args,R=None):
        size=np.array(size)*.5
        R=np.eye(3) if R is None else R
        for i in range(3):
            for d in [-1,1]:
                a=np.eye(3)[i];b=np.roll(a,1);e=np.roll(a,2)
                u,z=grid(1,1)
                self.surface((a*d+b*(u[...,None]*2-1)+e*(z[...,None]*2-1))*size@R.T+p,c,*args)
    def oval(self,p,size,c,*args,n=40,e=1,R=None):
        a,b=grid(n,n//2)
        a=a*T;b=(b-.5)*(pi-.00001)
        q=xyz(powr(cos(a)*cos(b),e),powr(sin(b),e),powr(sin(a)*cos(b),e))*size
        self.surface((q if R is None else q@R.T)+p,c,*args)
    def lathe(self,p,profile,c,*args,axis=0,ratio=1,e=1,n=112,smoothEdges=False):
        # Profile pairs are axial position, radial distance.
        pr=np.array(profile)
        if not smoothEdges:
            pr=np.array([mix(x,y,t) for x,y in zip(pr,pr[1:]) for t in (.00001,.99999)])
        a=np.linspace(0,T,n+1)[:,None]
        r=pr[:,1]
        q=xyz(pr[:,0],powr(sin(a),e)*r*ratio,powr(cos(a),e)*r)
        self.surface(np.roll(q,axis,axis=-1)+p,c,*args)
    def wheel(self,p,r,h,c,*args,axis=0,n=96,ratio=1,e=1):
        self.lathe(p,[(-h,.00002),(-h,r*.97),(-.78*h,r),(.78*h,r),(h,r*.97),(h,.00002)],c,*args,axis=axis,n=n,ratio=ratio,e=e)
    def tube(self,line,r,c,*args,n=10):
        pts=np.asarray(line)
        direction=unit(np.gradient(pts,axis=0))
        aux=np.eye(3)[np.argmin(abs(direction).max(0))]
        right=unit(np.cross(direction,aux))
        up=np.cross(direction,right)
        a=np.linspace(0,T,n+1)[None,:,None]
        d=right[:,None]*cos(a)+up[:,None]*sin(a)
        self.surface(pts[:,None]+r*d,c,*args,norm=d)
    def buffer(self):
        return np.concatenate(self.parts).astype('f4'),np.concatenate(self.indices).astype('i4')
