# Landskaber i 3D til temaerne. Brug: python land.py <navn> <ud.png> [bredde] [samples]
import bpy,math,sys,random,numpy as np
from mathutils import Matrix,Vector,Euler
W=None
def nulstil():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';return s
def stoej(X,Y,seed=0,okt=6,H=.5,ridge=False):
    "fraktal gradientstøj, 0 til 1"
    r=np.random.default_rng(seed);Z=np.zeros_like(X);a=1.;T=0
    for o in range(okt):
        G=r.random((256,256))*2*np.pi;f=2.**o;x,y=X*f+o*17.3,Y*f+o*9.1;i,j=np.floor(x).astype(int),np.floor(y).astype(int);u,v=x-i,y-j
        g=lambda a,b:np.cos(G[(i+a)%256,(j+b)%256])*(u-a)+np.sin(G[(i+a)%256,(j+b)%256])*(v-b)
        s=lambda t:t*t*t*(t*(t*6-15)+10);n=(g(0,0)*(1-s(u))+g(1,0)*s(u))*(1-s(v))+(g(0,1)*(1-s(u))+g(1,1)*s(u))*s(v)
        n=1-np.abs(n)*2.6 if ridge else n*1.4+.5
        Z+=a*n;T+=a;a*=H
    return Z/T
class Mat:
    "lille hjælper til materialer"
    def __init__(s,navn,**k):
        s.m=bpy.data.materials.new(navn);s.m.use_nodes=True;s.t=s.m.node_tree;s.b=s.t.nodes['Principled BSDF'];s.o=s.t.nodes['Material Output'];s.co=None
        for a,v in k.items():s.b.inputs[a.replace('_',' ')].default_value=(*v,1) if isinstance(v,tuple) and len(v)==3 else v
    def n(s,typ,ind={},**p):
        x=s.t.nodes.new('ShaderNode'+typ)
        for a,v in p.items():setattr(x,a,v)
        for a,v in ind.items():
            i=x.inputs[a]
            if hasattr(v,'is_output'):s.t.links.new(v,i)
            else:i.default_value=v
        return x
    def pos(s):
        if not s.co:s.co=s.n('NewGeometry')
        return s.co.outputs['Position']
    def noise(s,sc,de=8,ru=.55,vec=None,dist=0):return s.n('TexNoise',{'Vector':vec or s.pos(),'Scale':sc,'Detail':de,'Roughness':ru,'Distortion':dist}).outputs[0]
    def ramp(s,f,*st):
        x=s.n('ValToRGB',{0:f});e=x.color_ramp.elements
        while len(e)<len(st):e.new(.5)
        for q,(p,c) in zip(e,st):q.position=p;q.color=(*c,1) if len(c)==3 else c
        return x.outputs[0]
    def math(s,op,a,b=0.):return s.n('Math',{0:a,1:b},operation=op).outputs[0]
    def mix(s,f,a,b):
        x=s.n('Mix',{},data_type='RGBA')
        for i,v in((0,f),(6,a),(7,b)):
            if hasattr(v,'is_output'):s.t.links.new(v,x.inputs[i])
            else:x.inputs[i].default_value=v if i==0 else (*v,1)
        return x.outputs[2]
    def set(s,navn,v):
        i=s.b.inputs[navn]
        if hasattr(v,'is_output'):s.t.links.new(v,i)
        else:i.default_value=(*v[:3],1) if isinstance(v,tuple) else v
        return s
    def bump(s,h,st=.5,d=.1):
        x=s.n('Bump',{'Height':h,'Strength':st,'Distance':d});s.t.links.new(x.outputs[0],s.b.inputs['Normal']);return s
