import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from kb import *
kind,out,W,H,S=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
s=reset(W,H,S); random.seed(3)
BG={'restaurante':BLUE,'cabeleireiro':PALE,'oficina':'#1B2340','loja':YEL,'clinica':'#DCE7FC','obras':MID,'marca':'#DCE7FC','google':'#DCE7FC','web':'#DCE7FC'}[kind]
s.world.use_nodes=True; s.world.node_tree.nodes['Background'].inputs[0].default_value=lin('#FFFFFF'); s.world.node_tree.nodes['Background'].inputs[1].default_value=.62
# ciclorama
b=mat(BG,.75); K=[(-14,0)]+[(3+2.4*math.sin(math.radians(a)),2.4-2.4*math.cos(math.radians(a))) for a in range(0,91,6)]+[(5.4,14)]
V=[(x,y,z) for y,z in K for x in(-20,20)]; me=bpy.data.meshes.new('c'); me.from_pydata(V,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(K)-1)]); me.materials.append(b)
for p in me.polygons:p.use_smooth=True
link(me,0,0,0)
blue=mat(BLUE,.35,coat=.5); mid=mat(MID,.45,coat=.3); pale=mat(PALE,.5,coat=.2); white=mat('#FAFBFF',.35,coat=.4); night=mat('#151A30',.45); yel=mat(YEL,.38,coat=.4); brass=mat('#E9B44C',.22,1); steel=mat('#C9D3E8',.22,1); wood=mat('#DDBB8C',.5); rub=mat('#15182A',.75); leaf=mat('#3A62C8',.55)
gl=mat('#EAF2FF',.02,trans=1)
def plinth(r,h,x,y,m): return cyl(r,h,x,y,h/2,m,bevel=.03,v=128)
def lathe2(p,x,y,z,m,**k): return lathe(p,x,y,z,m,**k)
def plate(x,y,z,r,m,rim=None):
    lathe([(0,.012),(r*.62,.012),(r*.7,.03),(r,.09),(r*1.005,.1),(r*.99,.108),(r*.69,.05),(r*.6,.032),(0,.032)],x,y,z,m)
    if rim: tor(r*.985,.012,x,y,z+.102,rim)
def lemon(x,y,z,r=.17,rot=0):
    g=group(x,y,z,rz=rot); sph(r,0,0,0,yel,(1.28,1,1),g); sph(r*.3,r*1.2,0,0,yel,(1.2,.8,.8),g); return g
def plant(x,y,z,n=11,h=1.0,m=None):
    for i in range(n):
        t=i*2.39996; q=.35+.5*(i/n); P=[(-.0,0),(.09,.25),(.1,.5),(.05,.85),(0,1)]; pol=[(a,c) for a,c in P]+[(-a,c) for a,c in reversed(P[1:-1])]
        flatc([pol],.012,x,y,z,m or leaf,rot=(math.pi/2+ (0 if i==0 else -q*.9),0,t),bevel=.004).scale=(h*.9,h*(1-.35*i/n),1)
if kind=='restaurante':
    flatc([rr(1.9,2.5,.94,0,0,24)],.12,1.35,2.2,1.32,texmat('tex/tile.png',1.5,'XY',.15,coat=.8),bevel=.02)
    plinth(1.05,.32,1.15,.55,white); plinth(.55,.16,-.15,-.35,mat(PALE,.4,coat=.3))
    plate(1.15,.4,.32,.78,white,blue); plate(1.15,.4,.4,.56,pale,blue)
    lathe([(0,.0),(.2,0),(.34,.1),(.42,.27),(.43,.29),(.41,.29),(.32,.12),(.18,.03),(0,.03)],1.15,.4,.5,blue)
    for q in((1.02,.34,.74,.3),(1.32,.36,.74,2),(1.16,.56,.76,4),(1.16,.3,.96,1.2)): lemon(*q[:3],.15,q[3])
    lathe([(0,0),(.17,0),(.19,.03),(.19,.62),(.17,.72),(.07,.9),(.06,1.18),(.075,1.2),(.075,1.24),(.05,1.24)],2.15,.55,.0,mat('#1B3796',.08,coat=1)); cyl(.05,.14,2.15,.55,1.28,wood,bevel=.01)
    lathe([(0,0),(.15,0),(.15,.012),(.02,.03),(.018,.33),(.09,.4),(.17,.55),(.16,.78),(.153,.78),(.16,.55),(.08,.41),(0,.39)],-.15,-.35,.16,gl); lathe([(0,.0),(.075,.01),(.148,.14),(.148,.2),(0,.2)],-.15,-.35,.565,mat(YEL,.05,coat=1))
    lemon(.62,-.62,.16,.16,.7)
