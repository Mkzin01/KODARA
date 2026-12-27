import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from kb import *
from bpy_extras.object_utils import world_to_camera_view as w2c
view,out,W,H,S=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
s=reset(W,H,S); random.seed(4); import time; T0=time.time()
# céu em degradê, constante no topo
wn=s.world; wn.use_nodes=True; n=wn.node_tree.nodes; l=wn.node_tree.links; bg=n['Background']
tc=n.new('ShaderNodeTexCoord'); sx=n.new('ShaderNodeSeparateXYZ'); cr=n.new('ShaderNodeValToRGB'); l.new(tc.outputs['Generated'],sx.inputs[0]); l.new(sx.outputs['Z'],cr.inputs[0]); l.new(cr.outputs[0],bg.inputs[0])
e=cr.color_ramp.elements; e[0].position=0; e[0].color=lin('#93ACE8'); e[1].position=.36 if view=='d' else .2; e[1].color=lin('#2A49AE'); k=e.new(.14 if view=='d' else .09); k.color=lin('#5270C8'); bg.inputs[1].default_value=1.0
blue=mat(BLUE,.35,coat=.4); mid=mat(MID,.5); pale=mat(PALE,.6); white=mat('#F7F9FF',.55); night=mat('#10142A',.4,.3); wood=mat('#D9B98C',.5); brass=mat('#E9B44C',.25,1); warm=mat('#FFD592',.5,emit=7); green=mat('#3C64C8',.6); wallin=mat('#FFF1DA',.8)
tile=texmat('tex/tile.png',2.1,'XY',.18,coat=.6); tiley=texmat('tex/tile.png',2.1,'YZ',.18,coat=.6)
lem=mat(YEL,.35); wl=mat('#FFD592',.6,emit=1.6); wd=mat('#2E52C0',.6)
FX,GH,TH=3.4,4.35,(8.1 if view=='d' else 4.95)
# chão
g=box(60,5.4,.2,0,-2.7,-.1,texmat('tex/waves.png',.42,'XY',.28),0)
box(60,.22,.24,0,-5.5,-.11,white,.02); box(60,14,.1,0,-12.6,-.19,mat('#3E5FC4',.22),0); box(90,40,.1,0,20,-.06,mat('#5F80DA',.9),0)
# fachada
R=lambda x0,z0,x1,z1:[(x0,z0),(x0,z1),(x1,z1),(x1,z0)]
def arch(x,z0,w,h): return [(x-w/2,z0),(x-w/2,z0+h-w/2)]+[(x+w/2*math.cos(math.radians(180-a)),z0+h-w/2+w/2*math.sin(math.radians(a))) for a in range(6,180,6)]+[(x+w/2,z0+h-w/2),(x+w/2,z0)]
hol=[R(-.9,.02,.9,2.75),R(-3,.7,-1.35,2.75),R(1.35,.7,3,2.75)]+([arch(x,4.75,1.0,2.35) for x in(-2.2,0,2.2)] if view=='d' else [])
flatc([R(-FX,0,FX,TH)]+hol,.3,0,.15,0,tile)
# corpo
box(.3,9,TH,-FX+.15,4.8,TH/2,tiley,0); box(.3,9,TH,FX-.15,4.8,TH/2,tiley,0); box(FX*2,9,.2,0,4.8,TH,white,0); box(FX*2-.4,8.6,.2,0,4.7,3.75,wallin,0)
for x in(-FX+.14,FX-.14): box(.34,.12,TH,x,-.05,TH/2,white,.015) # cunhais
box(FX*2+.14,.2,.62,0,-.05,.31,blue,.015)
for z,h,d in((GH+.12,.16,.34),(GH-.02,.12,.2)) if view=='d' else (): box(FX*2+.14,d,h,0,-d/2+.05,z,white,.02)
for z,h,d in((TH-.1,.2,.5),(TH-.28,.16,.32),(TH+.1,.2,.62)): box(FX*2+.2,d,h,0,-d/2+.1,z,white,.03)
# letreiro: caixa de luz
SW,SH,SZ=5.5,.92,3.78
box(SW+.14,.2,SH+.14,0,-.1,SZ,blue,.03); lb=mat('#F4F7FF',.4,emit=.95); box(SW,.04,SH,0,-.215,SZ,lb,.01)
area(0,-.5,SZ-.52,5.4,.1,16,'#EAF0FF',(0,-1.5,0))
# caixilhos
def frame(x0,z0,x1,z1,t=.1,mull=()):
    cx=(x0+x1)/2;w=x1-x0;h=z1-z0
    box(w+2*t,.16,t,cx,-.02,z1+t/2,blue); box(t,.16,h,x0-t/2,-.02,(z0+z1)/2,blue); box(t,.16,h,x1+t/2,-.02,(z0+z1)/2,blue)
    if z0>.1: box(w+2*t+.12,.3,t,cx,-.09,z0-t/2,white)
    for q in mull: box(.045,.07,h,q,.08,(z0+z1)/2,blue,.005)
    if mull: box(w,.07,.045,cx,.08,z1-.48,blue,.005)