def taage(farve,fra,til,maks=1.,pot=1.):
    "luftperspektiv: alt langt væk går over i luftens farve"
    for m in bpy.data.materials:
        if not m.use_nodes or m.name.startswith('_'):continue
        t=m.node_tree;o=next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL')
        if not o.inputs[0].links:continue
        s=o.inputs[0].links[0].from_socket;c=t.nodes.new('ShaderNodeCameraData');r=t.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=fra;r.inputs[2].default_value=til;r.inputs[4].default_value=1
        p=t.nodes.new('ShaderNodeMath');p.operation='POWER';p.inputs[1].default_value=pot;q=t.nodes.new('ShaderNodeMath');q.operation='MULTIPLY';q.inputs[1].default_value=maks
        e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*farve,1);x=t.nodes.new('ShaderNodeMixShader');L=t.links.new
        lp=t.nodes.new('ShaderNodeLightPath');k=t.nodes.new('ShaderNodeMath');k.operation='MULTIPLY'
        L(c.outputs['View Distance'],r.inputs[0]);L(r.outputs[0],p.inputs[0]);L(p.outputs[0],q.inputs[0]);L(q.outputs[0],k.inputs[0]);L(lp.outputs['Is Camera Ray'],k.inputs[1]);L(k.outputs[0],x.inputs[0]);L(s,x.inputs[1]);L(e.outputs[0],x.inputs[2]);L(x.outputs[0],o.inputs[0])
def net(navn,v,f,m,glat=True):
    me=bpy.data.meshes.new(navn);me.from_pydata([tuple(map(float,p)) for p in v],[],f)
    if glat:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    for x in (m if isinstance(m,list) else [m]):me.materials.append(x.m if isinstance(x,Mat) else x)
    o=bpy.data.objects.new(navn,me);bpy.context.collection.objects.link(o);return o
class Terraen:
    def __init__(s,x0,x1,y0,y1,nx,ny,h,m,tæt=1.):
        # tættere net tæt på kameraet
        s.xs=np.linspace(x0,x1,nx);u=np.linspace(0,1,ny);s.ys=y0+(y1-y0)*u**tæt;s.X,s.Y=np.meshgrid(s.xs,s.ys,indexing='ij');s.Z=h(s.X,s.Y);s.h=h
        me=bpy.data.meshes.new('t');I=np.arange(nx*ny).reshape(nx,ny);F=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,4)
        me.vertices.add(nx*ny);me.vertices.foreach_set('co',np.stack([s.X,s.Y,s.Z],-1).reshape(-1).astype('f'));me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.reshape(-1).astype('i'));me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype='i'));me.update(calc_edges=True);me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(m.m)
        s.o=bpy.data.objects.new('t',me);bpy.context.collection.objects.link(s.o)
    def z(s,x,y):return float(s.h(np.array([[x]],float),np.array([[y]],float))[0,0])
def kopi(o,x,y,z,r=0,s=1,tip=(0,0)):
    k=bpy.data.objects.new(o.name,o.data);bpy.context.collection.objects.link(k);k.matrix_world=Matrix.Translation((x,y,z))@Euler((tip[0],tip[1],r)).to_matrix().to_4x4()@(Matrix.Diagonal((*s,1)) if isinstance(s,tuple) else Matrix.Scale(s,4));return k