elif kind=='cabeleireiro':
    plinth(1.0,.3,1.0,.6,blue); plinth(.5,.7,2.25,.75,white); plinth(.42,.16,-.05,-.1,yel)
    tor(.82,.05,1.0,1.0,1.45,brass,(math.pi/2,0,0)); cyl(.8,.03,1.0,1.02,1.45,mat('#E4ECFF',.03,1),rot=(math.pi/2,0,0),v=128); cyl(.05,.35,1.0,1.02,.47,brass); cyl(.3,.04,1.0,1.0,.32,brass,bevel=.01)
    # poste de barbeiro
    sm=bpy.data.materials.new('st'); sm.use_nodes=True; n=sm.node_tree.nodes; l=sm.node_tree.links; tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); at=n.new('ShaderNodeMath'); at.operation='ARCTAN2'
    m1=n.new('ShaderNodeMath'); m1.operation='MULTIPLY_ADD'; m1.inputs[1].default_value=2/math.tau; ad=n.new('ShaderNodeMath'); ad.operation='MULTIPLY'; ad.inputs[1].default_value=2.6; fr=n.new('ShaderNodeMath'); fr.operation='FRACT'; rp=n.new('ShaderNodeValToRGB'); rp.color_ramp.interpolation='CONSTANT'
    l.new(tc.outputs['Object'],sp.inputs[0]); l.new(sp.outputs['Y'],at.inputs[0]); l.new(sp.outputs['X'],at.inputs[1]); l.new(at.outputs[0],m1.inputs[0]); l.new(sp.outputs['Z'],ad.inputs[0]); l.new(ad.outputs[0],m1.inputs[2]); l.new(m1.outputs[0],fr.inputs[0]); l.new(fr.outputs[0],rp.inputs[0])
    e=rp.color_ramp.elements; e[0].color=lin('#FFFFFF'); e[1].position=.34; e[1].color=lin(BLUE); q=e.new(.67); q.color=lin('#FFFFFF'); q=e.new(.8); q.color=lin(YEL); l.new(rp.outputs[0],n['Principled BSDF'].inputs['Base Color']); n['Principled BSDF'].inputs['Roughness'].default_value=.2; n['Principled BSDF'].inputs['Coat Weight'].default_value=1
    cyl(.2,.95,2.25,.75,1.33,sm); 
    for z in(.8,1.86): cyl(.25,.14,2.25,.75,z,brass,bevel=.03)
    sph(.17,2.25,.75,2.03,white)
    # frascos, pente e tesoura
    lathe([(0,0),(.17,0),(.19,.02),(.19,.4),(.16,.47),(.07,.5),(.07,.56),(0,.56)],.5,.2,.3,white); cyl(.045,.12,.5,.2,.9,night); box(.2,.09,.07,.45,.2,.98,night,.02)
    lathe([(0,0),(.2,0),(.21,.02),(.21,.2),(.2,.22),(0,.22)],1.42,.12,.3,yel); lathe([(0,0),(.215,0),(.215,.08),(.2,.1),(0,.1)],1.42,.12,.52,white)
    teeth=[(-.5,.0),(-.5,.2),(.5,.2),(.5,0)]; P=[(-.5,.22)]
    for i in range(24): a=-.5+i/24; P+=[(a,0),(a+.021,0),(a+.021,.13),(a+1/24,.13)]
    P+=[(.5,0),(.5,.22)]; flatc([P],.035,.35,-.75,.03,night,rot=(0,0,.35),bevel=.005)
    sc=group(1.55,-.72,.03,rz=-.5)
    for sd in(-1,1):
        a=group(0,0,.012*sd,rz=sd*.2,); a.parent=sc; flatc([[(-.04,-.1),(.04,-.1),(.045,.1),(.0,.72),(-.03,.1)]],.018,0,0,0,steel,rot=(0,0,0),bevel=.004,par=a); tor(.13,.028,.03*sd,-.3,0,blue,par=a); box(.05,.14,.03,0,-.14,0,blue,.012,par=a)
    cyl(.035,.05,0,0,.01,brass,par=sc)