frame(-.9,0,.9,2.75); frame(-3,.7,-1.35,2.75,mull=(-2.175,)); frame(1.35,.7,3,2.75,mull=(2.175,))
gl=bpy.data.materials.new('gl'); gl.use_nodes=True; gn=gl.node_tree.nodes; gk=gl.node_tree.links; gn.remove(gn['Principled BSDF'])
mx=gn.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.07; tr=gn.new('ShaderNodeBsdfTransparent'); gs=gn.new('ShaderNodeBsdfGlossy'); gs.inputs['Roughness'].default_value=.02
gk.new(tr.outputs[0],mx.inputs[1]); gk.new(gs.outputs[0],mx.inputs[2]); gk.new(mx.outputs[0],gn['Material Output'].inputs[0])
for x in(-2.175,2.175): box(1.65,.01,2.05,x,.1,1.72,gl,0)
# portas abertas para dentro
for sd in(-1,1):
    p=group(.9*sd,.12,0,rz=sd*-math.radians(82)); c=-.44*sd
    box(.88,.07,.55,c,0,.3,blue,.012,par=p); box(.88,.07,.12,c,0,2.66,blue,.012,par=p)
    for q in(-.39,.39): box(.1,.07,2.7,c+q,0,1.36,blue,.012,par=p)
    box(.7,.01,2.1,c,0,1.6,gl,0,par=p); pipe([(c-.33*sd,-.09,1.0),(c-.33*sd,-.09,1.5)],.018,brass,par=p)
# toldos às riscas com recorte
def awn(x0,x1,z=2.98,dep=1.0,dz=.42):
    N=max(5,round((x1-x0)/.2)); N+=1-N%2; w=(x1-x0)/N
    for i in range(N):
        m=blue if i%2==0 else white; a=x0+i*w; me=bpy.data.meshes.new('a'); V=[(a,-.05,z),(a+w,-.05,z),(a+w,-dep,z-dz),(a,-dep,z-dz)]
        F=[(0,1,2,3)]; b=4; K=10
        V+=[(a+w*j/K,-dep,z-dz-.13-.055*math.sin(math.pi*j/K)) for j in range(K+1)]; F.append((3,2)+tuple(range(b+K,b-1,-1)))
        me.from_pydata(V,[],F); o=bpy.data.objects.new('a',me); bpy.context.collection.objects.link(o); o.data.materials.append(m); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.012
awn(-3.16,-1.19); awn(1.19,3.16)
# interior
fl=texmat('tex/floor.png',.9,'XY',.25)
box(6.4,8.6,.06,0,4.6,.0,fl,0); box(6.4,.1,3.8,0,8.8,1.85,texmat('tex/tileb.png',1.4,'XZ',.3),0)
for x in(-3.05,3.05): box(.06,8.6,3.8,x,4.6,1.85,wallin,0)
random.seed(8)
def shelf(x,y,rot,w):
    p=group(x,y,0,rz=rot)
    for z in(.55,1.15,1.75,2.35):
        box(w,.32,.045,0,0,z,wood,.005,par=p); q=-w/2+.14
        while q<w/2-.12:
            t=random.random(); c=random.choice([blue,mid,white,pale,brass]); hh=.16+random.random()*.24
            if t<.4: cyl(.06+random.random()*.03,hh,q,0,z+.025+hh/2,c,r2=.045,bevel=.01,v=32,par=p)
            elif t<.75: box(.12+random.random()*.06,.18,hh,q,0,z+.025+hh/2,c,.01,par=p)
            else: sph(.09,q,0,z+.11,c,par=p)
            q+=.2+random.random()*.09
    for a in(-w/2,w/2): box(.045,.34,2.4,a,0,1.25,wood,.005,par=p)