def gem_vaek(o):o.hide_render=True;return o
def saml(L,navn):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0];bpy.ops.object.convert(target='MESH')
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.object;o.name=navn;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o.hide_render=True;return o
def roer(L,r,m,op=4):
    cu=bpy.data.curves.new('r','CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=op;sp=cu.splines.new('POLY');sp.points.add(len(L)-1);R=r if hasattr(r,'__len__') else [r]*len(L)
    for p,q,e in zip(sp.points,L,R):p.co=(*map(float,q),1);p.radius=float(e)
    sp.use_smooth=True;o=bpy.data.objects.new('r',cu);bpy.context.collection.objects.link(o);cu.materials.append(m.m);return o
def himmel(sol_h,sol_r,styrke=.12,sol=1.,støv=1.,luft=1.,typ='MULTIPLE_SCATTERING'):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;N=w.node_tree;t=N.nodes.new('ShaderNodeTexSky');t.sky_type=typ
    t.sun_elevation=math.radians(sol_h);t.sun_rotation=math.radians(sol_r);t.sun_intensity=sol;t.air_density=luft
    for a in('dust_density','aerosol_density'):
        if hasattr(t,a):setattr(t,a,støv)
    N.links.new(t.outputs[0],N.nodes['Background'].inputs[0]);N.nodes['Background'].inputs[1].default_value=styrke;return w,t
def verden(*st,styrke=1,akse='Z',skyer=None):
    "himmel som farveforløb fra horisont til top, eventuelt med skyer (farve, tæthed, skala)"
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;N=w.node_tree;b=N.nodes['Background'];b.inputs[1].default_value=styrke
    c=N.nodes.new('ShaderNodeTexCoord');s=N.nodes.new('ShaderNodeSeparateXYZ');r=N.nodes.new('ShaderNodeValToRGB');N.links.new(c.outputs['Generated'],s.inputs[0]);N.links.new(s.outputs[akse],r.inputs[0]);e=r.color_ramp.elements
    while len(e)<len(st):e.new(.5)
    for q,(p,f) in zip(e,st):q.position=p;q.color=(*f,1)
    ud=r.outputs[0]
    if skyer:
        f,t,sk=skyer;m=N.nodes.new('ShaderNodeMapping');m.inputs['Scale'].default_value=(1,1,3.4);n=N.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=sk;n.inputs['Detail'].default_value=12;n.inputs['Roughness'].default_value=.6;n.inputs['Distortion'].default_value=.3
        N.links.new(c.outputs['Generated'],m.inputs[0]);N.links.new(m.outputs[0],n.inputs[0]);k=N.nodes.new('ShaderNodeMapRange');k.inputs[1].default_value=t;k.inputs[2].default_value=t+.25;N.links.new(n.outputs[0],k.inputs[0])
        x=N.nodes.new('ShaderNodeMix');x.data_type='RGBA';N.links.new(k.outputs[0],x.inputs[0]);N.links.new(ud,x.inputs[6]);x.inputs[7].default_value=(*f,1);ud=x.outputs[2]
    N.links.new(ud,b.inputs[0]);return w
def sol(h,r,st,f=(1,.95,.88),bl=.5):
    d=bpy.data.lights.new('s','SUN');d.energy=st;d.color=f;d.angle=math.radians(bl);o=bpy.data.objects.new('s',d);bpy.context.collection.objects.link(o);o.rotation_euler=(math.radians(90-h),0,math.radians(r));return o
def lampe(p,st,f,r=.2):
    d=bpy.data.lights.new('p','POINT');d.energy=st;d.color=f;d.shadow_soft_size=r;o=bpy.data.objects.new('p',d);bpy.context.collection.objects.link(o);o.location=p;return o
def kam(p,maal,linse=35,look='AgX - Medium High Contrast',eks=0.,dof=None,blaende=2.8):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(maal)-Vector(p)).to_track_quat('-Z','Y').to_euler();c.lens=linse;c.clip_end=20000;s=bpy.context.scene;s.camera=o;s.view_settings.view_transform='AgX';s.view_settings.look=look;s.view_settings.exposure=eks
    if dof:c.dof.use_dof=True;c.dof.focus_distance=dof;c.dof.aperture_fstop=blaende
def rend(f,w=960,sa=64,h=None):
    s=bpy.context.scene;s.cycles.samples=sa;s.cycles.use_denoising=True;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.03;s.cycles.max_bounces=6;s.cycles.transparent_max_bounces=12;s.cycles.sample_clamp_indirect=6;s.render.resolution_x=w;s.render.resolution_y=h or w*9//16;s.render.image_settings.file_format='PNG';s.render.filepath=f;bpy.ops.render.render(write_still=True)
