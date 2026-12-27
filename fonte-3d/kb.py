import bpy, math, random
from mathutils import Vector
D=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/'
def lin(h):
    h=h.lstrip('#'); f=lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
BLUE,MID,PALE,WHITE,NIGHT,YEL,MIST='#1E3FAE','#2C4FC4','#CFDDF8','#FFFFFF','#14192B','#F5B72E','#EEF3FE'
def reset(w,h,samples=64):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
    s.render.engine='CYCLES'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.max_bounces=8
    s.cycles.sample_clamp_indirect=6
    s.render.resolution_x=w; s.render.resolution_y=h; s.view_settings.view_transform='Khronos PBR Neutral'
    s.world=bpy.data.worlds.new('w'); return s
_m={}
def mat(c,r=.5,metal=0,emit=0,name=None,coat=0,trans=0):
    m=bpy.data.materials.new(name or c); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Transmission Weight'].default_value=trans
    if emit: b.inputs['Emission Color'].default_value=lin(c); b.inputs['Emission Strength'].default_value=emit
    return m
def texmat(img,scale,plane='XZ',r=.35,bump=.0,coat=0,off=(0,0)):
    m=bpy.data.materials.new('t'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    tc=n.new('ShaderNodeTexCoord'); sx=n.new('ShaderNodeSeparateXYZ'); cx=n.new('ShaderNodeCombineXYZ'); mp=n.new('ShaderNodeMapping'); im=n.new('ShaderNodeTexImage')
    im.image=bpy.data.images.load(D+img,check_existing=True); mp.inputs['Scale'].default_value=(scale,scale,1); mp.inputs['Location'].default_value=(*off,0)
    l.new(tc.outputs['Object'],sx.inputs[0]); l.new(sx.outputs[plane[0]],cx.inputs[0]); l.new(sx.outputs[plane[1]],cx.inputs[1])
    l.new(cx.outputs[0],mp.inputs[0]); l.new(mp.outputs[0],im.inputs[0]); l.new(im.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=r; b.inputs['Coat Weight'].default_value=coat
    return m
def fin(o,m,bevel=0,smooth=False):
    if m: o.data.materials.append(m)
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=4; b.limit_method='ANGLE'
    if smooth: 
        for p in o.data.polygons: p.use_smooth=True
    return o
import bmesh
def link(me,x,y,z,rot=(0,0,0),par=None,s=None):
    o=bpy.data.objects.new('o',me); bpy.context.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=rot
    if s:o.scale=s
    if par:o.parent=par
    return o
def mesh(build,m,smooth=True,sharp=None):
    me=bpy.data.meshes.new('m'); bm=bmesh.new(); build(bm); bm.to_mesh(me); bm.free()
    if m: me.materials.append(m)
    if smooth:
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        if sharp: me.set_sharp_from_angle(angle=sharp)
    return me
def box(w,d,h,x,y,z,m,bevel=.01,rot=(0,0,0),par=None):
    def f(bm):
        bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts: v.co.x*=w; v.co.y*=d; v.co.z*=h
        if bevel: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bevel,min(w,d,h)*.45),segments=4,profile=.5,affect='EDGES')
    return link(mesh(f,m,bool(bevel),.6),x,y,z,rot,par)
def cyl(r,h,x,y,z,m,r2=None,rot=(0,0,0),bevel=0,v=64,par=None):
    def f(bm):
        bmesh.ops.create_cone(bm,cap_ends=True,segments=v,radius1=r,radius2=r if r2 is None else r2,depth=h)
        if bevel: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle()>.9],offset=bevel,segments=4,profile=.5,affect='EDGES')
    return link(mesh(f,m,True,.9),x,y,z,rot,par)
_s={}
def sph(r,x,y,z,m,s=(1,1,1),par=None):
    k=(m.name,r<.12)
    if k not in _s: _s[k]=mesh(lambda bm:bmesh.ops.create_uvsphere(bm,u_segments=24 if k[1] else 64,v_segments=14 if k[1] else 32,radius=1),m)
    return link(_s[k],x,y,z,(0,0,0),par,(r*s[0],r*s[1],r*s[2]))
