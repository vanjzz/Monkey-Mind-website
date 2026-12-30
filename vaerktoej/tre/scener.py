import sys
from land import *
R=random.Random(7)
def attr(T,navn,A):
    a=T.o.data.attributes.new(navn,'FLOAT','POINT');a.data.foreach_set('value',A.reshape(-1).astype('f'))
def A(m,navn):return m.n('Attribute',attribute_name=navn).outputs['Fac']
def blad(navn,f1,f2,sne=0,ru=.68,gennem=.35):
    m=Mat(navn,Roughness=ru);i=m.n('ObjectInfo').outputs['Random'];c=m.mix(m.math('ADD',m.math('MULTIPLY',i,.5),m.math('MULTIPLY',m.noise(1.3,3),.6)),f1,f2)
    if sne:
        z=m.n('SeparateXYZ',{0:m.co.outputs['Normal']}).outputs[2];k=m.ramp(m.math('ADD',m.math('ABSOLUTE',z),m.math('MULTIPLY',m.noise(3.,4),.7)),(1.0-sne*.5,(0,0,0)),(1.15-sne*.5,(1,1,1)));c=m.mix(k,(0,0,0),(1,1,1)) and m.mix(k,(.03,.07,.035),(.86,.9,.97))
    m.set('Base Color',c);t=m.n('BsdfTranslucent',{0:c});x=m.n('MixShader',{0:gennem});m.t.links.new(m.b.outputs[0],x.inputs[1]);m.t.links.new(t.outputs[0],x.inputs[2]);m.t.links.new(x.outputs[0],m.o.inputs[0]);return m
def bark(f=(.09,.06,.04),sne=False):
    m=Mat('bark',Roughness=.9);n=m.noise(9,10,.65);m.set('Base Color',m.mix(n,tuple(x*.4 for x in f),tuple(x*1.7 for x in f)));m.bump(n,.8,.06);return m
def lys(navn,f,st):
    m=Mat(navn);m.set('Base Color',(0,0,0,1));m.b.inputs['Emission Color'].default_value=(*f,1);m.b.inputs['Emission Strength'].default_value=st;return m
def gran(navn,mb,mt,h=9,r=2.7,seed=1,tæt=1):
    q=random.Random(seed);v=[];f=[];n=int(26*tæt)
    for i in range(n):
        t=(i+.5)/n;z=.7+t*(h-.7);L=r*(1-t)**.85*q.uniform(.85,1.1)+.12;k=int(11-5*t)
        for j in range(k):
            a=2*math.pi*(j+q.random()*.7)/k+i;ca,sa=math.cos(a),math.sin(a);dr=q.uniform(.22,.38);m=max(5,int(L*13*tæt))
            for s in range(m):
                u=(s+1)/m;x=L*u;zz=z-dr*x+.10*x*x/max(L,.3);l=(.42*(1-u*.55)+.07)*min(1,.4+L*.5)
                for sd in(-1,1):
                    b=(x*ca,x*sa,zz);e=(x*ca+l*(.62*ca-sd*.78*sa),x*sa+l*(.62*sa+sd*.78*ca),zz-l*q.uniform(.1,.42));w=.055+.03*L/r
                    p=(b[0]-w*ca,b[1]-w*sa,b[2]);I=len(v);v+=[p,(b[0]+w*ca,b[1]+w*sa,b[2]),(e[0]+w*.3*ca,e[1]+w*.3*sa,e[2]),(e[0]-w*.4*ca,e[1]-w*.4*sa,e[2])];f.append((I,I+1,I+2,I+3))
    a=net(navn,v,f,mb,False);s=roer([(0,0,-.3),(0,0,h*.5),(0,0,h)],[.17*h/9,.1*h/9,.01],mt);return saml([a,s],navn)
def palme(navn,mb,mt,h=8,seed=1,bøj=2.2,n=17,L=3.6):
    q=random.Random(seed);S=[(bøj*(t**1.8),0,h*t) for t in np.linspace(0,1,14)];rr=[.24-.11*t+.015*(i%2) for i,t in enumerate(np.linspace(0,1,14))];o=[roer([(0,0,-.5)]+S,[.3]+rr,mt,5)];v=[];f=[];T=Vector(S[-1])
    for i in range(n):
        a=2*math.pi*i/n+q.uniform(-.2,.2);op=q.uniform(-.25,.95);l=L*q.uniform(.8,1.1);d=Vector((math.cos(a),math.sin(a),0));si=Vector((-d.y,d.x,0));P=[]
        for s in range(27):
            u=s/26;P.append(T+d*(l*u*math.cos(op*.6))+Vector((0,0,l*(op*u-(.62+.45*op)*u*u*1.15))))
        for s in range(1,27):
            u=s/26;b=P[s];r=(P[s]-P[s-1]).normalized();w=l*.30*math.sin(math.pi*min(1,u*.86+.10))**.7
            for sd in(-1,1):
                for z in(0,.5):
                    bb=b-r*z*(l/26);dr=(si*sd*.80+r*.55+Vector((0,0,-.28-q.random()*.3))).normalized();m=bb+dr*w*.55;e=bb+dr*w+Vector((0,0,-w*.28));k=r*.032*l/3.6;I=len(v);v+=[bb-k*.6,bb+k*.6,m+k,e,m-k];f+=[(I,I+1,I+2,I+4),(I+4,I+2,I+3)]
        o.append(roer(P,[.035*(1-s/27)+.004 for s in range(27)],mb,2))
    o.append(net('b',v,f,mb,False));return saml(o,navn)