elif kind=='oficina':
    def wheel(x,y,z,rot,R=.82):
        g=group(x,y,z,rz=rot[2],rx=rot[0],ry=rot[1]); w=.46
        P=[(R*.66,-w/2),(R*.8,-w/2-.02),(R*.95,-w/2+.03),(R,-w/2+.1)]
        for i in range(4):
            z0=-w/2+.13+i*.075; P+=[(R,z0),(R,z0+.035),(R-.035,z0+.04),(R-.035,z0+.07)]
        P+=[(R,w/2-.1),(R*.95,w/2-.03),(R*.8,w/2+.02),(R*.66,w/2),(R*.66,-w/2)]; lathe(P,0,0,0,rub,par=g,seg=128)
        lathe([(R*.66,-w/2+.02),(R*.67,w/2-.0),(R*.64,w/2+.012),(R*.6,w/2-.03),(R*.58,w/2-.16),(R*.58,-w/2+.02)],0,0,0,steel,par=g,seg=128)
        for i in range(5):
            t=group(0,0,w/2-.1,rz=i*math.tau/5); t.parent=g; flatc([[(-.12,.06),(.12,.06),(.075,R*.6),(-.075,R*.6)],[(-.03,.2),(.03,.2),(.018,R*.5),(-.018,R*.5)]],.07,0,0,0,steel,rot=(0,0,0),bevel=.012,par=t); cyl(.022,.05,0,.11,.05,night,v=6,par=t)
        cyl(.15,.12,0,0,w/2-.1,steel,bevel=.02,par=g); cyl(.07,.03,0,0,w/2-.03,yel,bevel=.008,par=g); cyl(R*.45,.03,0,0,w/2-.22,mat('#8F9BB8',.35,1),par=g)
        c=box(.16,.3,.1,.32,.0,w/2-.2,yel,.02,par=g); return g
    plinth(1.12,.24,1.25,.7,blue); wheel(1.25,.7,1.06,(math.pi/2,0,-.42)); 
    wheel(2.3,2.3,.24,(0,0,.3)); wheel(2.3,2.3,.74,(0,0,1))
    tb=group(-.1,.25,0,rz=.22); box(1.0,.5,.42,0,0,.22,yel,.03,par=tb); box(1.04,.54,.09,0,0,.47,night,.02,par=tb); pipe([(-.28,0,.5),(-.28,0,.68),(.28,0,.68),(.28,0,.5)],.03,night,par=tb)
    for x in(-.32,.32): box(.1,.03,.13,x,-.27,.42,steel,.01,par=tb)
    def wr(x,y,rz,L,m):
        P=[]; 
        for a in range(35,326,12): P.append((L/2+.02+.13*math.cos(math.radians(a)),.13*math.sin(math.radians(a))))
        P+=[(L/2+.02,-.055),(L/2-.02,-.05),(L/2-.02,.05),(L/2+.02,.055)]; g=group(x,y,.035,rz=rz); flatc([P],.045,0,0,0,m,rot=(0,0,0),bevel=.008,par=g); flatc([rr(L,.085,.03)],.035,0,0,0,m,rot=(0,0,0),bevel=.008,par=g); tor(.1,.036,-L/2-.06,0,0,m,par=g)
    wr(.55,-.72,.25,.85,steel); wr(1.55,-.85,-.35,.65,steel)
