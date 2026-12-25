from mesh import *
paint='e83a19'
red=(paint,3,.092,.52)
carbon=('24262c',5,.41,.42)
black=('111317',0,.46,.17)
alloy=('a5a9ae',0,.21,.87)
light=('cdf5ff',1,5,0)
def bell(x,w):return np.exp(-(x/w)**2)
def width(x):return .942+.086*bell(abs(x)-1.44,.55)-.25*(x/2.39)**12
def arch(x):return .418+sqrt(np.maximum(0,.468**2-(abs(x)-1.44)**2))
def hood(x,u):
    ht=.803+.024*x-.229*bell(x+2.48,.67)+.058*bell(x-1.6,.59)
    return ht+(.236*bell(abs(x)-1.44,.66)+.038)*bell(abs(u)-.838,.24)-.042*u**12+.065*bell(abs(x)-1.44,.52)*u**8+.019*bell(abs(u)-.60,.032)
def model(m):
    # A two-seat speedster. Front is -X, wheels rotate about Z.
    u,b=grid(310,52)
    for s in [-1,1]:
        x=-2.39+u*4.78
        t=.702+.298*b
        m.surface(xyz(x,hood(x,t),s*t*width(x)),*red)
        z=.702*width(x)
        m.surface(xyz(x,mix(hood(x,.702),.417,b),s*z),*black)
        # Side panels wrap around both wheel openings.
        t=np.linspace(0,1,480)[:,None]
        x=-2.39+t*4.78
        low=.138+.038*bell(x+2.39,.4)
        gap=abs(abs(x)-1.44)
        bottom=mix(low,arch(x),np.clip((.491-gap)/.022,0,1))
        top=hood(x,1)
        bottom=np.minimum(top-.005,bottom)
        a=np.linspace(0,1,42)
        y=mix(bottom,top,a)
        f=(top-y)
        z=width(x)+.036*sin(np.minimum(f/.58,1)*pi)-.057*(f/.6)**2-.061*bell(x-.41,.74)*bell(f-.31,.14)
        m.surface(xyz(x,y,s*z),*red)
        line=xyz(x[:,0],top[:,0],s*width(x[:,0]))
        m.tube(line,.0055,*red)
        for start,end in [(-2.39,-.855),(.755,2.39)]:
            x=np.linspace(start,end,126)[:,None];t=.703*b
            m.surface(xyz(x,hood(x,t),s*t*width(x)),*red)
        # Two raised aerodynamic fairings behind the seats
        u1,u2=grid(64,48)
        x=.618+u1*1.35
        z=.401+u2*.61-.305
        bump=powr(sin(u2*pi),.64)*np.clip(1-u1**1.8,0,1)**1.68
        m.surface(xyz(x,hood(x,z/width(x))+.004+bump*.34,s*z),*red)
        # Door seams and lower splitters
        for line in [
            [(-.848,.813,.867),(-.855,.58,.966),(-.77,.237,.957),(.12,.214,.925),(.66,.38,.96),(.79,.824,.973)],
            [(-.884,.105,.982),(-.92,.109,1.005),(.93,.108,1.003),(.8,.13,1.012)]]:
            pts=np.array(line);pts[:,2]*=s
            m.tube(pts,.005 if len(line)>5 else .021,*carbon)
        m.oval((.406,.72,s*.953),(.114,.018,.011),*carbon,e=.61)
        m.oval((.411,.72,s*.963),(.088,.009,.006),*alloy,e=.52)
        m.oval((0,.121,s*.906),(.97,.043,.115),*carbon,e=.35)
        m.oval((.674,.474,s*.974),(.214,.121,.046),*black,R=rot(2,.52),e=.54)
        for k in range(3):
            m.tube([(.56+.082*k,.41+.042*k,s*1.012),(.537+.082*k,.483+.042*k,s*1.012)],.009,*carbon)
        # Front intake, splitter and lighting signatures
        m.oval((-2.375,.306,s*.536),(.064,.102,.164),*black,e=.48,R=rot(0,.21*s))
        for i in range(3):
            m.oval((-2.439,.236+.06*i,s*.53),(.012,.009,.139),*carbon,e=.51)
        m.oval((-2.314,.129,s*.384),(.18,.034,.438),*carbon,e=.35)
        a,b1=grid(56,14);xl=-2.388+a*.455
        r=.665+.298*a+.029*sin(pi*a)
        u0=r-.10*(1.-a*.43)*b1
        m.surface(xyz(xl,hood(xl,u0)+.008,s*width(xl)*u0),*black)
        for q in [.018,.062]:
            xx=xl[:,0];vv=r[:,0]-q*(1-a[:,0]*.43)
            m.tube(xyz(xx,hood(xx,vv)+.014,s*width(xx)*vv),.009,*light)
        xx=np.linspace(-2.34,-1.05,87)
        yy=.38+(.11*norm01(xx))
        m.tube(xyz(xx,hood(xx,yy)+.002,s*width(xx)*yy),.004,*black)
        for k in range(4):
            x0=-1.24+.051*k
            vv=np.linspace(.718,.91,18)
            m.tube(xyz(x0,hood(x0,vv)+.002,s*width(x0)*vv),.013,*carbon)
        # Compact rear-view mirror
        m.tube([(-.48,.812,s*.831),(-.475,.909,s*.922),(-.537,.982,s*1.018)],.021,*carbon)
        m.oval((-.55,.988,s*1.047),(.083,.055,.139),*red,e=.71)
        m.oval((-.484,.99,s*1.054),(.017,.041,.107),'485568',2,.08,.91,e=.73)
        for axle in [-1.44,1.44]:wheel(m,axle,s)
        # Rear exhaust and fin
        m.wheel((2.394,.264,s*.535),.093,.082,*alloy)
        m.wheel((2.483,.264,s*.535),.079,.004,*black)
        m.oval((2.357,.801,s*.426),(.109,.033,.43),*carbon,e=.36)
        seat(m,s)
    for t in [-1,1]:
        u,b=grid(128,26)
        q=u*2-1; x=2.39*t
        y=mix(.147,hood(x,q),b)
        m.surface(xyz(x,y,width(x)*q),*red)
    m.oval((-2.399,.301,0),(.064,.114,.407),*black,e=.31)
    m.oval((2.405,.612,0),(.037,.125,.764),*carbon,e=.34)
    for y in [.595,.667]:m.tube([(2.447,y,-.728),(2.447,y,.728)],.01,'ff2207',1,7,0)
    for i in range(-9,10):m.box((-2.465,.294,i*.038),(.008,.173,.007),*carbon)
    for i in range(-4,5):m.box((2.367,.123,i*.094),(.211,.13,.021),*carbon)
    m.oval((-2.402,.5,0),(.011,.026,.038),*alloy)
    # Interior, wraparound glazing and dark windshield header
    m.box((0,.245,0),(2,.18,1.77),*black)
    m.box((.724,.6,0),(.14,.46,1.47),*carbon)
    m.oval((-.712,.682,0),(.214,.121,.70),*carbon,e=.52)
    m.oval((-.526,.729,0),(.066,.121,.603),*black,e=.5)
    m.oval((.005,.488,0),(.64,.175,.092),*carbon,e=.5)
    for s in [-1,1]:
        m.box((0,.56,s*.756),(1.72,.429,.173),*black)
        m.tube([(-.66,.758,s*.697),(.51,.762,s*.697)],.009,*red)
    u,t=grid(120,15);q=u*2-1
    x=-.913+.476*t+.318*q**2
    y=.78+.434*t-.168*q**4*t
    z=.747*q*(1-.055*t)
    glass=xyz(x,y,z)
    m.surface(glass,'1a3340',2,.045,.58)
    m.tube(glass[:,-1],.022,*carbon)
    m.tube(glass[:,0],.024,*black)
    for i in [0,-1]:m.tube(glass[i],.023,*red)
    # Steering wheel, paddle shifters and instruments
    center=v(-.284,.782,.339)
    a=np.linspace(0,T,96)
    rim=xyz(.04*sin(a),.177*sin(a),.181*cos(a))+center
    m.tube(rim,.02,*black,n=16)
    m.tube(rim[22:27],.021,*red,n=16)
    for i in [0,48,72]:m.tube([center,rim[i]],.022,*carbon)
    m.wheel(center,.069,.028,*carbon)
    m.wheel(center+v(.029,0,0),.032,.004,*red)
    for j in [-1,1]:
        m.oval((-.357,.798,.34+j*.113),(.015,.083,.018),*alloy,e=.53)
        q=np.linspace(-.6,3.8,43)
        m.tube(xyz(-.45,.82+.061*sin(q),.339+j*.094+.061*cos(q)),.005,'ff5524',1,2.6,0)
    for j in [-1,1]:
        for i in range(17):
            t=-.57+i*.27
            h=.82+.062*sin(t);z=.339+j*.094+.062*cos(t)
            m.tube([[-.443,h,z],[-.443,h-.009*sin(t),z-.009*cos(t)]],.00195,*light)
        m.tube([[-.435,.817,.339+j*.094],[-.435,.859,.334+j*.104]],.002,*light)
    for i in range(7):
        m.box((-.458,.683,i*.057-.176),(.052,.031,.023),*alloy)
    m.tube([(-.18,.61,0),(-.139,.736,0)],.017,*alloy)
    m.oval((-.139,.735,0),(.039,.042,.034),*black)