def bregne(navn,mb,L=1.4,seed=1,n=11):
    q=random.Random(seed);v=[];f=[];o=[]
    for i in range(n):
        a=2*math.pi*i/n+q.random()*.5;d=Vector((math.cos(a),math.sin(a),0));si=Vector((-d.y,d.x,0));l=L*q.uniform(.7,1.1);op=q.uniform(.7,1.3);P=[d*l*u*.9+Vector((0,0,l*(op*u-.95*op*u*u))) for u in np.linspace(0,1,20)]
        for s in range(2,20):
            u=s/19;r=(P[s]-P[s-1]).normalized();w=l*.30*(1-u)**.8+.02
            for sd in(-1,1):
                e=P[s]+(si*sd+r*.35).normalized()*w+Vector((0,0,-w*.2));m=(P[s]+e)/2;k=r*.026*l/1.4*1.5;I=len(v);v+=[P[s]-k*.7,P[s]+k*.7,m+k,e,m-k];f+=[(I,I+1,I+2,I+4),(I+4,I+2,I+3)]
    return gem_vaek(net(navn,v,f,mb,False))
def loevtrae(navn,mb,mt,h=8,seed=1,n=9000,kr=3.2,bl=.17,niv=5,blade=True,vild=.55):
    q=random.Random(seed);o=[];E=[]
    def gren(p,d,l,r,k):
        L=[p]
        for i in range(5):
            d=(d+Vector((q.gauss(0,1),q.gauss(0,1),q.gauss(0,.6)))*vild*.22+Vector((0,0,.05))).normalized();p=p+d*l/5;L.append(p)
        o.append(roer(L,[r*(1-.42*i/5) for i in range(6)],mt,3 if k>2 else 1))
        if k==0:E.append((p,l));return
        if k<=2:E.append((p,l))
        for j in range(q.choice([2,3,3])):
            a=Vector((q.gauss(0,1),q.gauss(0,1),q.gauss(.15,.6))).normalized();gren(L[-1 if j<2 else 3],(d+a*vild*1.5).normalized(),l*q.uniform(.62,.82),r*.56,k-1)
    gren(Vector((0,0,-.3)),Vector((q.gauss(0,.08),q.gauss(0,.08),1)),h*.36,h*.035,niv)
    if blade:
        v=[];f=[]
        for i in range(n):
            p,l=q.choice(E);c=p+Vector((q.gauss(0,1),q.gauss(0,1),q.gauss(0,.8)))*kr*.16;a=Vector((q.gauss(0,1),q.gauss(0,1),q.gauss(0,.6))).normalized();b=a.orthogonal().normalized();s=bl*q.uniform(.6,1.2);I=len(v);v+=[c-a*s,c+b*s*.42,c+a*s,c-b*s*.42];f.append((I,I+1,I+2,I+3))
        o.append(net('l',v,f,mb,False))
    return saml(o,navn)
def sten(navn,m,seed=1,sub=5,am=.35):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1);o=bpy.context.object;V=np.array([v.co for v in o.data.vertices]);n=stoej(V[:,:1]*1.1+V[:,2:]*.7+9,V[:,1:2]*1.1-V[:,2:]*.6+9,seed,6,.55,True);V*=1+am*(n-.6)*1.5;V[:,2]*=.7
    o.data.vertices.foreach_set('co',V.reshape(-1).astype('f'));o.data.materials.append(m.m);bpy.ops.object.shade_smooth();o.name=navn;return gem_vaek(o)
def straa(navn,m,h=.35,n=26,seed=1,br=.28):
    q=random.Random(seed);v=[];f=[]
    for i in range(n):
        x,y=q.gauss(0,br),q.gauss(0,br);a=q.random()*6.3;l=h*q.uniform(.5,1.2);b=l*q.uniform(.1,.6);w=.011*h/.35;c,s=math.cos(a),math.sin(a);I=len(v)
        for u in(0,.4,.75,1):k=w*(1-u*.9);v+=[(x+c*b*u*u-s*k,y+s*b*u*u+c*k,l*u),(x+c*b*u*u+s*k,y+s*b*u*u-c*k,l*u)]
        f+=[(I+j,I+j+1,I+j+3,I+j+2) for j in(0,2,4)]
    return gem_vaek(net(navn,v,f,m))
def spred(L,T,n,om,s=(.8,1.2),krav=None,ned=.05,rng=R,tip=0):
    k=0
    for _ in range(n*20):
        if k>=n:break
        x,y=om(rng)
        if krav and not krav(x,y):continue
        q=rng.uniform(*s);kopi(rng.choice(L),x,y,T.z(x,y)-ned*q,rng.random()*6.28,q,(rng.gauss(0,tip),rng.gauss(0,tip)));k+=1
glat=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
KRONE=[(-1,.65),(-1.3,-.65),(-.55,0),(0,-1.1),(.55,0),(1.3,-.65),(1,.65),(-1,.65)]
BANAN=[(1.25*math.cos(t),1.05*math.sin(t)-.35) for t in np.linspace(3.35,.35,16)[::1]]+[(1.32,-.12)]+[(1.02*math.cos(t)+.10,.62*math.sin(t)-.38) for t in np.linspace(.35,3.05,16)]+[(-1.1,-.75),(-1.24,-.72),(1.25*math.cos(3.35),1.05*math.sin(3.35)-.35)]

