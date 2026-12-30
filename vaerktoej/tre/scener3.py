def _kasse(x0,x1,y0,y1,z0,z1,m,glat=False):return net('k',[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7),(3,2,1,0)],m,glat)
def is_():
    nulstil();m=Mat('is',Roughness=.12,Subsurface_Weight=.5,Subsurface_Scale=.8,Coat_Weight=.6);n=m.noise(.35,9,.6);m.set('Base Color',m.mix(n,(.05,.26,.50),(.55,.85,.98)));m.bump(m.math('ADD',m.noise(.7,10,.62),m.math('MULTIPLY',m.n('TexVoronoi',{'Vector':m.pos(),'Scale':.55},feature='SMOOTH_F1').outputs[0],.9)),1.,.6)
    NA,NL=260,420;a=np.linspace(-.35*np.pi,1.35*np.pi,NA);y=-12+92*np.linspace(0,1,NL)**1.2;AA,YY=np.meshgrid(a,y,indexing='ij');r=10.5+3.5*np.sin(YY*.07)+(stoej(np.cos(AA)*1.4+9+YY*.05,np.sin(AA)*1.4+5+YY*.09,3,7,.5,True)-.6)*-6;X=r*np.cos(AA)*1.15+3*np.sin(YY*.045);Z=r*np.sin(AA)*.82+2.2
    I=np.arange(NA*NL).reshape(NA,NL);net('hule',np.stack([X,YY,Z],-1).reshape(-1,3),np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,4).tolist(),m)
    g=Mat('gulv',Roughness=.06);k=g.noise(.25,9);g.set('Base Color',g.mix(g.ramp(k,(.42,(0,0,0)),(.62,(1,1,1))),(.03,.16,.30),(.70,.88,.98)));g.t.links.new(g.math('ADD',.03,g.math('MULTIPLY',k,.3)),g.b.inputs['Roughness']);g.bump(g.noise(1.4,8),.2,.08);net('g',[(-30,-14,0),(30,-14,0),(30,90,0),(-30,90,0)],[(0,1,2,3)],g)
    F=[(.10,.65,1),(.45,.20,1),(.10,1,.85)]
    def krystal(i,f):
        M=Mat(f'kr{i}',Roughness=.04,Transmission_Weight=.55,IOR=1.45,Coat_Weight=1.);M.set('Base Color',tuple(.45+.55*q for q in f));M.b.inputs['Emission Color'].default_value=(*f,1);M.b.inputs['Emission Strength'].default_value=.55;v=[];n=6
        for r,z in((.75,0),(1,.4),(1,2.6),(0.02,3.5)):v+=[(r*math.cos(2*math.pi*j/n),r*math.sin(2*math.pi*j/n),z) for j in range(n)]
        return gem_vaek(net('kr',v,[(a*n+j,a*n+(j+1)%n,(a+1)*n+(j+1)%n,(a+1)*n+j) for a in range(3) for j in range(n)],M,False))
    K=[krystal(i,f) for i,f in enumerate(F)]
    for x,y,s,c in((-6.8,4,1.1,0),(7.2,5,1.2,1),(-8.5,14,1.6,2),(9,15,1.5,0),(-7,27,1.5,1),(8.5,29,1.7,2),(-9,43,2,0),(11,45,2,1),(-4.6,.6,.45,1),(4.9,.8,.5,0)):
        for j in range(8):t=R.uniform(0,.75) if j else .05;w=R.random()*6.28;kopi(K[c if R.random()<.8 else (c+1)%3],x+math.cos(w)*t*s*1.3,y+math.sin(w)*t*s*1.3,-.2,R.random()*3,s*R.uniform(.22,.5)*(1.5 if j==0 else 1),(math.sin(w)*-t,math.cos(w)*t))
        lampe((x*.86,y-1.2,s*1.1),150*s,F[c],.6)
    ta=Mat('tap',Roughness=.04,IOR=1.31,Transmission_Weight=.6);ta.set('Base Color',(.75,.92,1))
    for _ in range(420):
        y=R.uniform(0,60);x=R.uniform(-7,7)+3*math.sin(y*.045);h=R.uniform(.8,4.2);z=11.2-.035*x*x+1.8*math.sin(y*.07);roer([(x,y,z+1.5),(x,y,z-h*.3),(x+.03,y,z-h*.7),(x,y,z-h)],[.42,.26,.12,.01],ta,5)
    lampe((3,72,9),52000,(.70,.90,1),6);lampe((0,-6,7),260,(.4,.7,1),3);verden((-1,(.25,.55,.8)),(0,(.75,.92,1)),(1,(.5,.8,1)),styrke=1.2);taage((.32,.66,.92),14,95,.80,1.1);kam((0,-8,2.6),(1.2,40,5.2),24,eks=.1,look='AgX - Punchy')