def tor(R,r,x,y,z,m,rot=(0,0,0),par=None):
    me=bpy.data.meshes.new('t'); A,B=96,20
    V=[((R+r*math.cos(j*math.tau/B))*math.cos(i*math.tau/A),(R+r*math.cos(j*math.tau/B))*math.sin(i*math.tau/A),r*math.sin(j*math.tau/B)) for i in range(A) for j in range(B)]
    F=[(i*B+j,((i+1)%A)*B+j,((i+1)%A)*B+(j+1)%B,i*B+(j+1)%B) for i in range(A) for j in range(B)]
    me.from_pydata(V,[],F); me.materials.append(m); me.polygons.foreach_set('use_smooth',[True]*len(F)); return link(me,x,y,z,rot,par)
def lathe(pts,x,y,z,m,par=None,seg=96):
    import bmesh
    me=bpy.data.meshes.new('l'); bm=bmesh.new(); vs=[bm.verts.new((r,0,h)) for r,h in pts]
    es=[bm.edges.new((a,b)) for a,b in zip(vs,vs[1:])]
    bmesh.ops.spin(bm,geom=vs+es,cent=(0,0,0),axis=(0,0,1),angle=math.tau,steps=seg,use_merge=True,use_duplicate=False)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); o.location=(x,y,z)
    if par:o.parent=par
    fin(o,m,0,True)
    if hasattr(me,'set_sharp_from_angle'): me.set_sharp_from_angle(angle=.8)
    return o
def flatc(polys,depth,x,y,z,m,rot=(math.pi/2,0,0),bevel=0,par=None):
    """polígonos 2D (o primeiro é o contorno, os outros são furos) com espessura"""
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=depth/2; c.bevel_depth=bevel; c.bevel_resolution=3
    for p in polys:
        s=c.splines.new('POLY'); s.points.add(len(p)-1); s.use_cyclic_u=True
        for i,q in enumerate(p): s.points[i].co=(q[0],q[1],0,1)
    o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=rot
    if m:c.materials.append(m)
    if par:o.parent=par
    return o
def rr(w,h,r,cx=0,cy=0,n=10):
    P=[]
    for (sx,sy,a) in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(n+1):
            t=math.radians(a+90*i/n); P.append((cx+sx*(w/2-r)+r*math.cos(t),cy+sy*(h/2-r)+r*math.sin(t)))
    return P
def pipe(pts,r,m,smooth=False,par=None,cyc=False):
    c=bpy.data.curves.new('p','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True
    if smooth:
        s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
        for b,p in zip(s.bezier_points,pts): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
    else:
        s=c.splines.new('POLY'); s.points.add(len(pts)-1)
        for b,p in zip(s.points,pts): b.co=(*p,1)
    s.use_cyclic_u=cyc; o=bpy.data.objects.new('p',c); bpy.context.collection.objects.link(o); c.materials.append(m)
    if par:o.parent=par
    return o
def text(t,size,x,y,z,m,depth=.02,rot=(math.pi/2,0,0),par=None,align='CENTER'):
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.font=bpy.data.fonts.load(D+'gab.ttf',check_existing=True); c.size=size; c.extrude=depth/2; c.align_x=align; c.align_y='CENTER'; c.bevel_depth=min(.004,depth/6)
    o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=rot; c.materials.append(m)
    if par:o.parent=par
    return o
def area(x,y,z,sx,sy,e,c='#FFFFFF',to=(0,0,0)):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=lin(c)[:3]
    o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(Vector(to)-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler(); return o
def point(x,y,z,e,c='#FFC878',r=.08):
    l=bpy.data.lights.new('p','POINT'); l.energy=e; l.color=lin(c)[:3]; l.shadow_soft_size=r
    o=bpy.data.objects.new('p',l); bpy.context.collection.objects.link(o); o.location=(x,y,z); return o
def camera(loc,to=None,lens=50,shift=(0,0),dof=None,f=4):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; c.lens=lens; c.shift_x,c.shift_y=shift
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler() if to else (math.pi/2,0,0)
    if dof: c.dof.use_dof=True; c.dof.focus_distance=dof; c.dof.aperture_fstop=f
    bpy.context.scene.camera=o; return o
def group(x=0,y=0,z=0,rz=0,rx=0,ry=0):
    o=bpy.data.objects.new('g',None); bpy.context.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(rx,ry,rz); return o
def render(path):
    s=bpy.context.scene; s.render.filepath=path; s.render.use_persistent_data=False; s.cycles.use_light_tree=True; s.cycles.adaptive_threshold=.03; bpy.ops.render.render(write_still=True)