shelf(-1.9,8.4,0,2.2); shelf(1.9,8.4,0,2.2); shelf(-2.82,4.6,math.pi/2,3.4); shelf(2.82,4.6,math.pi/2,3.4)
box(2.3,.7,.95,.1,6.1,.48,blue,.02); box(2.5,.85,.07,.1,6.1,.99,wood,.015); cyl(.1,.26,-.7,6,1.16,white,r2=.07,bevel=.01); 
lem_=lem
def bush(x,y,z,r,m1,lem=0):
    for i in range(70):
        t=i*2.39996; h=1-2*(i+.5)/70; q=math.sqrt(1-h*h); o=sph(r*.27,x+math.cos(t)*q*r*.88,y+math.sin(t)*q*r*.88,z+h*r*.88,m1,(1,1,.75))
    sph(r*.86,x,y,z,m1)
    for i in range(lem):
        t=i*2.1+.4; h=random.uniform(-.6,.8); q=math.sqrt(1-h*h); sph(r*.13,x+math.cos(t)*q*r*1.06,y-abs(math.sin(t))*q*r*1.06,z+h*r*1.02,lem_,(1,1,1.2))
# montras: mesas com peças
for sx_ in(-1,1):
    x=2.175*sx_; box(1.5,.7,.1,x,.62,.66,wood,.01)
    cyl(.13,.42,x-.45,.55,.92,white,r2=.08,bevel=.02); sph(.17,x-.45,.55,1.27,green); box(.34,.3,.3,x,.5,.86,blue,.02); box(.26,.24,.22,x,.5,1.12,pale,.02)
    lathe([(0,0),(.11,0),(.16,.14),(.09,.34),(.06,.42),(.075,.46)],x+.45,.55,.71,mat(YEL,.3,coat=.5))
    for q in(-.4,.4):
        cyl(.004,.7,x+q,.8,3.05,night,v=8); lathe([(.02,.16),(.05,.15),(.17,0),(.165,0),(.04,.14)],x+q,.8,2.35,brass); sph(.055,x+q,.8,2.37,warm); point(x+q,.8,2.25,16)
for y in(2.2,4.4,6.4):
    for x in(-.95,.95): cyl(.004,.9,x,y,3.2,night,v=8); sph(.15,x,y,2.65,warm); point(x,y,2.4,42,r=.15)
area(0,3.6,3.5,4.5,6,150,'#FFD9A0',(0,3.6,0))
# candeeiro amarelo sobre a porta: a bola da marca
cyl(.008,.3,0,-.35,3.05,night,v=8); sph(.15,0,-.35,2.78,mat(YEL,.4,emit=3.2)); point(0,-.62,2.62,22,'#FFC45A',.12)
# andar de cima
for i,x in enumerate((-2.2,0,2.2) if view=='d' else ()):
    a=arch(x,4.75,1.0,2.35); o=arch(x,4.7,1.26,2.53); flatc([o,a],.1,0,-.04,0,white,bevel=.01)
    lit=i!=2; flatc([a],.02,0,.27,0,mat('#FFCF85',.6,emit=1.5) if lit else mat('#2A4AB5',.12,coat=1))
    for q in(-.47,0,.47): box(.06,.06,2.0,x+q,.16,5.7,white,.008)
    for z in(5.4,6.1): box(1,.05,.04,x,.16,z,white,.004)
    if lit:
        for sd in(-1,1): box(.24,.02,2.1,x+sd*.36,.22,5.75,mat('#FFF0D2',.9,emit=.5),.01)
    box(1.55,.56,.1,x,-.28,4.62,white,.02)
    for j in range(13): cyl(.011,.82,x-.72+j*.12,-.52,5.08,night,v=10)
    for q in(-.72,.72):
        for y in(-.4,-.27,-.13): cyl(.011,.82,x+q,y,5.08,night,v=10)
    pipe([(x-.72,-.02,5.5),(x-.72,-.52,5.5),(x+.72,-.52,5.5),(x+.72,-.02,5.5)],.02,night); pipe([(x-.72,-.02,4.74),(x-.72,-.52,4.74),(x+.72,-.52,4.74),(x+.72,-.02,4.74)],.014,night)
    if i!=1: bush(x-.4,-.36,4.92,.17,green,3)
