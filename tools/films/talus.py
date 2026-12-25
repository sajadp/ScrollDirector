from mesh import *
def model(m):
    rng=np.random.default_rng(42)
    def rod(p,q,r,color='97c4cf',lit=0):
        m.tube([p,q],r,color,lit and 1,lit or .45,.35,n=7)
    def torus(center,r,thickness,c,lit=0,vertical=False):
        a,b=grid(120,12);a*=T;b*=T
        x=(r+thickness*cos(b))*cos(a); y=(r+thickness*cos(b))*sin(a);z=thickness*sin(b)
        m.surface(xyz(x,y,z) +center if vertical else xyz(x,z,y)+center,c,lit and 1,lit or .22,.64)
    def tower(x,z,height,r,seed,hero=False):
        shell=rng.choice(['465468','38475a','516677','374359','708597','65778a'])
        facade=rng.choice(['20334a','131e38','324a60','1a2941'])
        led=rng.choice(['9eefff','ff9b43','ffe5ad','a1ffff'])
        n=int(rng.choice([4,6,8,12,16]))
        if hero:n=22
        angles=np.arange(n+1)*T/n+seed
        xy=xyz(cos(angles),0,sin(angles))
        for i in range(n):
            pair=xy[i:i+2]
            panel=pair[:,None]*r+v(x,0,z)+np.array([[0,0,0],[0,height,0]])
            m.surface(panel,facade,8,max(2,r*10/n),height*1.1)
            if hero or (z>-133 and i%2==0):
                p=panel[0,0]
                rod(p,p+v(0,height+1.,0),.17 if hero else .09,shell)
                if (hero and i%3==0) or (n==6 and i==0):
                    rod(p+pair[0]*.15+v(0,height*.41,0),p+pair[0]*.15+v(0,height,0),.064,led,3)
        def disc(h,rad,w,c,lit=0):
            m.wheel((x,h,z),rad,w,c,lit and 1,lit or .3,.7,axis=1,n=n)
        disc(height,r*1.04,.56,shell)
        disc(height+.71,r*.77,.3,facade)
        disc(height-.74,r*1.034,.105,led,2.4)
        if z>-140 or hero:
            for j in np.arange(6,height,6.6):
                disc(height-j,r*1.016,.14,shell)
                if hero:
                    disc(height-j-.34,r*1.021,.067,led,1.3)
            for i in range(int(rng.integers(1,5))):
                p=v(x+r*.36*sin(3*i),height+1,z+r*.36*cos(3*i))
                h=rng.uniform(1,5)
                m.box(p,(.67,h,.67),shell)
                rod(p,p+v(0,h*1.5,0),.07,shell)
                m.oval(p+v(0,h*1.5,0),(.14,.14,.14),'ff5528',1,5,0,n=8)
        if hero:
            for j,k in enumerate([1.37,1.24,1.08]):
                torus((x,height-8+j*.92,z),r*k,.24,'aeced4')
                torus((x,height-7.9+j*.92,z),r*k+.18,.077,led,3.8)
            rod([x,height,z],[x,height+21,z],.18,shell)
            rod([x,height+12,z],[x,height+20,z],.215,led,2.6)
            torus((x,height+1.12,z),r*.62,.082,led,2.)
    for i in range(185):
        z=rng.uniform(-265,-24)
        x=rng.choice([-1,1])*rng.uniform(25,164)
        h=rng.uniform(14,86)*(1 if z<-105 else 1.15)
        tower(x,z,h,rng.uniform(2,8),rng.random())
    for i in range(85):
        tower(rng.uniform(-26,26),rng.uniform(-310,-206),rng.uniform(12,86),rng.uniform(2,6),rng.random())
    for i in range(54):
        tower(rng.choice([-1,1])*rng.uniform(23,76),rng.uniform(-21,98),rng.uniform(20,88),rng.uniform(2,6),rng.random())
    for i,(x,z,h,r) in enumerate([(-17,68,101,5),(21,45,95,6),(17,14,66,7),(-14,-3,72,5),(-15,-27,34,5),(13,-39,78,6),(-16,-51,62,7),(12,-79,38,5),(-17,-98,74,7),(16,-129,95,8),(-34,-147,102,8)]):
        tower(x,z,h,r,i*.11,True)
    # Elevated arterial with two trains of running lights
    for direction in [-1,1]:
        t=np.linspace(-172,110,147)
        line=xyz(direction*(6.3+1.6*cos(t*.06)),9+3*sin(t*.067),t)
        m.tube(line,.78,'82929d',0,.3,.5)
        for sign in [-1,1]:
            m.tube(line+v(.44*sign,.68,0),.104,'ff7626' if direction>0 else '55cfff',1,3,0)
        for i in range(0,len(line),7):
            p=line[i];rod(p,(p[0],0,p[2]),.47)
    # Navigation gates around the flight corridor
    for z,cy,r in [(-23,32,12),(-27,32,11.8),(-81,23,10)]:
        torus((0,cy,z),r,.77,'6c8088',vertical=True)
        for s in [-1,1]:
            torus((0,cy,z+.77*s),r,.115,'ffc777',3.2,True)
            rod([s*r,0,z],[s*r,cy,z],.68)
        for t in np.arange(0,T,T/48):
            rod([r*cos(t),cy+r*sin(t),z],[(r+1.27)*cos(t),cy+(r+1.27)*sin(t),z],.138,'a1b5b9')
    for i in range(115):
        x=rng.uniform(-54,64); y=rng.uniform(14,90);z=rng.uniform(-168,0)
        if abs(x)<6:continue
        m.shift=v(rng.uniform(-4,4),0,-rng.uniform(3,43))
        m.oval((x,y,z),(.39,.21,1.08),'66757a',0,.23,.55,n=10)
        rod([x,y,z+.92],[x,y,z+1.6],.11,'ffc260',4)
    m.shift=v(0,0,0)
def camera(t,portrait):
    x,y,z,yaw,pitch,bank,fov=smooth([
    (0,-4,116,114,.13,-.245,.04,61),
    (.26,4,77,49,-.13,-.39,-.11,64),
    (.49,-3,43,9,.095,-.315,.138,68),
    (.65,-.65,33,-18,.05,-.13,.08,62),
    (.83,1.3,25,-61,-.04,-.015,-.09,67),
    (1,-.05,46,-111,.07,.29,.015,62)],t)
    cam=v(x,y,z)
    return cam,cam+v(yaw,pitch,-1.),fov+(23 if portrait else 0),0.,0.,t,bank