def tokyo():
    nulstil();F=[(1,.05,.35),(.05,.75,1),(1,.45,.05),(.55,.15,1)];tr=Mat('tr',Base_Color=(.05,.022,.016),Roughness=.6);v=Mat('vaeg',Roughness=.75);v.set('Base Color',v.mix(v.noise(2,6),(.10,.075,.06),(.22,.17,.13)));tg=Mat('tag',Roughness=.4);w=tg.n('TexWave',{'Vector':tg.pos(),'Scale':1.6},bands_direction='Y');tg.set('Base Color',(.022,.028,.045));tg.bump(w.outputs[1],.9,.12);pa=lys('pap',(1,.62,.26),1.7);la=Mat('lan',Roughness=.6);z=la.n('SeparateXYZ',{0:la.n('TexCoord').outputs['Object']}).outputs[2];la.set('Base Color',(.5,.02,.01));la.set('Emission Color',la.ramp(la.math('ABSOLUTE',z),(0,(1,.16,.03)),(.9,(.75,.02,.01))));la.b.inputs['Emission Strength'].default_value=2.1;la.bump(la.math('SINE',la.math('MULTIPLY',z,30)),.6,.06)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=32,ring_count=24);o=bpy.context.object;o.scale=(.30,.30,.36);o.data.materials.append(la.m);bpy.ops.object.shade_smooth();lan=saml([o]+[roer([(0,0,a),(0,0,b)],.15,tr) for a,b in((.33,.40),(-.40,-.33))],'lan')
    def tag(x0,x1,y0,y1,z,u,h):
        n=14;V=[];xm,ym=(x0+x1)/2,(y0+y1)/2
        for r in range(n+1):
            t=r/n;q=(1-t);b=u*q;hz=z+h*t**1.5
            for j in range(4*n):
                s=j//n;f=(j%n)/n*2-1;c=abs(f)**5*.55*q**2;P=[(f,-1),(1,f),(-f,1),(-1,-f)][s];X=xm+P[0]*((x1-x0)/2*(q*.94+.06)+b);Y=ym+P[1]*((y1-y0)/2*(q*.94+.06)+b);V.append((X,Y,hz+c))
        k=4*n;return net('tag',V,[(r*k+j,r*k+(j+1)%k,(r+1)*k+(j+1)%k,(r+1)*k+j) for r in range(n) for j in range(k)],tg,False)
    for s in(-1,1):
        y=1
        for i in range(8):
            d=R.uniform(6,8.5);h=R.uniform(3.4,4.2);x=5.6+R.uniform(0,.5);X0,X1=sorted((s*x,s*(x+7)));E=R.choice([1,2,2])
            for e in range(E):
                z0=e*(h+.3);_kasse(X0,X1,y,y+d-.5,z0,z0+h,v);n=int((d-1)/1.05)
                for q in range(n):
                    yy=y+.3+q*1.05;xx=s*(x-.03);on=R.random()<.72;a,b=sorted((xx,xx-s*.05));_kasse(a,b,yy,yy+.92,z0+.7 if e else z0+.2,z0+h-.7,pa if on else tr);[roer([(xx-s*.08,yy+g,z0+.2),(xx-s*.08,yy+g,z0+h-.6)],.03,tr,1) for g in(0,.46,.92)];[roer([(xx-s*.08,yy,z0+g*(h-.5)),(xx-s*.08,yy+.92,z0+g*(h-.5))],.022,tr,1) for g in(.35,.55,.75)]
                tag(X0,X1,y,y+d-.5,z0+h,1.15,.9 if e<E-1 else 2.5)
            for q in range(4):yy=y+.8+q*(d-1.2)/3.4;kopi(lan,s*(x-1.0),yy,h-.62,0,1);lampe((s*(x-1.45),yy,h-.7),26,(1,.24,.06),.25)
            if i<6:f=R.choice(F);yy=y+d-1;a,b=sorted((s*(x-.35),s*(x-1.15)));_kasse(a,b,yy,yy+.16,h+.6,h+3.2,lys('n',f,.75));_kasse(a-.07,b+.07,yy+.17,yy+.3,h+.5,h+3.3,tr);lampe((s*(x-1.4),yy-.8,h+1.8),80,f,.4)
            y+=d
    for i in range(9): # lanterner på snor over gaden
        yy=6+i*5.5;L=[(xx,yy,7.2-1.3*(1-(xx/5.8)**2)) for xx in np.linspace(-5.8,5.8,15)];roer(L,.015,tr,1);[kopi(lan,*L[q][:2],L[q][2]-.38,0,.82) for q in range(1,14,2)];lampe((0,yy,5.4),50,(1,.25,.07),.6)
    ro=Mat('roed',Base_Color=(.50,.03,.02),Roughness=.5);Y=78
    for e in range(5):w=8.2-e*1.15;z0=e*5.2;_kasse(-w*.62,w*.62,Y-w*.62,Y+w*.62,z0,z0+4,ro);[_kasse(q-.5,q+.5,Y-w*.62-.08,Y-w*.62,z0+1,z0+3,pa) for q in np.linspace(-w*.45,w*.45,4)];tag(-w*.62,w*.62,Y-w*.62,Y+w*.62,z0+4,2.6,1.5);lampe((0,Y-w*.62-3,z0+2),500,(1,.35,.12),.6)
    roer([(0,Y,26),(0,Y,34)],[.25,.06],Mat('gu',Base_Color=(1,.6,.15),Metallic=1.,Roughness=.2))
    kb=blad('kb',(.95,.42,.58),(1,.74,.84),0,.5,.45);K=[loevtrae(f'k{i}',kb,bark((.05,.03,.03)),7,i+3,20000,3.3,.12,5) for i in range(2)];[kopi(K[i%2],x,y,0,i*2,s) for i,(x,y,s) in enumerate(((-6.2,3,.95),(6.4,6,.95),(-5.6,31,.9),(5.8,40,1),(-9,62,1.5),(9.5,66,1.5)))];lampe((-4.6,1,3.6),110,(1,.5,.65),1);lampe((4.6,3.6,3.6),110,(1,.5,.65),1)
    ve=Mat('vej',Base_Color=(.03,.03,.036));b=ve.n('TexVoronoi',{'Vector':ve.pos(),'Scale':1.7},feature='DISTANCE_TO_EDGE').outputs['Distance'];ve.t.links.new(ve.ramp(ve.noise(.4,8),(.40,(.05,.05,.05)),(.62,(.38,.38,.38))),ve.b.inputs['Roughness']);ve.bump(ve.ramp(b,(0,(0,0,0)),(.06,(1,1,1))),.55,.05);net('vej',[(-40,-12,0),(40,-12,0),(40,140,0),(-40,140,0)],[(0,1,2,3)],ve)
    verden((-.05,(.28,.08,.22)),(.12,(.14,.05,.20)),(.5,(.025,.018,.07)),(1,(.008,.008,.03)),styrke=.9,skyer=((.20,.07,.18),.53,2.2));taage((.24,.075,.20),14,130,.72,.9);kam((0,-6,1.9),(0,60,9.8),26,eks=.35,look='AgX - Punchy')