# vasos com limoeiros
for x in(-1.12,1.12):
    lathe([(0,0),(.17,0),(.25,.42),(.27,.42),(.27,.48),(.22,.48),(.2,.4),(0,.4)],x,-.62,0,white); cyl(.022,.5,x,-.62,.62,wood,v=12); bush(x,-.62,1.02,.3,green,9)
# bicicleta
b=group(2.45,-.42,.36,rx=math.radians(6)); W_=.35
for x in(-.55,.55):
    tor(W_,.02,x,0,0,night,(math.pi/2,0,0),b); tor(W_-.025,.009,x,0,0,brass,(math.pi/2,0,0),b); cyl(.03,.07,x,0,0,brass,rot=(math.pi/2,0,0),v=20,par=b)
    for i in range(12): t=i*math.pi/6; pipe([(x,0,0),(x+W_*math.cos(t)*.96,0,W_*math.sin(t)*.96)],.0022,white,par=b)
yb=mat(YEL,.3,coat=.7)
for a,c in(((-.55,0),(-.06,-.02)),((-.06,-.02),(-.19,.5)),((-.17,.44),(.38,.47)),((.4,.38),(-.06,-.02)),((-.55,0),(-.17,.44)),((.55,0),(.36,.6))): pipe([(a[0],0,a[1]),(c[0],0,c[1])],.018,yb,par=b)
pipe([(-.19,0,.48),(-.21,0,.6)],.011,night,par=b); sph(.1,-.22,0,.63,night,(1.3,.7,.35),b); pipe([(.36,0,.6),(.42,0,.66),(.36,-.2,.67),(.26,-.23,.64)],.012,night,True,par=b); pipe([(.42,0,.66),(.36,.2,.67),(.26,.23,.64)],.012,night,True,par=b)
box(.32,.26,.2,.62,0,.5,wood,.03,par=b); tor(.09,.008,-.06,0,-.02,brass,(math.pi/2,0,0),b)
# cavalete
c=group(-2.15,-1.15,0,rz=.22)
for sd in(-1,1): box(.62,.035,.98,0,sd*.14,.5,blue,.015,(sd*.27,0,0),c)
box(.52,.012,.8,0,-.168,.52,mat('#F4F7FF',.6),.004,(-.27,0,0),c)
text('Aberto',.15,0,-.187,.6,blue,.006,(math.pi/2-.27,0,0),c); pipe([(-.12,-.2,.42),(.12,-.2,.42)],.012,yb,par=c)
# cidade ao fundo
random.seed(11); x=-46
while x<40:
    w=random.uniform(2.4,4.2); h=random.uniform(2.2,4.6); y=random.uniform(26,33); tone=random.choice(['#3E63CE','#4A70D8','#5C80E0'])
    if not(-3<x<6):
        m=mat(tone,.9); box(w,3,h,x,y,h/2,m,0); flatc([[(-w/2-.1,0),(w/2+.1,0),(0,w*.28)]],3.1,x,y,h,mat('#2E52C0',.9))
        for i in range(int(w/.9)):
            for j in range(int(h/1.3)):
                lit=random.random()<.32; box(.36,.05,.6,x-w/2+.6+i*.9,y-1.52,.9+j*1.25,wl if lit else wd,0)
    x+=w+random.uniform(-.2,.5)
# luz
area(-9,-11,11,9,9,1500,'#F3F6EE',(0,0,2)); area(6,-14,5,10,5,420,'#F3F6EE',(0,0,3))
if view=='d': cam=camera((-3.3,-13.2,1.75),lens=33,shift=(0,.05))
else: cam=camera((0,-15.5,1.75),lens=73,shift=(0,.085))
if view=='m': s.camera.data.sensor_fit='HORIZONTAL'
bpy.context.view_layer.update(); print('SIGN build',round(time.time()-T0,1),len(bpy.data.objects))
a=w2c(s,cam,Vector((-SW/2,-.24,SZ+SH/2))); c=w2c(s,cam,Vector((SW/2,-.24,SZ-SH/2))); print('SIGN left %.3f top %.3f w %.3f h %.3f'%(a.x*100,(1-a.y)*100,(c.x-a.x)*100,(a.y-c.y)*100))
render(out)