def lava():
    nulstil()
    kan=[(-1.95,.5),(-1.35,.8),(-1.72,1.0),(-1.12,.75),(-2.3,.55)] # vinkler set fra toppen
    def rad(X,Y):return np.hypot(X,Y-95)
    def flod(X,Y):
        r=rad(X,Y);a=np.arctan2(Y-95,X);M=np.zeros_like(X)
        for i,(v,s) in enumerate(kan):
            w=.13*np.sin(r*.21+i*2)+.07*np.sin(r*.53+i*5)+.035*np.sin(r*1.3+i);b=(.6+r*.012)*s;M=np.maximum(M,np.exp(-((a-v-w*glat(4,30,r))*r/b)**2)*glat(3,6,r)*glat(62,44,r))
        return M
    def h(X,Y):
        r=rad(X,Y);n=stoej(X/26+4,Y/26+4,3,8,.5,True);f=46*np.exp(-r/24)*1.32-3;kr=glat(7.5,4.5,r);z=f*(1-kr)+(f*0+33)*kr;z=np.minimum(z,42+n*3);z+=(n-.62)*(4+r*.13)*glat(5,14,r);z-=flod(X,Y)*1.2
        z+=glat(70,130,r)*(stoej(X/70,Y/70,5,6,.5,True)-.45)*26*glat(30,80,Y);kant=np.abs(X)-(13+3*np.sin(Y*.23)+2*np.sin(Y*.6+2));z=np.where(Y<42,glat(0,9,kant)*(3+n*5)-1.2+glat(28,46,Y)*2.2,z);return z
    m=Mat('klippe',Roughness=.82);n=m.noise(.7,12,.62);m.set('Base Color',m.ramp(n,(.3,(.006,.005,.005)),(.7,(.045,.035,.032))));m.bump(m.noise(1.6,12,.7),1.,.5)
    T=Terraen(-130,130,-14,190,620,700,h,m,1.35);L=flod(T.X,T.Y);attr(T,'lava',L)
    a=A(m,'lava');k=m.math('ADD',a,m.math('MULTIPLY',m.math('SUBTRACT',m.noise(1.1,8,.7),.5),.9));m.set('Emission Color',m.ramp(k,(.35,(0,0,0)),(.5,(.5,.02,0)),(.7,(1,.09,.004)),(.98,(1,.30,.02))));m.b.inputs['Emission Strength'].default_value=2.0
    # lavasøen med størknet skorpe
    s=Mat('soe',Roughness=.35);v=s.n('TexVoronoi',{'Vector':s.n('VectorMath',{0:s.pos(),1:s.n('Combine XYZ'.replace(' ',''),{0:s.math('MULTIPLY',s.noise(.5,6),2.2),1:s.math('MULTIPLY',s.noise(.37,6),2.2)}).outputs[0]}).outputs[0],'Scale':.42},feature='DISTANCE_TO_EDGE').outputs['Distance'];q=s.math('SUBTRACT',v,s.math('MULTIPLY',s.noise(.16,4),.22))
    s.set('Emission Color',s.ramp(q,(0,(1,.30,.02)),(.028,(1,.075,.002)),(.075,(.22,.006,0)),(.14,(.005,0,0))));s.b.inputs['Emission Strength'].default_value=1.15;s.set('Base Color',(.012,.01,.01));s.bump(s.math('ADD',v,s.noise(3,8)),.7,.15)
    net('soe',[(-60,-14,-.4),(60,-14,-.4),(60,46,-.4),(-60,46,-.4)],[(0,1,2,3)],s)
    lampe((0,93,50),260000,(1,.30,.06),5);sol(26,70,.55,(.65,.60,.85),1);sol(12,-120,.5,(1,.35,.15),3);lampe((0,60,3),9000,(1,.25,.04),6);lampe((-9,14,1.5),2600,(1,.25,.03),4);lampe((9,18,1.5),2600,(1,.25,.03),4)
    # røgen: et rumfang af støj, der lyser op nedefra
    bpy.ops.mesh.primitive_cube_add(size=1,location=(9,95,68));o=bpy.context.object;o.scale=(64,44,64);vm=bpy.data.materials.new('_roeg');vm.use_nodes=True;t=vm.node_tree;t.nodes.clear();ud=t.nodes.new('ShaderNodeOutputMaterial');p=t.nodes.new('ShaderNodeVolumePrincipled');p.inputs['Color'].default_value=(.35,.3,.3,1);L_=t.links.new;g=t.nodes.new('ShaderNodeNewGeometry');se=t.nodes.new('ShaderNodeSeparateXYZ');L_(g.outputs[0],se.inputs[0])
    def M(op,a,b=0):
        x=t.nodes.new('ShaderNodeMath');x.operation=op
        for i,w in enumerate((a,b)):
            if hasattr(w,'is_output'):L_(w,x.inputs[i])
            else:x.inputs[i].default_value=w
        return x.outputs[0]
    z=M('SUBTRACT',se.outputs[2],36);cx=M('MULTIPLY',M('MULTIPLY',z,z),.012);dx=M('SUBTRACT',se.outputs[0],cx);dy=M('SUBTRACT',se.outputs[1],95);rr=M('SQRT',M('ADD',M('MULTIPLY',dx,dx),M('MULTIPLY',dy,dy)));br=M('ADD',4.5,M('MULTIPLY',z,.32));no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=.11;no.inputs['Detail'].default_value=7;no.inputs['Roughness'].default_value=.6;L_(g.outputs[0],no.inputs['Vector'])
    de=M('ADD',M('SUBTRACT',1,M('DIVIDE',rr,br)),M('MULTIPLY',M('SUBTRACT',no.outputs[0],.5),3.4));d2=M('MULTIPLY',M('MINIMUM',M('MAXIMUM',de,0),1),.42);L_(d2,p.inputs['Density']);L_(p.outputs[0],ud.inputs['Volume']);o.data.materials.append(vm)
    bpy.context.scene.cycles.volume_step_rate=3 if hasattr(bpy.context.scene.cycles,'volume_step_rate') else 1
    verden((0,(.10,.025,.012)),(.12,(.03,.008,.010)),(.6,(.004,.003,.008)),styrke=.9,skyer=((.05,.012,.008),.5,2.2));taage((.16,.035,.012),70,260,.75);kam((0,-10,4.2),(0,60,17),27,eks=.2)