def tempel():
    nulstil();gu=Mat('gu',Metallic=1.,Roughness=.2);gu.set('Base Color',gu.mix(gu.n('ObjectInfo').outputs['Random'],(1,.50,.09),(1,.70,.24)));st=Mat('sten',Roughness=.8);st.set('Base Color',st.mix(st.noise(.7,10,.6),(.10,.07,.045),(.30,.21,.13)));st.bump(st.noise(2.2,11,.65),.8,.14)
    def h(X,Y):return -.4+glat(3.2,9,np.abs(X))*(2.6+2.2*stoej(X/6,Y/6,3,5,.5))+glat(24,34,Y)*2.4*np.exp(-(X/5)**2)+(stoej(X/2,Y/2,6,4)-.5)*.35
    T=Terraen(-17,17,-9,46,300,360,h,gu,1.3);bpy.ops.mesh.primitive_cylinder_add(radius=.17,depth=.035,vertices=24);o=bpy.context.object;o.data.materials.append(gu.m);be=o.modifiers.new('b','BEVEL');be.width=.008;be.segments=2;bpy.ops.object.modifier_apply(modifier='b');bpy.ops.object.shade_auto_smooth() if hasattr(bpy.ops.object,'shade_auto_smooth') else None;gem_vaek(o)
    for _ in range(9000):x=R.gauss(0,1)*7;y=R.uniform(-5.5,34)**1;kopi(o,x,y,T.z(x,y)+.03,R.random()*6,1,(R.gauss(0,.5),R.gauss(0,.5))) if abs(x)<16 else None
    J=[Mat(f'j{i}',Base_Color=c,Roughness=.03,Coat_Weight=1.,Transmission_Weight=.4,IOR=1.8) for i,c in enumerate([(.85,.01,.03),(.01,.16,.9),(.0,.6,.18),(.5,.05,.8)])]
    for i,j in enumerate(J):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.2);k=gem_vaek(bpy.context.object);k.data.materials.append(j.m)
        for _ in range(26):x=R.gauss(0,1)*6;y=R.uniform(-4,28);kopi(k,x,y,T.z(x,y)+.12,R.random()*6,R.uniform(.7,1.7),(R.random(),R.random()))
    il=lys('ild',(1,.40,.07),9);N=26
    for s in(-1,1):
        for i in range(6): # riflede søjler
            y=4+i*7.2;V=[];Zs=[-1,.4,.5,1.1,1.2,12.2,12.4,13.2,13.4,14.5];Rs=[1.75,1.75,1.55,1.5,1.12,1.0,1.35,1.5,1.8,1.8];n=80
            for z,r in zip(Zs,Rs):V+=[(s*9.4+r*(1-.055*(abs(math.sin(a*10)) if 1.1<z<12.3 else 0))*math.cos(a),y+r*(1-.055*(abs(math.sin(a*10)) if 1.1<z<12.3 else 0))*math.sin(a),z) for a in[2*math.pi*q/n for q in range(n)]]
            net('s',V,[(a*n+q,a*n+(q+1)%n,(a+1)*n+(q+1)%n,(a+1)*n+q) for a in range(len(Zs)-1) for q in range(n)],st,False)
            for z in(1.15,12.3):bpy.ops.mesh.primitive_torus_add(major_radius=1.22,minor_radius=.10,location=(s*9.4,y,z));bpy.context.object.data.materials.append(gu.m)
            roer([(s*8.2,y,5.0),(s*7.75,y,5.3)],.07,gu);roer([(s*7.7,y,5.1),(s*7.7,y,5.7)],[.10,.20],gu);bpy.ops.mesh.primitive_uv_sphere_add(radius=.24,location=(s*7.7,y,6.0));q=bpy.context.object;q.scale=(.75,.75,1.6);q.data.materials.append(il.m);lampe((s*7.2,y,6.1),420,(1,.46,.13),.25)
    [_kasse(*a,st) for a in((-20,-13,-10,60,-2,20),(13,20,-10,60,-2,20),(-20,20,46,50,-2,20),(-20,20,-10,60,16,18))]
    for i in range(7):_kasse(-6+i*.62,6-i*.62,33+i*.7,42,1.0+i*.42,1.45+i*.42,st)
    Z=4.1;_kasse(-1.1,1.1,37.8,40,Z,Z+1.5,gu);n=120;V=[];FF=[]
    for i in range(n):t=2*math.pi*i/n;hh=1.1+1.5*abs(((t*5/(2*math.pi))%1)-.5)*2;V+=[((1.55+.22*u)*math.cos(t),38.9+(1.55+.22*u)*math.sin(t),Z+1.6+u*hh) for u in(0,.5,1)]
    for i in range(n):a=i*3;b=((i+1)%n)*3;FF+=[(a,b,b+1,a+1),(a+1,b+1,b+2,a+2)]
    k=net('krone',V,FF,gu);so=k.modifiers.new('s','SOLIDIFY');so.thickness=.12
    for i in range(5):t=2*math.pi*i/5;bpy.ops.mesh.primitive_uv_sphere_add(radius=.2,location=(1.8*math.cos(t),38.9+1.8*math.sin(t),Z+1.6+2.7));bpy.context.object.data.materials.append(gu.m);bpy.ops.object.shade_smooth()
    for i in range(12):t=2*math.pi*i/12;bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.17,location=(1.62*math.cos(t),38.9+1.62*math.sin(t),Z+2.0));bpy.context.object.data.materials.append(J[i%4].m)
    d=bpy.data.lights.new('sp','SPOT');d.energy=26000;d.spot_size=.42;d.spot_blend=.6;d.color=(1,.86,.55);d.shadow_soft_size=.6;q=bpy.data.objects.new('sp',d);bpy.context.collection.objects.link(q);q.location=(0,34,15.6);q.rotation_euler=(Vector((0,38.9,6))-Vector((0,34,15.6))).to_track_quat('-Z','Y').to_euler();lampe((0,-3,6),350,(1,.65,.32),2);lampe((0,20,9),700,(1,.6,.28),2)
    verden((-1,(.05,.03,.015)),(1,(.10,.06,.03)),styrke=.6);taage((.22,.11,.035),10,75,.42);kam((0,-7.4,3.0),(0,38,6.6),25,eks=.35,look='AgX - Punchy')