def norm01(q):return (q-q.min())/(q.max()-q.min())
def seat(m,s):
    z=s*.366
    m.oval((.189,.407,z),(.39,.091,.276),*black,e=.62)
    m.oval((.467,.754,z),(.116,.38,.272),*carbon,e=.59,R=rot(2,-.25))
    m.oval((.363,.766,z),(.076,.29,.198),'7e2a1a',7,.64,.18,e=.49,R=rot(2,-.25))
    m.oval((.527,1.091,z),(.09,.092,.17),*black,e=.5)
    for j in [-1,1]:
        m.tube([(.264,.54,z+j*.18),(.402,.998,z+j*.18)],.021,*red)
    for i in range(8):
        m.tube([(.239+i*.013,.596+i*.041,z-.172),(.239+i*.013,.596+i*.041,z+.172)],.006,*black)
def wheel(m,axle,s):
    m.P=v(axle,.428,s*.848)
    m.R=np.diag([1,1,s])
    zero=v(0,0,0)
    def spin(profile,*args):
        m.lathe(zero,profile,*args,axis=2,n=112)
    spin([(-.175,.305),(-.174,.368),(-.137,.422),(-.083,.427),(.106,.427),(.16,.403),(.181,.363),(.176,.315),(-.175,.305)],'18191c',5,.8,.02)
    for t in [-.09,-.03,.026,.089]:spin([(t,.429),(t+.009,.429)],*black)
    spin([(.162,.33),(.182,.328),(.182,.307),(.17,.295),(-.087,.298),(-.072,.326),(.162,.33)],*carbon)
    spin([(.182,.325),(.184,.316),(.182,.31)],*alloy)
    spin([(.178,.302),(.176,.295)],*red)
    m.wheel((0,0,.079),.271,.032,'595958',5,.46,.63,axis=2)
    m.wheel((0,0,.119),.095,.032,*carbon,axis=2)
    m.wheel((0,0,.168),.047,.015,*alloy,axis=2)
    m.wheel((0,0,.188),.029,.008,*black,axis=2)
    m.oval((.206,.032,.131),(.046,.108,.028),'db340d',3,.24,.63,e=.4)
    for t in np.arange(10)*T/10:
        for i in [-1,1]:
            m.tube([[.05*cos(t),.05*sin(t),.144],[.167*cos(t+.13),.167*sin(t+.13),.184],[.302*cos(t+.14+i*.087),.302*sin(t+.14+i*.087),.166]],.0125,'696b6b',0,.21,.86,n=7)
        m.wheel((.068*cos(t),.068*sin(t),.183),.009,.008,*alloy,axis=2,n=9)
    for t in np.arange(36)*T/36:
        m.wheel((.238*cos(t),.238*sin(t),.117),.007,.002,*black,axis=2,n=6)
    m.P=zero;m.R=np.eye(3)
def camera(t,portrait):
    x,y,z,tx,ty,tz,fov,dx,dy,bank=smooth([
      (0,-5.24,2.18,5.75,-.18,.636,0,28.5,.195,-.11,0),
      (.22,-3.15,1.23,1.96,-1.76,.7,.62,35,.07,0,.06),
      (.41,-.43,1.22,3.69,-.61,.62,.27,39,.2,-.08,-.03),
      (.57,1.54,3.24,2.16,-.052,.58,.12,37,.09,.0,-.17),
      (.695,.376,1.43,.418,-.39,.742,.246,62,.13,-.09,.12),
      (.776,.303,1.388,.003,-.45,.763,.234,58,.17,-.07,.037),
      (.92,3.12,2.9,-4.12,.4,.69,-.15,38,.22,-.114,.012),
      (1,5.7,1.66,-5.23,.12,.58,0,32,.08,-.072,0)],t)
    target=v(tx,ty,tz);cam=v(x,y,z)
    if portrait:
        factor=2.26-.94*ease((t-.45)/.2)+.71*ease((t-.78)/.18)
        cam=target+(cam-target)*factor;dx=0.;dy=.19;fov+=11.
    return cam,target,fov,dx,dy,0,bank