def jungle():
    nulstil();b1=blad('b1',(.02,.075,.012),(.07,.17,.02));b2=blad('b2',(.012,.05,.012),(.04,.12,.018));bk=bark((.075,.055,.035))
    def h(X,Y):return (stoej(X/14,Y/14,2,6)-.5)*2.2+glat(2.2,9,np.abs(X))*1.1-glat(6,0,np.abs(X-.4*np.sin(Y*.2)))*.5
    m=Mat('jord',Roughness=.95);m.set('Base Color',m.mix(m.noise(1.2,8),(.018,.013,.007),(.03,.055,.012)));m.bump(m.noise(3,10),.8,.2);T=Terraen(-45,45,-10,95,300,400,h,m,1.4)
    # tempel af stenblokke
    st=Mat('sten',Roughness=.88);q=st.noise(.55,10,.6);st.set('Base Color',st.mix(st.ramp(st.noise(.5,8),(.42,(0,0,0)),(.6,(1,1,1))),(.15,.14,.115),(.045,.085,.025)));st.bump(st.noise(2.6,12,.65),.9,.18)
    bpy.ops.mesh.primitive_cube_add(size=1);blok=bpy.context.object;be=blok.modifiers.new('b','BEVEL');be.width=.05;be.segments=2;bpy.ops.object.modifier_apply(modifier='b');blok.data.materials.append(st.m);gem_vaek(blok);TY=48;z=0
    for tr in range(8):
        w=11.6-tr*1.35;hh=1.5
        for s,(ax,ay) in enumerate(((1,0),(0,1),(1,0),(0,1))):
            n=int(w*2/1.7);l=w*2/n
            for i in range(n):
                p=-w+l*(i+.5);x,y=((p,-w),(w,p),(p,w),(-w,p))[s]
                if s==2:continue
                k=kopi(blok,x,TY+y,z+hh/2+R.gauss(0,.02),0,1);k.scale=(l*.97 if ax else 1.6,l*.97 if ay else 1.6,hh*.97);k.location.x+=R.gauss(0,.05);k.location.y+=R.gauss(0,.06)
        k=kopi(blok,0,TY,z+hh/2-.05);k.scale=(w*2-.6,w*2-.6,hh);z+=hh
    for i in range(36):k=kopi(blok,0,TY-13.0+i*.292,.2+i*.335);k.scale=(3.6,.7,.55)
    for s in(-1,1):
        for i in range(12):k=kopi(blok,s*2.3,TY-13.2+i*.9,.5+i*1.03);k.scale=(.8,1.2,1.3)
    for x,y,sx,sy,sz,zz in((-2.0,0,1.6,3.6,3,1.5),(2.0,0,1.6,3.6,3,1.5),(0,0,6.4,4.4,.8,3.4),(0,0,5.4,3.6,.7,4.1)):k=kopi(blok,x,TY-.2+y,z+zz);k.scale=(sx,sy,sz)
    gu=Mat('guld',Base_Color=(1,.6,.12),Metallic=1.,Roughness=.25);kr=roer([(x*1.2,TY-1.8,z+5.9-y*1.1) for x,y in KRONE],.13,gu);lampe((0,TY-1.2,z+1.6),2600,(1,.6,.2),.3);lampe((0,TY-4,z+6.2),260,(1,.7,.3),.3)
    il=lys('ild',(1,.42,.08),40)
    for s in(-1,1):lampe((s*3.4,TY-14.5,2.8),700,(1,.45,.12),.2);k=roer([(s*3.4,TY-14.5,0),(s*3.4,TY-14.5,1.9)],.12,bk);bpy.ops.mesh.primitive_uv_sphere_add(radius=.24,location=(s*3.4,TY-14.5,2.2));o=bpy.context.object;o.scale=(.8,.8,1.6);o.data.materials.append(il.m)
    P=[palme(f'p{i}',b1,bk,R.uniform(8,12),i,R.uniform(1,3.4)) for i in range(4)];L=[loevtrae(f'l{i}',b2,bk,15,i,11000,5.,.42,4) for i in range(3)];F=[bregne(f'f{i}',b1,1.5,i) for i in range(3)];S=[sten(f's{i}',st,i,4) for i in range(2)]
    ben=lambda y:3.6+max(0,y)*.17
    spred(P,T,34,lambda r:(r.uniform(-30,30),r.uniform(8,60)),(.8,1.35),lambda x,y:abs(x)>ben(y)+1 and not(abs(x)<13.5 and 35<y<61),tip=.06);spred(L,T,40,lambda r:(r.uniform(-42,42),r.uniform(12,92)),(.9,1.5),lambda x,y:abs(x)>ben(y)+4 and not(abs(x)<15 and 34<y<62))
    spred(F,T,420,lambda r:(r.uniform(-22,22),r.uniform(-6,40)),(.6,1.5),lambda x,y:abs(x)>1.3+max(0,y)*.05);spred(S,T,50,lambda r:(r.uniform(-14,14),r.uniform(-4,34)),(.15,.7),lambda x,y:abs(x)>1.2)
    for i in range(16): # lianer
        x=R.choice([-1,1])*R.uniform(2.5,9);y=R.uniform(0,16);z0=R.uniform(7,10);n=12;roer([(x+R.uniform(-.1,.1)+math.sin(k*.6)*.2,y,z0-k*R.uniform(.3,.55)) for k in range(n)],.03,b2)
    verden((-.02,(.62,.80,.42)),(.10,(.50,.74,.46)),(.35,(.16,.42,.36)),(1,(.05,.20,.22)),styrke=.55,skyer=((.75,.85,.55),.55,2.));sol(32,-38,3.6,(1,.86,.52),1.2);sol(30,150,1.3,(1,.8,.45),2);taage((.20,.36,.17),9,120,.80,.8);kam((0,-7.5,2.0),(0,48,10.2),29,eks=-.25,look='AgX - Punchy')