def storm():
    nulstil();wa=Mat('hav',Roughness=.09,IOR=1.33)
    def h(X,Y):
        z=0
        for k,(a,l,w) in enumerate(((2.6,34,.25),(1.5,19,-.4),(.8,10.5,.7),(.35,5.2,-.1))):f=(X*math.sin(w)+Y*math.cos(w))/l*2*np.pi+3*stoej(X/60,Y/60,k+2,3);z=z+a*(1-np.abs(np.sin(f/2)))**1.5*1.15
        return z+(stoej(X/3,Y/3,9,6)-.5)*.55-2.4
    T=Terraen(-170,170,-8,420,760,900,h,wa,1.9);sk=glat(1.0,2.8,T.Z+(stoej(T.X/1.6,T.Y/1.6,5,6,.65)-.5)*4.2);attr(T,'skum',sk);q=A(wa,'skum');wa.set('Base Color',wa.mix(q,(.006,.030,.045),(.62,.72,.76)));wa.t.links.new(wa.math('ADD',.08,wa.math('MULTIPLY',q,.7)),wa.b.inputs['Roughness']);wa.bump(wa.noise(1.1,10,.62),.6,.35)
    st=Mat('sten',Roughness=.7);st.set('Base Color',st.mix(st.noise(.4,10),(.012,.013,.016),(.08,.08,.085)));st.bump(st.noise(.7,11,.65),1.,.7);S=[sten(f's{i}',st,i,5,.5) for i in range(4)]
    for x,y,s,z in((10,72,14,-3),(22,80,12,-4),(-2,78,9,-4),(16,64,7,-3),(-34,90,8,-4),(44,120,14,-5),(4,62,4,-1.5)):kopi(S[int(abs(x))%4],x,y,z,x,(s,s,s*.85))
    hv=Mat('hv',Roughness=.55);z=hv.n('SeparateXYZ',{0:hv.pos()}).outputs[2];hv.set('Base Color',hv.mix(hv.math('GREATER_THAN',hv.math('FRACT',hv.math('DIVIDE',z,7.2)),.5),(.62,.60,.56),(.42,.03,.025)));mk=Mat('mk',Base_Color=(.02,.02,.025),Roughness=.4,Metallic=.6);X,Y,Z=11,73,6
    roer([(X,Y,Z),(X,Y,Z+21)],[2.7,1.75],hv,10);roer([(X,Y,Z+21),(X,Y,Z+21.6)],[2.5,2.5],mk,10);roer([(X,Y,Z+21.6),(X,Y,Z+24.6)],[1.35,1.35],lys('lampe',(1,.82,.45),22),8);[roer([(X+1.5*math.cos(a),Y+1.5*math.sin(a),Z+21.6),(X+1.5*math.cos(a),Y+1.5*math.sin(a),Z+24.6)],.07,mk,2) for a in np.linspace(0,5.7,10)];roer([(X,Y,Z+24.6),(X,Y,Z+25.2),(X,Y,Z+27)],[2.1,1.7,.08],mk,10);lampe((X,Y-3,Z+23),5200,(1,.80,.45),1)
    e=bpy.data.materials.new('_straale');e.use_nodes=True;t=e.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');em=t.nodes.new('ShaderNodeEmission');tr=t.nodes.new('ShaderNodeBsdfTransparent');a=t.nodes.new('ShaderNodeAddShader');em.inputs[0].default_value=(1,.80,.45,1);em.inputs[1].default_value=.055;t.links.new(em.outputs[0],a.inputs[0]);t.links.new(tr.outputs[0],a.inputs[1]);t.links.new(a.outputs[0],o.inputs[0]);B=(X,Y,Z+23.1);[net('st',[(B[0],B[1],B[2]+.8),(B[0],B[1],B[2]-.8),(B[0]+dx,B[1]-20,B[2]+dz-w),(B[0]+dx,B[1]-20,B[2]+dz+w)],[(0,1,2,3)],e,False) for dx,dz,w in((-95,9,7),(-95,9,4.5),(-95,9,2.5),(90,-5,5),(90,-5,3))]
    ly=lys('_lyn',(.62,.76,1),40)
    def lyn(p,d,l,r,k):
        L=[p];n=int(l/5)
        for i in range(n):p=p+(d+Vector((R.gauss(0,.55),0,R.gauss(0,.25)))).normalized()*5;L.append(p);(lyn(p,(d+Vector((R.choice([-1,1])*.9,0,.1))).normalized(),l*.38,r*.45,k-1) if k and R.random()<.24 else None)
        if len(L)>1:roer([tuple(q) for q in L],[r*(1-.7*i/n) for i in range(len(L))],ly,1)
    if 0:lyn(Vector((-62,330,170)),Vector((.10,0,-1)),165,.75,2);lyn(Vector((78,380,170)),Vector((-.15,0,-1)),160,.5,2);
    sol(28,155,1.1,(.55,.68,1),4);sol(20,-40,.5,(.5,.6,.85),6)
    verden((-.05,(.10,.14,.20)),(.08,(.13,.17,.24)),(.3,(.045,.06,.10)),(1,(.012,.016,.03)),styrke=1.1,skyer=((.012,.015,.026),.42,3.1));taage((.10,.135,.19),50,420,.80,.9);kam((0,-6,5.0),(3,80,17),27,eks=.75,look='AgX - Punchy')
def lava_ud():
    lava()
    il=lys('spr',(1,.20,.015),4.5);R.seed(4)
    for i in range(150):
        a=R.gauss(0,.42);v=R.uniform(14,38);b=R.random()*6.28;d=Vector((math.sin(a)*math.cos(b),math.sin(a)*math.sin(b)*.5,math.cos(a)));t0=R.uniform(.1,3.);L=[]
        for k in range(7):t=t0*(.88+.12*k/6);L.append((d.x*v*t,95+d.y*v*t,41+d.z*v*t-4.9*t*t*1.4))
        if L[-1][2]>8:roer(L,[.02+.15*(k/6) for k in range(7)],il,2)
    roer([(0,95,36),(.4,95,48),(-.6,95,60),(.2,95,70)],[4.6,3.2,2.2,.5],lys('sp2',(1,.30,.03),7),6);lampe((0,86,56),420000,(1,.33,.06),6);bpy.context.scene.view_settings.exposure=.12