elif kind=='loja':
    plinth(.8,.3,1.05,.7,white); plinth(.5,.75,2.15,.9,blue); plinth(.4,.15,.05,.0,pale)
    def bag(x,y,z,w,h,d,m,ic,rz):
        g=group(x,y,z,rz=rz); box(w,d,h,0,0,h/2,m,.012,par=g); box(w-.04,d-.04,.02,0,0,h-.004,night,0,par=g)
        for sd in(-1,1): pipe([(-w*.22,sd*d*.48,h-.05),(-w*.2,sd*d*.48,h+.2),(0,sd*d*.48,h+.3),(w*.2,sd*d*.48,h+.2),(w*.22,sd*d*.48,h-.05)],.016,ic,True,par=g)
        P=[(.2*w*math.cos(math.radians(a)),-.2*w*math.sin(math.radians(a))) for a in range(0,181,10)]; pipe([(a,-d/2-.004,h*.48+c) for a,c in P],.022,ic,par=g)
    bag(1.05,.75,.3,.95,1.2,.42,blue,white,.12); bag(.12,.05,.15,.6,.72,.3,white,blue,-.2); bag(1.9,-.15,0,.62,.78,.3,night,yel,-.25)
    box(.62,.62,.42,2.15,.9,.965,white,.015,(0,0,.3)); 
    g=group(2.15,.9,1.18,rz=.3); box(.66,.66,.1,0,0,0,pale,.012,par=g); box(.09,.665,.105,0,0,0,blue,.003,par=g); box(.665,.09,.105,0,0,0,blue,.003,par=g)
    for sd in(-1,1): pipe([(0,0,.05),(sd*.14,.02,.17),(sd*.23,.0,.12),(0,0,.05)],.024,blue,True,par=g)
    box(.44,.44,.3,.95,-.75,.15,blue,.015,(0,0,.5)); g=group(.95,-.75,.33,rz=.5); box(.48,.48,.08,0,0,0,white,.012,par=g); box(.07,.485,.085,0,0,0,yel,.003,par=g)
elif kind=='clinica':
    plinth(1.0,.28,1.15,.7,white); plinth(.42,.6,2.3,.9,blue); plinth(.4,.14,-.05,.05,pale)
    a,q=.22,.62; X=[(a,a),(a,q),(-a,q),(-a,a),(-q,a),(-q,-a),(-a,-a),(-a,-q),(a,-q),(a,-a),(q,-a),(q,a)]
    flatc([X],.26,1.15,.75,1.0,blue,rot=(math.pi/2,0,.0),bevel=.07)
    tor(.98,.035,1.15,1.0,1.1,brass,(math.pi/2,0,0))
    lathe([(0,0),(.2,0),(.28,.38),(.26,.4),(.24,.36),(0,.36)],2.3,.9,.6,white); plant(2.3,.9,.95,13,1.0,leaf)
    H_=[]
    for i in range(80):
        t=i/80*math.tau; H_.append((.026*16*math.sin(t)**3,.026*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))))
    flatc([H_],.16,-.05,.05,.6,yel,bevel=.012)
    def pill(x,y,rz,m1,m2):
        g=group(x,y,.11,rz=rz); 
        for sd,m in((-1,m1),(1,m2)): cyl(.11,.17,sd*.085,0,0,m,rot=(0,math.pi/2,0),par=g); sph(.11,sd*.17,0,0,m,par=g)
    pill(.75,-.7,.5,white,blue); pill(1.35,-.55,-.3,yel,white); cyl(.14,.06,1.85,-.45,.03,white,bevel=.02); cyl(.14,.06,2.1,-.7,.03,blue,bevel=.02)