def neonby():
    nulstil();F=[(1,.05,.55),(.05,.75,1),(1,.62,.05),(.45,.15,1),(.1,1,.45)]
    def hus(f,seed):
        m=Mat(f'hus{seed}',Roughness=.5);p=m.pos();s=m.n('SeparateXYZ',{0:p});u=m.math('ADD',s.outputs[0],s.outputs[1]);cx=m.math('DIVIDE',u,1.25);cz=m.math('DIVIDE',s.outputs[2],1.55);fx,fz=m.math('FRACT',cx),m.math('FRACT',cz)
        ind=m.math('MULTIPLY',m.math('MULTIPLY',m.math('GREATER_THAN',fx,.16),m.math('LESS_THAN',fx,.84)),m.math('MULTIPLY',m.math('GREATER_THAN',fz,.22),m.math('LESS_THAN',fz,.80)))
        id_=m.n('CombineXYZ',{0:m.math('FLOOR',cx),1:m.math('FLOOR',cz),2:float(seed)}).outputs[0];w=m.n('TexWhiteNoise',{0:id_});on=m.math('GREATER_THAN',w.outputs[0],.70);c=m.ramp(m.n('SeparateColor',{0:w.outputs[1]}).outputs[0],(0,(1,.62,.26)),(.45,(1,.78,.5)),(.62,(.35,.7,1)),(.85,f))
        m.set('Emission Color',c);m.t.links.new(m.math('MULTIPLY',m.math('MULTIPLY',ind,on),m.math('ADD',.15,m.math('MULTIPLY',m.noise(1.5,3),1.0))),m.b.inputs['Emission Strength']);m.set('Base Color',m.mix(ind,(.035,.032,.045),(.01,.012,.02)));m.t.links.new(m.math('SUBTRACT',.75,m.math('MULTIPLY',ind,.65)),m.b.inputs['Roughness']);return m
    H=[hus(f,i+1) for i,f in enumerate(F)]
    def kasse(x0,x1,y0,y1,h,m,z0=0):return net('h',[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,h),(x1,y0,h),(x1,y1,h),(x0,y1,h)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],m,False)
    mk=Mat('mørk',Base_Color=(.02,.02,.025),Roughness=.6)
    for s in(-1,1):
        y=-6
        while y<230:
            d=R.uniform(9,17);h=R.uniform(18,46)*(1+y/160);x=9.5+R.uniform(0,1.5);kasse(min(s*x,s*(x+18)),max(s*x,s*(x+18)),y,y+d-.3,h,R.choice(H))
            if R.random()<.6:kasse(min(s*(x+3),s*(x+10)),max(s*(x+3),s*(x+10)),y+2,y+d-3,h*1.25,R.choice(H),h)
            kasse(min(s*(x-.25),s*x),max(s*(x-.25),s*x),y,y+d-.3,4.2,mk,3.8);L=Mat('v');L.set('Base Color',(0,0,0));q_=L.math('ADD',L.math('ADD',L.n('SeparateXYZ',{0:L.pos()}).outputs[1],0.),0.);L.set('Emission Color',R.choice(F));L.t.links.new(L.math('MULTIPLY',L.math('MULTIPLY',L.math('GREATER_THAN',L.math('FRACT',L.math('DIVIDE',q_,1.5)),.09),L.math('ADD',.04,L.math('POWER',L.noise(1.1,7,.65),2.2))),R.uniform(1.6,3.4)),L.b.inputs['Emission Strength']);kasse(min(s*(x-.06),s*x),max(s*(x-.06),s*x),y+.8,y+d-1.2,3.4,L,.5)
            y+=d
    for i in range(46):x=R.uniform(-130,130);y=R.uniform(235,330);w=R.uniform(10,24);kasse(x,x+w,y,y+w,R.uniform(40,150),R.choice(H))
    def ror(P,f,st=26,r=.05):roer(P,r*2.1,mk,2);return roer([(a,b-.10,c) for a,b,c in P],r,lys('n',f,st),4)
    def skilt(form,x,y,z,k,f):
        ror([(x+a*k,y,z-b*k) for a,b in form],f,7);lampe((x,y-1,z),420*k,f,.5);net('bag',[(x-1.6*k,y+.12,z-1.5*k),(x+1.6*k,y+.12,z-1.5*k),(x+1.6*k,y+.12,z+1.5*k),(x-1.6*k,y+.12,z+1.5*k)],[(0,1,2,3)],mk,False)
    skilt(KRONE,-7.6,17,8.4,1.25,F[2]);skilt(BANAN,7.6,15,7.4,1.15,(1,.75,.05));skilt(KRONE,7.7,37,12.5,1.5,F[0]);skilt([(math.cos(t),math.sin(t)) for t in np.linspace(0,6.29,30)],-7.6,33,13,1.35,F[1]);skilt(BANAN,-7.7,54,17,1.7,F[4])
    for s in(-1,1):
        for i in range(17):
            y=2+i*7+R.uniform(-2,2);z=R.uniform(5,15);f=R.choice(F);h=R.uniform(2,5);x=s*R.uniform(8.1,8.9);kasse(x-.55,x+.55,y,y+.2,z+h,lys('sk',f,R.uniform(.45,1.1)),z);kasse(x-.65,x+.65,y+.21,y+.36,z+h+.1,mk,z-.1)
            if i<9:lampe((x-s*1.2,y-.5,z),130,f,.4)
    ve=Mat('vej',Base_Color=(.018,.018,.022));vaad=ve.ramp(ve.noise(.35,8,.6),(.40,(.04,.04,.04)),(.62,(.42,.42,.42)));ve.t.links.new(vaad,ve.b.inputs['Roughness']);ve.bump(ve.noise(14,6),.12,.03);net('vej',[(-60,-20,0),(60,-20,0),(60,330,0),(-60,330,0)],[(0,1,2,3)],ve)
    hv=lys('stribe',(.8,.8,.85),.16)
    for i in range(30):net('s',[(-.09,i*7,.012),(.09,i*7,.012),(.09,i*7+3,.012),(-.09,i*7+3,.012)],[(0,1,2,3)],hv,False)
    for s in(-1,1): # biler langt nede ad vejen
        for i in range(6):
            y=30+i*22+R.uniform(-6,6);f=(1,.9,.75) if s<0 else (1,.03,.02);x=s*-3.2;kasse(x-.95,x+.95,y,y+4,1.0,mk,.3);kasse(x-.75,x+.75,y+.9,y+3.2,1.5,mk,1.)
            for q in(-.7,.7):kasse(x+q-.18,x+q+.18,y-.05,y,.85,lys('b',f,40 if s<0 else 16),.68)
    verden((0,(.20,.04,.20)),(.18,(.06,.015,.11)),(.6,(.008,.004,.03)),styrke=.8);taage((.20,.035,.24),18,300,.86,.75);kam((0,-5,2.0),(0,60,11.5),24,eks=.35)

