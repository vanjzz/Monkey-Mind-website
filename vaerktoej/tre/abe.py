# Bygger klubbens abe i 3D: krop af bløde former, pels strå for strå, krone og solbriller.
import bpy,math,sys,numpy as np
from mathutils import Matrix,Vector,Euler
from skimage.measure import marching_cubes
V=lambda *a:np.array(a,float)
def kapsel(P,a,b,ra,rb):
    ab=b-a;t=np.clip(((P-a)@ab)/max(1e-9,ab@ab),0,1);return np.linalg.norm(P-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t)
def ellip(P,c,r,M=None):
    Q=P-c
    if M is not None:Q=Q@M
    k0=np.linalg.norm(Q/r,axis=-1);k1=np.linalg.norm(Q/(np.array(r)**2),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def mesh(navn,f,lo,hi,d,mat):
    lo,hi=np.array(lo),np.array(hi);n=np.ceil((hi-lo)/d).astype(int)+1
    ax=[lo[i]+np.arange(n[i])*d for i in range(3)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
    D=np.empty(n)
    for i in range(0,n[0],8):D[i:i+8]=f(G[i:i+8])
    v,F,nn,_=marching_cubes(D,0,spacing=(d,d,d));v+=lo
    me=bpy.data.meshes.new(navn);me.from_pydata(v.tolist(),[],F.tolist());me.validate()
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new(navn,me);bpy.context.collection.objects.link(o)
    me.materials.append(mat);return o,v,F
def mat(navn,**k):
    m=bpy.data.materials.new(navn);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m
def hud(navn,farve,ru=.42):
    m=mat(navn,Base_Color=(*farve,1),Roughness=ru,Subsurface_Weight=.25,Subsurface_Scale=.12)
    N=m.node_tree;b=N.nodes['Principled BSDF'];t=N.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=26;t.inputs['Detail'].default_value=8
    u=N.nodes.new('ShaderNodeTexVoronoi');u.inputs['Scale'].default_value=42;u.feature='DISTANCE_TO_EDGE'
    c=N.nodes.new('ShaderNodeTexCoord');bu=N.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.22;bu.inputs['Distance'].default_value=.02
    N.links.new(c.outputs['Object'],t.inputs['Vector']);N.links.new(c.outputs['Object'],u.inputs['Vector'])
    ad=N.nodes.new('ShaderNodeMath');ad.operation='ADD';N.links.new(t.outputs[0],ad.inputs[0]);N.links.new(u.outputs['Distance'],ad.inputs[1])
    N.links.new(ad.outputs[0],bu.inputs['Height']);N.links.new(bu.outputs[0],b.inputs['Normal'])
    r=N.nodes.new('ShaderNodeMix');r.data_type='RGBA';r.inputs['A'].default_value=(*[x*.62 for x in farve],1);r.inputs['B'].default_value=(*[min(1,x*1.18) for x in farve],1)
    N.links.new(t.outputs[0],r.inputs['Factor']);N.links.new(r.outputs['Result'],b.inputs['Base Color']);return m
def pels(navn,mel,roed,farve=None):
    m=bpy.data.materials.new(navn);m.use_nodes=True;N=m.node_tree;N.nodes.clear();o=N.nodes.new('ShaderNodeOutputMaterial');h=N.nodes.new('ShaderNodeBsdfHairPrincipled')
    if farve:h.parametrization='COLOR';h.inputs['Color'].default_value=(*farve,1)
    else:h.parametrization='MELANIN';h.inputs['Melanin'].default_value=mel;h.inputs['Melanin Redness'].default_value=roed;h.inputs['Random Color'].default_value=.45
    h.inputs['Roughness'].default_value=.34;h.inputs['Radial Roughness'].default_value=.45;h.inputs['Random Roughness'].default_value=.3
    N.links.new(h.outputs[0],o.inputs[0]);return m
def fur(navn,v,F,n,laengde,tyk,ned,ma,rng,skjul=None,kam=.75):
    a,b,c=v[F[:,0]],v[F[:,1]],v[F[:,2]];N=np.cross(b-a,c-a);A=np.linalg.norm(N,axis=1);N/=np.maximum(A,1e-9)[:,None]
    # glatte normaler pr. punkt
    vn=np.zeros_like(v);[np.add.at(vn,F[:,i],N*A[:,None]) for i in range(3)];vn/=np.maximum(np.linalg.norm(vn,axis=1),1e-9)[:,None]
    i=rng.choice(len(F),n,p=A/A.sum());u=rng.random((n,2));m=u.sum(1)>1;u[m]=1-u[m];w=np.c_[1-u.sum(1),u]
    p=(v[F[i]]*w[...,None]).sum(1);no=(vn[F[i]]*w[...,None]).sum(1);no/=np.linalg.norm(no,axis=1)[:,None]
    L=laengde(p)*rng.uniform(.7,1.2,n)
    if skjul is not None:L=np.where(skjul(p),0,L)
    k=L>.004;p,no,L=p[k],no[k],L[k];n=len(p)
    ret=ned(p) if callable(ned) else np.tile(ned,(n,1));ret=ret-(ret*no).sum(1)[:,None]*no;ret/=np.maximum(np.linalg.norm(ret,axis=1),1e-6)[:,None]
    klump=np.sin(p@V(17,11,23))[:,None]*V(.3,.1,.2)+np.sin(p@V(-9,19,14))[:,None]*V(-.2,.2,.1)
    d=no*(1-kam)+ret*kam+klump*.35+rng.normal(0,.13,(n,3));d/=np.linalg.norm(d,axis=1)[:,None]
    S=6;t=np.linspace(0,1,S);P=p[:,None]+(no[:,None]*(t*(1-t*.5))[None,:,None]*.75+d[:,None]*(t**1.35)[None,:,None])*L[:,None,None]-no[:,None]*.01
    hc=bpy.data.hair_curves.new(navn);hc.add_curves([S]*n);hc.attributes['position'].data.foreach_set('vector',P.reshape(-1).astype('f'))
    r=hc.attributes.get('radius') or hc.attributes.new('radius','FLOAT','POINT');r.data.foreach_set('value',np.tile(tyk*(1-t*.85),n).astype('f'))
    hc.materials.append(ma);o=bpy.data.objects.new(navn,hc);bpy.context.collection.objects.link(o);return o
def led(a,b,l1,l2,ud):
    "knæ eller albue mellem a og b"
    d=b-a;D=min(np.linalg.norm(d),(l1+l2)*.995);x=d/np.linalg.norm(d);h=(l1*l1-l2*l2+D*D)/(2*D);r=math.sqrt(max(0,l1*l1-h*h));ud=ud-(ud@x)*x;ud/=np.linalg.norm(ud);return a+x*h+ud*r

FARVER={'brun':((.58,.55),(.50,.27,.16)),'sort':((.97,.2),(.16,.10,.08)),'guld':((.27,.62),(.62,.36,.22)),'graa':((.42,.05),(.27,.21,.20)),'roed':((.46,.95),(.42,.22,.15))}
def abe(pose,farve='brun',tæt=1.,krone=True,briller=True,d=.045,seed=1):
    """pose: H (4x4 for hovedet), kroppen som punkter, arme og ben som [skulder, albue, hånd], hale som punkter, greb"""
    rng=np.random.default_rng(seed);(mel,roed),hu=FARVER[farve]
    mh=hud('hud',hu);mp=pels('pels',mel,roed);H=np.array(pose['H']);R,T=H[:3,:3],H[:3,3];lok=lambda P:(P-T)@R/pose.get('hs',1);hs=pose.get('hs',1)
    def hoved(P):
        q=lok(P);a=ellip(q,V(0,.08,.06),V(.92,.92,.92));a=smin(a,ellip(q,V(0,-.05,-.42),V(.66,.6,.5)),.25);return a*hs
    def ansigt(P):
        q=lok(P)
        a=smin(ellip(q,V(-.33,-.52,.14),V(.44,.42,.44)),ellip(q,V(.33,-.52,.14),V(.44,.42,.44)),.12)
        a=smin(a,ellip(q,V(0,-.80,-.36),V(.60,.46,.42)),.13)
        a=smin(a,ellip(q,V(0,-.80,-.62),V(.40,.36,.24)),.10)
        a=smin(a,kapsel(q,V(-.42,-.80,.44),V(.42,-.80,.44),.12,.12),.12)     # pandebue
        a=smin(a,ellip(q,V(0,-1.14,-.12),V(.17,.13,.12)),.09)                # næse
        for s in(-1,1):a=smax(a,-ellip(q,V(s*.075,-1.27,-.13),V(.042,.07,.034)),.025)
        x=q[...,0];mund=np.sqrt((q[...,2]+.50-.32*x*x)**2+np.clip(np.abs(x)-.40,0,9)**2+(np.clip(q[...,1]+1.13,0,9))**2*.2)-.017
        return smax(a,-mund,.03)*hs
    def oerer(P):
        q=lok(P);r=None
        for s in(-1,1):
            c=V(s*1.02,.02,.02);a=ellip(q,c,V(.27,.11,.33));a=smax(a,-ellip(q,c+V(0,-.13,0),V(.18,.12,.23)),.05);r=a if r is None else np.minimum(r,a)
        return r*hs
    K=pose['krop']
    def kropf(P):
        a=kapsel(P,K[0],K[1],pose.get('r0',.56),pose.get('r1',.66));a=smin(a,kapsel(P,T+R@V(0,.15,-.35)*hs,K[0],.42*hs,.46),.2)
        for A in pose['arme']:a=smin(a,smin(kapsel(P,A[0],A[1],.27,.20),kapsel(P,A[1],A[2],.20,.135),.05),.16)
        for A in pose['ben']:a=smin(a,smin(kapsel(P,A[0],A[1],.36,.24),kapsel(P,A[1],A[2],.23,.14),.05),.18)
        for i,(p,q) in enumerate(zip(pose['hale'],pose['hale'][1:])):n=len(pose['hale']);a=smin(a,kapsel(P,p,q,.115-.05*i/n,.115-.05*(i+1)/n),.05)
        return a
    alt=lambda P:smin(kropf(P),hoved(P),.10)
    pts=np.array([T]+K+[p for L in pose['arme']+pose['ben'] for p in L]+pose['hale']);lo,hi=pts.min(0)-1.1*hs,pts.max(0)+1.1*hs
    if d>.03:pass
    o,v,F=mesh('krop',alt,lo,hi,d,mh)
    mesh('ansigt',ansigt,T-1.6*hs,T+1.6*hs,d*.5*hs,mh);mesh('oerer',oerer,T-1.6*hs,T+1.6*hs,d*.6*hs,mh)
    # hænder og fødder
    def lem(P,p,ret,ned,fod,greb):
        ret=ret/np.linalg.norm(ret);ned=ned-(ned@ret)*ret;ned/=np.linalg.norm(ned);s=np.cross(ret,ned);k=1.15 if fod else 1
        M=np.stack([s,ned,ret],1);a=ellip(P,p+ret*.13,V(.155,.085,.20)*k,M)
        for i,x in enumerate((-.115,-.04,.04,.115)):
            b=p+ret*.27*k+s*x*k
            if greb:L=[b,b+ret*.13+ned*.05,b+ret*.13+ned*.22,b+ned*.27]
            else:L=[b,b+ret*(.15+.03*(i in(1,2)))+ned*.03,b+ret*(.25+.05*(i in(1,2)))+ned*.12]
            for u,w in zip(L,L[1:]):a=smin(a,kapsel(P,u,w,.045,.042),.022)
        b=p+ret*.08+s*.13*pose.get('tom',1);a=smin(a,smin(kapsel(P,b,b+s*.12*pose.get('tom',1)+ret*.10,.05,.047),kapsel(P,b+s*.12*pose.get('tom',1)+ret*.10,b+s*.10*pose.get('tom',1)+ret*.22+ned*.07,.047,.04),.02),.04);return a
    for i,L in enumerate(pose['arme']+pose['ben']):
        fod=i>=len(pose['arme']);r=pose['ret'][i] if pose.get('ret') and pose['ret'][i] is not None else L[2]-L[1]
        n=pose['ned'][i];g=i in pose.get('greb',());f=lambda P,p=L[2],r=r,n=n,fod=fod,g=g:lem(P,p,r,n,fod,g)
        mesh(f'haand{i}',f,L[2]-.75,L[2]+.75,.02 if d<.05 else .03,mh)
    # pels
    ha=[L[2] for L in pose['arme']+pose['ben']]
    skjul=lambda p:(ansigt(p)<.035*hs)|np.any([np.linalg.norm(p-h,axis=1)<.13 for h in ha],0)
    laeng=lambda p:np.where(hoved(p)<.12,.15*hs,.21*pose.get('pl',1))
    axer=[(L[0],L[1]) for L in pose['arme']+pose['ben']]+[(L[1],L[2]) for L in pose['arme']+pose['ben']]+list(zip(pose['hale'],pose['hale'][1:]))+[(K[0],K[1])]
    def ned(p):
        D=np.stack([kapsel(p,a,b,0,0)/(1.6 if i==len(axer)-1 else 1) for i,(a,b) in enumerate(axer)]);j=D.argmin(0);X=np.array([(b-a)/np.linalg.norm(b-a) for a,b in axer])[j]
        q=lok(p);h=q*V(1,1,.5)+V(0,1.0,-.15);h=h@R.T;h/=np.linalg.norm(h,axis=1)[:,None];return np.where((hoved(p)<.1)[:,None],h,X*.8+V(0,0,-.35))
    fur('pels',v,F,int(230000*tæt),laeng,.0062/tæt**.4,ned,mp,rng,skjul)
    M=Matrix(H.tolist())@Matrix.Scale(hs,4)
    if briller:
        gl=mat('glas',Base_Color=(.004,.012,.03,1),Roughness=.03,Metallic=0,Coat_Weight=1,Coat_Roughness=.02,IOR=1.9);st=mat('stel',Base_Color=(.01,.01,.012,1),Roughness=.18,Coat_Weight=1)
        for s in(-1,1):
            for na,ma,k,dy,ty in(('linse',gl,1,0,.035),('stel',st,1.13,.03,.06)):
                n=48;L=[]
                for i in range(n):
                    t=2*math.pi*i/n;c,z=math.cos(t),math.sin(t);x=math.copysign(abs(c)**.62,c)*.335*k;y=math.copysign(abs(z)**.70,z)*.235*k
                    if y<0:x*=.88
                    L.append((x,y+(.03 if s*x>0 else 0)))
                f=lambda x,y,o:(s*.375+x,-1.035+dy+o+.42*(s*.375+x)**2,.17+y)
                vv=[f(0,0,-.03)]+[f(x*q,y*q,-.03*(1-q*q)) for q in(.5,1) for x,y in L]+[f(x,y,ty) for x,y in L]
                ff=[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+a*n+i,1+(a+1)*n+i,1+(a+1)*n+(i+1)%n,1+a*n+(i+1)%n) for a in(0,1) for i in range(n)]
                me=bpy.data.meshes.new(na);me.from_pydata(vv,[],ff);[setattr(p,'use_smooth',True) for p in me.polygons];o=bpy.data.objects.new(na,me);bpy.context.collection.objects.link(o);me.materials.append(ma);o.matrix_world=M
                b=o.modifiers.new('n','WEIGHTED_NORMAL')
        def roer(L,r,ma):
            cu=bpy.data.curves.new('r','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=4;sp=cu.splines.new('POLY');sp.points.add(len(L)-1)
            for p,q in zip(sp.points,L):p.co=(*q,1)
            o=bpy.data.objects.new('r',cu);bpy.context.collection.objects.link(o);cu.materials.append(ma);o.matrix_world=M
        roer([(-.1,-1.05,.26),(0,-1.08,.29),(.1,-1.05,.26)],.034,st)
        for s in(-1,1):roer([(s*.70,-.85,.27),(s*.86,-.5,.25),(s*.98,-.02,.20)],.032,st)
    if krone:
        gu=mat('guld',Base_Color=(1,.62,.13,1),Metallic=1,Roughness=.17);n=120;vv=[];ff=[];rk=[(.60,0),(.625,.10),(.60,.13),(.61,.16)]
        ringe=6;top=lambda t:.30+.40*abs(((t*5/(2*math.pi))%1)-.5)*2
        for i in range(n):
            t=2*math.pi*i/n;h=top(t)
            for j in range(ringe):
                u=j/(ringe-1);r=.60+.10*u*h/.7
                vv.append((r*math.cos(t),r*math.sin(t),u*h))
        for i in range(n):
            for j in range(ringe-1):a=i*ringe+j;b=((i+1)%n)*ringe+j;ff.append((a,b,b+1,a+1))
        me=bpy.data.meshes.new('krone');me.from_pydata(vv,[],ff);o=bpy.data.objects.new('krone',me);bpy.context.collection.objects.link(o);me.materials.append(gu);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.045;be=o.modifiers.new('b','BEVEL');be.width=.012;be.segments=3
        KM=M@Matrix.Translation((0,.04,.80))@Euler((-.10,.06,0)).to_matrix().to_4x4();o.matrix_world=KM
        for i in range(5):
            t=2*math.pi*(i)/5;h=.72;bpy.ops.mesh.primitive_uv_sphere_add(radius=.075,segments=32,ring_count=16);k=bpy.context.object;k.matrix_world=KM@Matrix.Translation((.70*math.cos(t),.70*math.sin(t),h+.03));k.data.materials.append(gu);bpy.ops.object.shade_smooth()
        for z,rr in((.045,.625),(.17,.63)):
            bpy.ops.mesh.primitive_torus_add(major_radius=rr,minor_radius=.032,major_segments=96,minor_segments=16);k=bpy.context.object;k.matrix_world=KM@Matrix.Translation((0,0,z));k.data.materials.append(gu);bpy.ops.object.shade_smooth()
        for i in range(10):
            t=2*math.pi*(i+.25)/10+.05;c=[(.85,.01,.02),(.01,.25,.9),(.0,.6,.2)][i%3];g=mat('sten',Base_Color=(*c,1),Roughness=.04,Coat_Weight=1,Transmission_Weight=.3,IOR=2.0)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.055);k=bpy.context.object;k.matrix_world=KM@Matrix.Translation((.64*math.cos(t),.64*math.sin(t),.108))@Matrix.Rotation(t,4,'Z')@Matrix.Diagonal((.6,1,1,1));k.data.materials.append(g)

def lys(L,verden=(.05,.06,.09),styrke=1):
    s=bpy.context.scene;w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;N=w.node_tree;b=N.nodes['Background'];b.inputs[1].default_value=styrke
    # en blød studiehimmel, så guld og glas har noget at spejle
    tc=N.nodes.new('ShaderNodeTexCoord');se=N.nodes.new('ShaderNodeSeparateXYZ');r=N.nodes.new('ShaderNodeValToRGB');N.links.new(tc.outputs['Generated'],se.inputs[0]);mp=N.nodes.new('ShaderNodeMapRange');mp.inputs['From Min'].default_value=-1;N.links.new(se.outputs['Z'],mp.inputs[0]);N.links.new(mp.outputs[0],r.inputs[0]);N.links.new(r.outputs[0],b.inputs[0])
    e=r.color_ramp.elements;e[0].color=(*[x*.3 for x in verden],1);e[1].color=(*[x*3 for x in verden],1)
    for p,maal,st,c,sz in L:
        bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=st;o.data.color=c;o.data.size=sz;o.rotation_euler=(Vector(maal)-Vector(p)).to_track_quat('-Z','Y').to_euler()
def kamera(pos,maal,ortho,w,h,samples):
    s=bpy.context.scene;bpy.ops.object.camera_add(location=pos);c=bpy.context.object;c.rotation_euler=(Vector(maal)-Vector(pos)).to_track_quat('-Z','Y').to_euler();s.camera=c
    if ortho:c.data.type='ORTHO';c.data.ortho_scale=ortho
    else:c.data.lens=70
    s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=True;s.cycles.use_adaptive_sampling=True;s.render.resolution_x=w;s.render.resolution_y=h;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.cycles.max_bounces=8;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';return s
def nulstil():bpy.ops.wm.read_factory_settings(use_empty=True)
def rend(f):bpy.context.scene.render.filepath=f;bpy.ops.render.render(write_still=True)
def hovedM(pos,rot):return np.array(Matrix.Translation(pos)@Euler(rot).to_matrix().to_4x4())
def buet(L,n=8):
    from scipy.interpolate import splprep,splev
    t,_=splprep(np.array(L).T,s=0,k=3);return [np.array(p) for p in np.array(splev(np.linspace(0,1,n*(len(L)-1)),t)).T]
def haenge():
    A=[V(.52,.05,-1.22),V(1.42,.0,-.35),V(.98,-.05,1.62)];B=[V(-.52,.05,-1.22),V(-1.22,-.15,-1.85),V(-1.30,-.62,-2.62)]
    C=[V(.30,0,-2.45),V(.92,-.62,-2.95),V(.62,-.45,-3.85)];D=[V(-.30,0,-2.45),V(-.75,-.75,-2.75),V(-.60,-.55,-3.62)]
    return dict(H=hovedM((0,-.1,0),(.06,.05,.10)),krop=[V(0,.12,-1.25),V(0,.05,-2.25)],arme=[A,B],ben=[C,D],
      hale=buet([V(0,.5,-2.5),V(.5,1.1,-3.1),V(1.5,1.0,-3.3),V(2.05,.6,-2.6),V(1.75,.4,-2.0),V(1.4,.4,-2.3),V(1.62,.4,-2.55)],7),
      ret=[V(-.15,0,1),V(-.1,-.2,-1),V(0,-.6,-.75),V(0,-.6,-.75)],ned=[V(0,-1,0),V(.3,1,0),V(0,.6,-1),V(0,.6,-1)],greb=(0,))
STUDIE=[((-4,-6,4),(0,0,-1),620,(1,.93,.82),2.5),((5,-3,2),(0,0,-1),330,(.55,.75,1),2),((3,5,3),(0,0,-1),900,(1,.72,.35),2),((-4,4,-1),(0,0,-1.5),520,(.4,.75,1),2)]
if __name__=='__main__':
    nulstil();abe(haenge(),tæt=float(sys.argv[2]) if len(sys.argv)>2 else .5,d=.04);lys(STUDIE);kamera((0.25,-14,-1.2),(0.25,0,-1.2),6.6,int(sys.argv[3]) if len(sys.argv)>3 else 520,int(sys.argv[3])*6//5 if len(sys.argv)>3 else 624,48);rend(sys.argv[1])
