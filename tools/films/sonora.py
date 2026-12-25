from mesh import *
black='161719'
metal='d8c8aa'
silver='e3ded4'
accent='f95117'
def model(m):
    # Laminated suspension arch. The leather pad and its seam follow separate curves.
    u,q=grid(122,54)
    a=.025+u*(pi-.05)
    def arch(rad,ax,depth,c,*mat):
        r=rad+ax*powr(cos(T*q),.71)
        m.surface(xyz(r*cos(a),.04+r*sin(a)*1.12,depth*powr(sin(T*q),.8)),c,*mat)
    arch(1.48,.055,.239,metal,5,.23,.84)
    arch(1.554,.065,.258,'333233',7,.6,.03)
    arch(1.365,.082,.182,black,4,.79,.07)
    for i in [-1,1]:
        t=np.linspace(.03,pi-.03,132)
        m.tube(xyz(1.546*cos(t),.04+1.546*sin(t)*1.12,.259*i),.009,'71706c',0,.6,.15)
    for sign in [1,-1]:
        m.R=np.diag([sign,1,1])@rot(2,.16)@rot(1,-.14)
        m.P=v(1.26*sign,-.77,0)
        # Fork and hinge
        for direction in [-1,1]:
            a=np.linspace(0,pi/2,44)
            line=xyz(.285-.09*sin(a),.84*cos(a),direction*.71*sin(a))
            m.tube(line,.037,metal,0,.24,.8, n=14)
            m.wheel((.19,0,.71*direction),.08,.054,metal,0,.24,.72,axis=2)
            m.wheel((.19,0,.764*direction),.043,.009,black,0,.28,.8,axis=2)
        m.oval((.295,.84,0),(.09,.15,.167),black,0,.26,.7,e=.48)
        m.wheel((.294,.835,0),.09,.168,metal,0,.23,.8,axis=2)
        m.wheel((.294,.835,.174),.045,.009,accent,0,.28,.55,axis=2)
        # Twin rails slide into the end of the band.
        for z in [-.093,.093]:
            m.tube([[.286,.86,z],[.34,.99,z],[.365,1.12,z]],.031,silver,0,.13,.82)
        def ring(x,r,width,c,*args,ratio=1.18,d=.03):
            m.lathe([0,0,0],[(x-width,r-d),(x-width,r-.008),(x-width*.7,r),(x+width*.62,r),(x+width,r-.012),(x+width,r-d),(x-width,r-d)],c,*args,ratio=ratio,e=.91)
        m.oval((-.115,0,0),(.16,.76,.645),black,4,.59,0)
        a,b=grid(204,56);a*=T;b*=T
        r=.521+.15*powr(sin(b),.8)
        m.surface(xyz(-.24+.197*powr(cos(b),.8),r*powr(cos(a),.91)*1.19,r*powr(sin(a),.91)),'292927',4,.78,.02)
        ring(-.072,.679,.035,'373636',0,.27,.39)
        ring(-.027,.68,.009,'c2ab7b',0,.17,.85)
        m.lathe([0,0,0],[(-.02,.04),(-.012,.657),(.02,.694),(.065,.71),(.175,.695),(.205,.665),(.21,.60),(.095,.58),(.095,.04)],'373736',5,.25,.7,ratio=1.18,e=.91)
        ring(.174,.697,.014,silver,0,.22,.85)
        m.wheel((.12,0,0),.546,.042,'111315',6,.47,.42)
        for h in range(12):
            t=h*T/12
            m.wheel((.203,.73*cos(t),.6*sin(t)),.023,.01,metal,0,.25,.88,n=12)
        def separate(amount):
            if sign>0:m.shift=m.R@v(amount,0,0)
        separate(.43)
        ring(.212,.635,.019,accent,0,.33,.41,d=.052)
        m.wheel((.21,0,0),.58,.025,black,6,.37,.45,ratio=1.18,e=.91)
        separate(.93)
        m.wheel((.24,0,0),.455,.034,black,5,.44,.55)
        for r in np.linspace(.21,.445,18):
            ring(.284,r,.018,'df6823',0,.21,.9,ratio=1,d=.011)
        m.oval((.277,0,0),(.065,.211,.211),metal,0,.16,.9)
        separate(1.36)
        ring(.276,.59,.026,'191919',0,.38,.26,d=.14)
        m.lathe([0,0,0],[(.28,.05),(.26,.2),(.305,.4),(.302,.48)],'535657',5,.4,.7,smoothEdges=True)
        for a in range(21):
            t=T*a/21
            m.wheel((.305,.65*cos(t),.527*sin(t)),.036,.01,metal,0,.3,.8,n=18)
        separate(1.85)
        ring(.316,.648,.022,metal,0,.16,.77,d=.057)
        ring(.35,.634,.012,black,0,.24,.38)
        separate(2.42)
        m.lathe([0,0,0],[(.34,.54),(.342,.638),(.355,.659),(.402,.647),(.483,.592),(.528,.505),(.542,.42),(.55,.28),(.56,.001)],metal,5,.28,.86,ratio=1.18,e=.91,smoothEdges=True)
        ring(.525,.509,.007,'34312d',0,.22,.73,d=.022)
        m.wheel((.548,0,0),.415,.017,'353431',6,.55,.72,ratio=1.15,e=.92)
        ring(.571,.405,.009,'afa294',0,.18,.7,d=.012)
        for k in range(-2,3):
            y=.163-.032*abs(k)
            m.tube([(.571,-y,k*.052),(.571,y,k*.052)],.011,silver,0,.26,.73)
        m.wheel((.375,-.297,.58),.077,.044,accent,0,.29,.55,axis=2)
        m.shift=v(0,0,0)
        m.R=np.eye(3);m.P=v(0,0,0)
def camera(t,portrait):
    yaw,pitch,l,tx,ty,tz,dx,bank=smooth([
      (0,.81,.19,7.85,0,0,0,.33,-.18),
      (.22,1.36,.08,4.1,1.31,-.71,0,.26,-.04),
      (.39,.73,.27,5.75,1.84,-.64,0,.26,.08),
      (.63,.3,.22,6.37,2.38,-.46,0,.22,.17),
      (.81,.89,.23,4.8,2.65,-.43,0,.21,-.12),
      (1,1.01,.12,7.9,.18,0,0,.28,-.04)],t)
    target=v(tx,ty,tz)
    if portrait:
        spread=ease((t-.22)/.28)*(1-ease((t-.71)/.22))
        l*=1.72+spread*.64;dx=0
        target[0]-=.12*spread
        bank+=.27*spread
    return target+l*v(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)),target,34.,dx,.24 if portrait else .015,ease((t-.235)/.335)*(1-ease((t-.718)/.252)),bank