def dybhav():
    nulstil()
    def h(X,Y):return (stoej(X/12,Y/12,4,7,.5)-.5)*2.4+glat(5,24,np.abs(X))*3.4+.05*np.sin(X*3+3*stoej(X/2,Y/2,8,2)+Y*5)
    m=Mat('sand',Roughness=.9);m.set('Base Color',m.mix(m.noise(1.5,8),(.36,.33,.24),(.62,.56,.40)));m.bump(m.noise(9,8),.4,.05);T=Terraen(-50,50,-8,95,420,460,h,m,1.4)
    tr=Mat('trae',Roughness=.85);tr.set('Base Color',tr.mix(tr.noise(.9,9),(.03,.028,.02),(.10,.115,.055)));tr.bump(tr.n('TexWave',{'Vector':tr.pos(),'Scale':1.6,'Distortion':3,'Detail':4},bands_direction='Z').outputs[1],.9,.12)
    v=[];f=[];N=34;K=15 # skroget: spanter fra stævn til agterende
    for i in range(N):
        t=i/(N-1);x=-13+26*t;b=3.9*math.sin(math.pi*min(1,t*.80+.10))**.6;top=3.2+3.6*(abs(t-.45)*1.8)**2.4;kol=-1.6*math.sin(math.pi*(t*.9+.05))**.3
        for j in range(K):a=math.pi*(j/(K-1));y=-b*math.cos(a)*(1-.18*(1-math.sin(a)));z=top-(top-kol)*math.sin(a)**.62;v.append((x,y,z))
    for i in range(N-1):
        for j in range(K-1):
            if not(12<i<16 and 2<j<5) and not(20<i<23 and 3<j<6):f.append((i*K+j,(i+1)*K+j,(i+1)*K+j+1,i*K+j+1))
    sk=net('skrog',v,f,tr);so=sk.modifiers.new('s','SOLIDIFY');so.thickness=.25;D=[sk,net('daek',[(-11,-3,2.6),(10.5,-3,2.6),(10.5,3,2.6),(-11,3,2.6)],[(0,1,2,3)],tr)]
    for x,hh in((-6.5,10),(1,13.5),(7.5,9)):D.append(roer([(x,0,0),(x,0,hh)],[.30,.13],tr));D.append(roer([(x-.1,-hh*.30,hh*.72),(x-.1,hh*.30,hh*.70)],.10,tr));D+= [roer([(x,0,hh*.95),(x+2,s*3.2,3)],.03,tr) for s in(-1,1)]
    D.append(roer([(-12.5,0,5),(-17.5,0,7.6)],[.24,.09],tr));M=Matrix.Translation((1.5,34,.3))@Euler((.30,-.07,math.radians(18))).to_matrix().to_4x4()
    for o in D:o.matrix_world=M@o.matrix_world
    lampe((-3,31,2.5),900,(1,.75,.3),.5)
    def koral(navn,f,seed,kn=5,l=.62):
        q=random.Random(seed);m=Mat(navn,Roughness=.6,Subsurface_Weight=.3,Subsurface_Scale=.1);m.set('Base Color',m.mix(m.noise(6,5),tuple(x*.6 for x in f),f));m.bump(m.noise(30,4),.6,.03);o=[]
        def g(p,d,l,r,k):
            e=p+d*l;o.append(roer([p,p+d*l*.5+Vector((q.gauss(0,.04),q.gauss(0,.04),0)),e],[r,r*.9,r*.8],m,2))
            if k:[g(e,(d+Vector((q.gauss(0,.55),q.gauss(0,.55),.25))).normalized(),l*q.uniform(.68,.92),r*.8,k-1) for _ in range(q.choice([2,2,3]))]
        for _ in range(3):g(Vector((0,0,-.1)),Vector((q.gauss(0,.5),q.gauss(0,.5),1)).normalized(),l,.12,kn)
        return saml(o,navn)
    C=[koral('k1',(.9,.10,.22),1),koral('k2',(.95,.35,.05),2,5,.5),koral('k3',(.5,.10,.75),3,4,.6),koral('k4',(.95,.72,.15),4,4,.45),koral('k5',(.95,.42,.62),5,5,.42)]
    st=Mat('sten',Roughness=.95);st.set('Base Color',st.mix(st.noise(1.4,8),(.05,.06,.06),(.16,.15,.12)));st.bump(st.noise(4,10),.9,.12);S=[sten(f's{i}',st,i,5) for i in range(3)]
    fri=lambda x,y:abs(x)>2.6+max(0,y)*.16;spred(S,T,70,lambda r:(r.uniform(-17,17),r.uniform(-3,34)),(.3,1.5),fri,.3);spred(C,T,130,lambda r:(r.gauss(0,1)*7,r.uniform(-3,26)),(.35,1.0),fri)
    tg=blad('tang',(.05,.10,.015),(.13,.17,.03),0,.4,.45)
    for i in range(130):
        x=R.choice([-1,1])*R.uniform(5,20);y=R.uniform(0,34)
        if not fri(x,y):continue
        z=T.z(x,y);H=R.uniform(3,9.5);n=26;a=R.random()*6.3;ph=R.random()*6;v=[];f=[]
        for k in range(n):u=k/(n-1);w=.17*math.sin(math.pi*min(1,u*.94+.05))**.6*(1+.25*math.sin(k*2.1+ph));cx=x+math.sin(u*4+ph)*.35*u*2+u*u*1.1;tw=a+u*2;v+=[(cx-math.cos(tw)*w,y-math.sin(tw)*w,z+H*u),(cx+math.cos(tw)*w,y+math.sin(tw)*w,z+H*u)]
        f=[(k*2,k*2+1,k*2+3,k*2+2) for k in range(n-1)];net('t',v,f,tg)
    fi=Mat('fisk',Roughness=.25,Metallic=.5);fi.set('Base Color',fi.ramp(fi.n('ObjectInfo').outputs['Random'],(0,(.95,.35,.03)),(.5,(.95,.75,.1)),(1,(.2,.5,.9))));bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=24,ring_count=12);o=bpy.context.object;o.scale=(.34,.07,.15);o.data.materials.append(fi.m);bpy.ops.object.shade_smooth();t=net('h',[(-.28,0,0),(-.5,0,.17),(-.44,0,0),(-.5,0,-.17)],[(0,1,2,3)],fi);fisk=saml([o,t],'fisk')
    for cx,cy,cz,n,r in((-5,14,5.5,34,1.6),(7,20,8,40,2.2),(1,26,12,30,2.6),(-9,24,10,26,2)):
        for _ in range(n):kopi(fisk,cx+R.gauss(0,r),cy+R.gauss(0,r),cz+R.gauss(0,r*.45),R.gauss(0 if cx<2 else math.pi,.25),R.uniform(.7,1.3))
    verden((-.2,(.004,.03,.075)),(.05,(.012,.10,.20)),(.35,(.03,.28,.45)),(1,(.25,.85,1)),styrke=1.1);s=sol(74,20,5.2,(.55,.9,1),2);s.data.use_nodes=True;N=s.data.node_tree;e=N.nodes.get('Emission');g=N.nodes.new('ShaderNodeNewGeometry');vo=N.nodes.new('ShaderNodeTexVoronoi');vo.feature='SMOOTH_F1';vo.inputs['Scale'].default_value=.0
    taage((.010,.12,.25),9,95,1,.8);kam((0,-6.5,2.6),(0.5,34,7.6),26,eks=-.85)