elif kind=='obras':
    # casa, escada, lata e rolo
    plinth(1.15,.24,1.25,.8,white); g=group(1.2,.95,.24,rz=.3); box(1.15,.9,.95,0,0,.475,pale,.012,par=g); flatc([[(-.72,0),(.72,0),(0,.62)]],1.05,0,0,.95,blue,bevel=.015,par=g)
    box(.26,.03,.52,0,-.455,.27,yel,.01,par=g)
    for x in(-.36,.36): box(.24,.03,.28,x,-.455,.58,white,.01,par=g); box(.17,.035,.21,x,-.456,.58,blue,.005,par=g)
    box(.16,.16,.42,.36,.1,1.42,white,.01,par=g)
    L=group(2.32,1.0,0,rz=-.35)
    for sd in(-1,1):
        for x in(-.26,.26): pipe([(x*1.15,sd*.42,0),(x*.75,sd*.03,1.75)],.028,yel,par=L)
    for i in range(5): z=.3+i*.32; q=(1.75-z)/1.75; box(.52+.06*q,.12,.035,0,-.03-.39*q,z,wood,.008,par=L)
    box(.46,.2,.05,0,0,1.77,yel,.015,par=L)
    lathe([(0,0),(.27,0),(.28,.02),(.28,.52),(.3,.53),(.3,.56),(.26,.56),(.25,.5),(0,.5)],.0,.05,0,steel); lathe([(.283,.1),(.284,.1),(.284,.42),(.283,.42)],0,.05,0,yel); cyl(.25,.02,0,.05,.5,yel); tor(.27,.008,0,-.02,.3,steel,(.4,0,0))
    g=group(1.0,-.78,.1,rz=.3); cyl(.1,.5,0,0,0,yel,rot=(0,math.pi/2,0),bevel=.02,par=g); pipe([(.27,0,0),(.34,0,0),(.34,-.2,0),(0,-.24,0),(0,-.4,-.02)],.012,steel,par=g); pipe([(0,-.38,-.02),(0,-.75,-.05)],.036,blue,par=g)
    for i,m in enumerate((white,pale,yel,blue)): box(.16,.6,.008,1.95+i*.05,-.72+i*.02,.01+i*.008,m,.002,(0,0,-.5+i*.24))
elif kind=='marca':
    import subprocess,json
    pol=json.load(open(D+'k.json')); m=min(q[0] for q in pol); k=lambda sz:[[( (p[0]-48)/84*sz,-(p[1]-50)/84*sz) for p in pol]]
    pol=[(p[0],p[1]) for p in pol]
    plinth(.95,.3,1.0,.8,white); flatc(k(1.35),.3,1.0,.8,1.0,blue,bevel=.02)
    def card(x,y,z,rz,m,mk,w=1.0,h=.6,tilt=0): 
        g=group(x,y,z,rz=rz,rx=tilt); flatc([rr(w,h,.04)],.018,0,0,0,m,rot=(0,0,0),bevel=.003,par=g); flatc(k(h*.42),.006,0,0,.014,mk,rot=(0,0,0),par=g); return g
    card(-.35,-.55,.02,.3,blue,white); card(.1,-.72,.055,.12,white,blue); card(1.55,-.7,.02,-.25,night,yel)
    lathe([(0,0),(.2,0),(.22,.02),(.25,.5),(.24,.5),(.2,.04),(0,.04)],2.25,.35,0,white); tor(.14,.03,2.5,.35,.27,white,(math.pi/2,0,0)); 
    flatc(k(.22),.012,2.25,.115,.27,blue); cyl(.235,.01,2.25,.35,.44,mat('#4A2B18',.2))
    for i,(c) in enumerate((BLUE,PALE,YEL,NIGHT)): sph(.17,-.55+i*.0,.7-i*0,.17,mat(c,.35,coat=.5)) if i==0 else sph(.17,-.55+i*.38 if i<2 else (.0 if i==2 else 1.95),.7 if i<2 else (.25 if i==2 else 1.5),.17,mat(c,.35,coat=.5))