def dag():
    nulstil()
    kyst=lambda X:3.5+1.8*np.sin(X*.11+.6)+.8*np.sin(X*.31)
    def h(X,Y):return -(Y-kyst(X))*.075+(stoej(X/9,Y/9,2,5)-.5)*.35*glat(1,-5,Y-kyst(X))+glat(9,17,np.abs(X))*.9*glat(6,-4,Y)
    m=Mat('sand',Roughness=.92);z=m.n('SeparateXYZ',{0:m.pos()}).outputs[2];tør=m.ramp(m.math('ADD',z,m.math('MULTIPLY',m.noise(.8,4),.10)),(.10,(0,0,0)),(.20,(1,1,1)));n=m.noise(30,6);m.set('Base Color',m.mix(tør,(.36,.25,.14),m.mix(n,(.72,.58,.38),(.86,.74,.54))));m.t.links.new(m.math('ADD',.25,m.math('MULTIPLY',tør,.7)),m.b.inputs['Roughness']);m.bump(m.math('ADD',m.math('MULTIPLY',n,.3),m.noise(4,6)),.45,.05);T=Terraen(-40,40,-9,60,420,420,h,m,1.3)
    wa=Mat('hav',Roughness=.03,IOR=1.33);d=wa.n('SeparateXYZ',{0:wa.pos()}).outputs[1];k=wa.math('ADD',d,wa.math('MULTIPLY',wa.noise(.10,5),7));wa.set('Base Color',wa.ramp(wa.math('DIVIDE',k,120),(.05,(.42,.86,.76)),(.13,(.10,.66,.68)),(.28,(.02,.36,.52)),(.9,(.008,.13,.30))));sk=wa.ramp(wa.math('DIVIDE',d,10),(.36,(1,1,1)),(.75,(0,0,0)))
    a=wa.n('CombineXYZ',{0:wa.n('SeparateXYZ',{0:wa.pos()}).outputs[0],1:wa.math('MULTIPLY',d,2.2)}).outputs[0];bo=wa.n('Bump',{'Height':wa.math('ADD',wa.noise(.55,8,.55,a),wa.math('MULTIPLY',wa.noise(2.4,6,.6,a),.28)),'Strength':.55,'Distance':.55});wa.t.links.new(bo.outputs[0],wa.b.inputs['Normal'])
    def bølge(X,Y):
        u=Y-kyst(X);return .02+.24*np.exp(-((u-4.6-.6*np.sin(X*.2))/.8)**2)+.30*np.exp(-((u-11-1*np.sin(X*.13+1))/1.3)**2)+(stoej(X/5,Y/4,6,5)-.5)*.35*glat(3,14,u)
    W=Terraen(-400,400,1,900,900,900,bølge,wa,3.2);u=W.Y-kyst(W.X);sn=stoej(W.X*1.1,W.Y*1.1,9,6,.65);sk=np.exp(-((u-.9)/.8)**2)*glat(.40,.55,sn+.10)+np.exp(-((u-4.1-.6*np.sin(W.X*.2))/.75)**2)*glat(.42,.60,sn+.06)+np.exp(-((u-10.3-np.sin(W.X*.13+1))/1)**2)*glat(.5,.62,sn)*.9;attr(W,'skum',np.clip(sk,0,1));q=A(wa,'skum')
    c=wa.b.inputs['Base Color'].links[0].from_socket;wa.set('Base Color',wa.mix(q,(0,0,0),(0,0,0)));wa.t.links.remove(wa.b.inputs['Base Color'].links[0]);x=wa.n('Mix',{},data_type='RGBA');wa.t.links.new(q,x.inputs[0]);wa.t.links.new(c,x.inputs[6]);x.inputs[7].default_value=(.95,.97,.97,1);wa.t.links.new(x.outputs[2],wa.b.inputs['Base Color']);wa.t.links.new(wa.math('ADD',.03,wa.math('MULTIPLY',q,.8)),wa.b.inputs['Roughness'])
    g=Mat('oe',Roughness=.95);g.set('Base Color',g.mix(g.noise(.12,8),(.02,.07,.015),(.08,.16,.035)));g.bump(g.noise(.4,10),1.,3.)
    for x,y,b,hh,s in((10,420,95,62,3),(-150,560,120,48,5),(190,620,100,40,8)):
        Terraen(x-b*1.5,x+b*1.5,y-b,y+b,200,120,lambda X,Y,x=x,y=y,b=b,hh=hh,s=s:hh*np.maximum(0,np.exp(-(((X-x)/b)**2*2.2+((Y-y)/b)**2*3))*(.55+.75*stoej(X/60,Y/60,s,7,.5,True))-.10)-1,g)
    b1=blad('pb',(.05,.16,.018),(.16,.30,.04),0,.35,.4);bk=bark((.22,.17,.12));P=[palme(f'p{i}',b1,bk,R.uniform(7,9.5),i+3,R.uniform(2.6,4.6),19,4.1) for i in range(4)]
    for i,(x,y,r,s) in enumerate(((-8.6,2.0,.2,1.05),(-11.5,4,.5,1.15),(-13.5,-.5,-.2,1.),(9.4,1.4,3.0,1.0),(12.4,4.2,2.7,1.2),(14.2,-.6,3.3,1.05))):kopi(P[i%4],x,y,T.z(x,y)-.1,r,s)
    st=Mat('sten',Roughness=.85);st.set('Base Color',st.mix(st.noise(1.6,9),(.16,.14,.12),(.42,.38,.33)));st.bump(st.noise(4,10),.9,.12);S=[sten(f's{i}',st,i) for i in range(3)];spred(S,T,24,lambda r:(r.choice([-1,1])*r.uniform(6.5,15),r.uniform(-3,8)),(.2,.9),None,.25);gr=straa('gr',b1,.9,30,1,.35);spred([gr],T,120,lambda r:(r.choice([-1,1])*r.uniform(7.5,16),r.uniform(-5,3)),(.6,1.3))
    verden((-.02,(.62,.82,.92)),(.05,(.50,.77,.95)),(.3,(.13,.42,.86)),(1,(.03,.17,.55)),styrke=.95,skyer=((1,1,1),.53,2.1));sol(52,-150,4.6,(1,.94,.82),.6);taage((.62,.80,.92),120,1500,.75);kam((0,-7.6,2.0),(0,40,3.6),27,eks=.25,look='AgX - Punchy')
exec(open('scener2.py').read())
exec(open('scener3.py').read())
if __name__=='__main__':
    globals()[sys.argv[1]]();rend(sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 640,int(sys.argv[4]) if len(sys.argv)>4 else 20)