elif kind=='google':
    g=group(1.05,.35,0,rz=.38); box(3.0,2.5,.22,0,0,.11,white,.05,par=g); 
    st=mat('#FFFFFF',.7); gr=mat('#C3D4F8',.7); box(2.86,2.36,.02,0,0,.225,gr,.005,par=g)
    for x in(-.55,.62): box(.2,2.36,.012,x,0,.238,st,0,par=g)
    for y in(-.42,.5): box(2.86,.2,.012,0,y,.24,st,0,par=g)
    random.seed(5)
    for cx,w in((-1.04,.72),(.035,.9),(1.07,.62)):
        for cy,d in((-.82,.52),(.04,.6),(.87,.46)):
            if abs(cx)<.1 and abs(cy)<.1: continue
            for a in(-1,1):
                hh=random.uniform(.16,.5); box(w*.42,d*.82,hh,cx+a*w*.24,cy,.24+hh/2,random.choice([white,pale,mid,white]),.015,par=g)
    pg=group(.035,.04,.26,rz=-.38); pg.parent=g
    lathe([(0,0)]+[(.41*math.sin(math.pi/2*u)**1.05,.95*u) for u in [i/16 for i in range(1,17)]]+[(.41*math.cos(math.radians(a)),.95+.41*math.sin(math.radians(a))) for a in range(6,91,6)],0,0,0,blue,par=pg,seg=128); cyl(.2,.1,0,-.37,.96,white,rot=(math.pi/2-.1,0,0),bevel=.03,par=pg); cyl(.42,.012,0,0,.0,yel,par=pg)
    for x,y in((-.55,-.95),(.62,.95)): sph(.08,x,y,.32,yel,par=g)
elif kind=='web':
    def scr(img,w,h,x,y,z,rx,par):
        me=bpy.data.meshes.new('s'); me.from_pydata([(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[],[(0,1,2,3)]); u=me.uv_layers.new()
        for i,q in enumerate(((0,0),(1,0),(1,1),(0,1))): u.data[i].uv=q
        m=bpy.data.materials.new('s'); m.use_nodes=True; n=m.node_tree.nodes; im=n.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(D+img); p=n['Principled BSDF']; p.inputs['Base Color'].default_value=(0,0,0,1); p.inputs['Roughness'].default_value=.25; m.node_tree.links.new(im.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.95; me.materials.append(m); return link(me,x,y,z,(rx,0,0),par)
    g=group(.95,.45,0,rz=.2); box(2.5,1.6,.07,0,-.1,.035,steel,.03,par=g); box(2.2,.72,.01,0,.16,.071,night,.004,par=g); box(.7,.42,.004,0,-.6,.072,mat('#AEBBD6',.3,.8),.001,par=g)
    for i in range(12):
        for j in range(4): box(.15,.13,.016,-.99+i*.18,-.1+j*.17,.08,mat('#232A48',.5),.012,par=g)
    q=group(0,.68,.08,rx=-math.radians(14)); q.parent=g; box(2.5,.05,1.62,0,0,.82,night,.03,par=q); scr('scr_d.png',2.38,1.4875,0,-.027,.83,math.pi/2,q)
    p=group(2.35,-.42,0,rz=-.22,rx=-.2); flatc([rr(.66,1.36,.1)],.07,0,0,.69,night,bevel=.012,par=p); scr('scr_m.png',.6,1.29,0,-.05,.69,math.pi/2,p); box(.6,.4,.05,0,.18,.03,blue,.02,par=p)
    sph(.16,-.62,-.5,.16,yel)
area(-4.5,-4.5,6,3.5,3.5,430,'#FFFFFF',(1,.3,.6)); area(5.5,-2,3.5,1.5,4,130,'#FFF1D8',(1.2,.3,.8)); area(0,-7,2.2,8,1.5,60,'#E8EFFF',(1,0,.8))
sq=len(sys.argv)>6
if sq: camera((1.05,-9,3.3),(1.0,.2,.82),lens=70 if kind=='marca' else 66)
else: camera((-.35,-9,2.5),(-.35,.2,1.02),lens=54)
render(out)
