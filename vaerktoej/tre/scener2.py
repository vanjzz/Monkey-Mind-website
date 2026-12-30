def snemat(navn='sne',blaa=.0):
    m=Mat(navn,Roughness=.55,Subsurface_Weight=.25,Subsurface_Scale=.25);m.set('Base Color',m.mix(m.noise(.5,6),(.80,.86,.95),(.93,.95,.98)));m.bump(m.math('ADD',m.noise(3,8,.6),m.math('MULTIPLY',m.noise(40,3),.12)),.35,.12);return m
def bjergmat():
    m=Mat('bjerg',Roughness=.8);nz=m.n('SeparateXYZ',{0:m.n('NewGeometry').outputs['Normal']}).outputs[2];k=m.ramp(m.math('ADD',nz,m.math('MULTIPLY',m.math('SUBTRACT',m.noise(.05,10,.65),.5),.55)),(.60,(0,0,0)),(.70,(1,1,1)));m.set('Base Color',m.mix(k,(.075,.07,.075),(.88,.92,.98)));m.bump(m.noise(.12,12,.65),.8,3.);return m
def hytte(m1,sn,vin,k=1,seed=0):
    "en lille bjælkehytte med sne på taget og lys i vinduerne; returnerer dele"
    o=[];w,d,h=3.2,4.2,2.5
    for z in np.arange(.15,h,.3):
        for y in(-d/2,d/2):o.append(roer([(-w/2-.2,y,z),(w/2+.2,y,z)],.16,m1,3))
        for x in(-w/2,w/2):o.append(roer([(x,-d/2-.2,z+.12),(x,d/2+.2,z+.12)],.16,m1,3))
    for s in(-1,1):
        for y in np.arange(.15,1.5,.3):q=(1-y/1.6)*w/2;o.append(roer([(-q,s*d/2,h+y),(q,s*d/2,h+y)],.15,m1,3))
    def kasse(x0,x1,y0,y1,z0,z1,m):return net('k',[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],m,False)
    for x in(-.85,.85):o.append(kasse(x-.42,x+.42,-d/2-.2,-d/2-.1,1.0,1.95,vin));o+=[roer([(x+a,-d/2-.22,.95),(x+a,-d/2-.22,2)],.035,m1,1) for a in(-.42,0,.42)]+[roer([(x-.45,-d/2-.22,z),(x+.45,-d/2-.22,z)],.035,m1,1) for z in(.98,1.48,1.98)]
    v=[];f=[];n=14
    for lag in(0,1):
        for i in range(n+1):
            u=i/n*2-1;x=u*(w/2+.75);z=h+1.85-abs(u)**1.0*2.25+(.36*(1-abs(u)**6) if lag else 0)+.05
            for y in(-d/2-.6,d/2+.6):v.append((x,y,z))
    N=(n+1)*2
    for i in range(n):f+=[(N+i*2,N+i*2+2,N+i*2+3,N+i*2+1),(i*2,i*2+1,i*2+3,i*2+2),(i*2,i*2+2,N+i*2+2,N+i*2),(i*2+1,N+i*2+1,N+i*2+3,i*2+3)]
    f+=[(0,N,N+1,1),(n*2,n*2+1,N+n*2+1,N+n*2)];o.append(net('tag',v,f,sn));o.append(kasse(.5,1.0,.4,.9,h+.8,h+2.3,m1));o.append(kasse(.45,1.05,.35,.95,h+2.3,h+2.5,sn));return o
def flyt(L,x,y,z,r,k):
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(r,4,'Z')@Matrix.Scale(k,4)
    for o in L:o.matrix_world=M@o.matrix_world
def sne():
    nulstil();sn=snemat();bj=bjergmat()
    def h(X,Y):return (stoej(X/18,Y/18,2,6,.45)-.5)*3.2*glat(3,12,np.abs(X-2*np.sin(Y*.08)))+glat(6,30,np.abs(X))*4.5-.6
    T=Terraen(-70,70,-10,130,420,460,h,sn,1.4)
    def b(X,Y):
        n=np.maximum(0,stoej(X/150+3,Y/150+1,11,9,.5,True));return -20+glat(170,420,Y)*(np.exp(-((X-30)/150)**2)*165+75+60*np.sin(X/110+1))*n**1.5*.78
    Terraen(-520,520,130,760,700,420,b,bj)
    i=Mat('is',Base_Color=(.32,.52,.64),Roughness=.10);i.set('Base Color',i.mix(i.ramp(i.noise(.35,8),(.45,(0,0,0)),(.6,(1,1,1))),(.10,.24,.33),(.80,.88,.95)));i.t.links.new(i.math('ADD',.05,i.math('MULTIPLY',i.noise(.35,8),.35)),i.b.inputs['Roughness']);net('is',[(-60,-10,-.42),(60,-10,-.42),(60,130,-.42),(-60,130,-.42)],[(0,1,2,3)],i)
    g=blad('g',(.02,.05,.03),(.04,.09,.05),.85,.6,.12);bk=bark();G=[gran(f'g{k}',g,bk,R.uniform(8,12),R.uniform(2.2,3),k) for k in range(5)]
    spred(G,T,210,lambda r:(r.gauss(0,1)*26,r.uniform(3,120)),(.55,1.3),lambda x,y:abs(x-2*math.sin(y*.08))>5.5+y*.10,.2,tip=.03)
    vi=lys('v',(1,.55,.18),7);H=hytte(bark((.16,.09,.05)),sn,vi);flyt(H,-6.4,21,T.z(-6.4,21)-.25,.55,1.15);lampe((-5.0,17.6,T.z(-5,18)+1.6),160,(1,.55,.2),.4)
    verden((-.02,(1,.72,.52)),(.08,(.92,.70,.64)),(.25,(.38,.52,.80)),(1,(.07,.18,.48)),styrke=.85,skyer=((1,.76,.66),.54,2.1));sol(14,-118,4.2,(1,.74,.50),1);taage((.62,.62,.76),45,900,.62,.8);kam((0,-7,2.3),(0,60,10),28,eks=-.45,look='AgX - Punchy')
def jul():
    nulstil();sn=snemat();F=[(1,.05,.03),(1,.55,.08),(.05,.8,.15),(.08,.3,1),(1,.25,.7)]
    def h(X,Y):return (stoej(X/14,Y/14,5,6,.45)-.5)*1.6*glat(4,14,np.abs(X))+glat(12,46,np.abs(X))*6+glat(40,90,Y)*9
    T=Terraen(-70,70,-10,130,400,440,h,sn,1.4);g=blad('g',(.010,.07,.022),(.03,.13,.04),0,.6,.15);gs=blad('gs',(.02,.05,.03),(.04,.09,.05),.95,.6,.12);bk=bark()
    BY=17;H=11.5;big=gran('stor',g,bk,H,3.9,9,2.0);kopi(big,0,BY,T.z(0,BY)-.1);z0=T.z(0,BY)
    pr=[lys(f'p{i}',f,9) for i,f in enumerate(F)];ku=[Mat(f'k{i}',Base_Color=f,Metallic=.85,Roughness=.12) for i,f in enumerate([(.8,.02,.03),(1,.62,.16),(.75,.78,.85),(.05,.25,.8)])]
    def kugle(p,r,m,s=16):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=p,segments=s,ring_count=s//2);o=bpy.context.object;o.data.materials.append(m.m);bpy.ops.object.shade_smooth();return o
    P=[gem_vaek(kugle((0,0,0),.055,m,8)) for m in pr];K=[gem_vaek(kugle((0,0,0),.20,m,32)) for m in ku]
    for i in range(520):
        u=i/520;t=u*2*math.pi*15;z=.9+u*(H-1.3);r=3.9*(1-(z-.7)/(H-.7))**.85*1.0+.08;kopi(R.choice(P),r*math.cos(t),BY+r*math.sin(t),z0+z-.28*r*.9)
    for i in range(120):
        z=R.uniform(1,H-1.4);t=R.random()*6.28;r=3.9*(1-(z-.7)/(H-.7))**.85*.95;kopi(R.choice(K),r*math.cos(t),BY+r*math.sin(t),z0+z-.3*r-.18,0,R.uniform(.7,1.15))
    gu=Mat('stj',Base_Color=(1,.65,.15),Metallic=1.,Roughness=.2);gu.b.inputs['Emission Color'].default_value=(1,.6,.15,1);gu.b.inputs['Emission Strength'].default_value=5;v=[(0,-.2,0),(0,.2,0)]+[((.75 if i%2==0 else .31)*math.sin(i*math.pi/5),0,(.75 if i%2==0 else .31)*math.cos(i*math.pi/5)) for i in range(10)];f=[(a,2+i,2+(i+1)%10) for a in(0,1) for i in range(10)];s=net('stj',v,f,gu,False);s.location=(0,BY,z0+H+.35);lampe((0,BY-1,z0+H+.4),260,(1,.7,.3),.3);lampe((0,BY-5,z0+1.6),420,(1,.55,.25),1.2)
    G=[gran(f'g{k}',gs,bk,R.uniform(7,11),R.uniform(2.,2.8),k) for k in range(4)];spred(G,T,170,lambda r:(r.gauss(0,1)*30,r.uniform(12,120)),(.6,1.2),lambda x,y:abs(x)>7.5+y*.12 or y>62,.2,tip=.03)
    vi=lys('v',(1,.52,.16),9);tr=bark((.17,.09,.05))
    for i,(x,y,r,k) in enumerate(((-9.0,17,.55,1.1),(9.4,18,-.55,1.15),(-12.5,31,.35,1.2),(12.8,33,-.4,1.2),(-5.5,41,.1,1.1),(6.2,43,-.1,1.15))):
        z=T.z(x,y)-.2;flyt(hytte(tr,sn,vi),x,y,z,r,k);lampe((x+math.sin(r)*3.6,y-math.cos(r)*3.9,z+1.7),230,(1,.52,.18),.4)
        for j in range(17):u=j/16*2-1;a=Vector((u*2.35,-2.75,4.35-abs(u)*2.25));q=Matrix.Rotation(r,3,'Z')@(a*k);kopi(R.choice(P),x+q.x,y+q.y,z+q.z-.05,0,1.5)
    for i in range(16):
        x=R.choice([-1,1])*R.uniform(.5,3.2);y=BY-R.uniform(2.2,4.4);a,b,c=[R.uniform(.35,.7) for _ in range(3)];z=T.z(x,y)-.04;m=Mat(f'g{i}',Base_Color=R.choice([(.55,.01,.02),(.02,.22,.07),(.03,.10,.4),(.85,.82,.78),(.6,.35,.05)]),Roughness=.3);rb=Mat(f'r{i}',Base_Color=R.choice([(1,.6,.12),(.85,.02,.03),(.9,.9,.92)]),Roughness=.2,Metallic=.5);bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+c/2),rotation=(0,0,R.random()*3));o=bpy.context.object;o.scale=(a,b,c);o.data.materials.append(m.m);be=o.modifiers.new('b','BEVEL');be.width=.03;be.segments=2
        for s in((1.02,.16,1.02),(.16,1.02,1.02)):k=o.copy();k.data=o.data.copy();k.data.materials.clear();k.data.materials.append(rb.m);k.scale=(a*s[0],b*s[1],c*s[2]);bpy.context.collection.objects.link(k)
        for e in(-1,1):bpy.ops.mesh.primitive_torus_add(major_radius=.09,minor_radius=.03,location=(x+e*.08,y,z+c+.08),rotation=(1.4,0,e*.5));bpy.context.object.data.materials.append(rb.m)
    verden((-.05,(.05,.07,.15)),(.08,(.03,.05,.13)),(.4,(.008,.014,.05)),(1,(.002,.004,.02)),styrke=1.);sol(38,140,.42,(.55,.7,1),1);taage((.035,.055,.13),30,200,.7);kam((0,-6.5,2.3),(0,17,6.0),26,eks=.75,look='AgX - Punchy')
def halloween():
    nulstil();bk=bark((.03,.025,.022))
    def h(X,Y):return (stoej(X/9,Y/9,3,6,.5)-.5)*1.3*glat(1,5,np.abs(X))+glat(22,60,Y)*8.5*np.exp(-((X-3)/22)**2)+glat(6,30,np.abs(X))*2
    m=Mat('jord',Roughness=.95);m.set('Base Color',m.mix(m.noise(1.5,9),(.012,.010,.008),(.05,.045,.022)));m.bump(m.noise(4,10),.9,.12);T=Terraen(-50,50,-8,120,380,420,h,m,1.4)
    # græskar
    def graeskar(navn,seed,ansigt):
        q=random.Random(seed);n,k=160,80;v=[];f=[];F=[];M=Mat(navn,Roughness=.38,Subsurface_Weight=.12,Subsurface_Scale=.08);M.set('Base Color',M.mix(M.noise(3,6),(.50,.13,.008),(.88,.32,.025)));M.bump(M.noise(18,6),.25,.02);gl=lys(navn+'g',(1,.36,.03),4.5)
        def inde(x,z):
            if not ansigt:return False
            for s in(-1,1):
                u=(x-s*.36);w=z-.20
                if w>-.12 and abs(u)<(.24-w)*.62 and w<.22:return True
            if abs(x)<(.02-z)*.8 and -.14<z<.02:return True
            b=-.30+.40*x*x;return abs(x)<.62 and b-.17*(1-abs(x)*1.2)-.03<z<b+.05 and not(abs(abs(x)-.20)<.055 and z>b-.03) and not(abs(x)<.055 and z<b-.09)
        for j in range(k+1):
            p=math.pi*j/k
            for i in range(n):
                t=2*math.pi*i/n;rb=1-.085*abs(math.cos(t*6+.3))**.45*0-.09*(1-abs(math.sin(t*6)))**2*math.sin(p);r=math.sin(p)**.86*rb;z=.80*math.cos(p)*(1-.22*math.exp(-(p*2.2)**2) if p<1.6 else 1-.18*math.exp(-((math.pi-p)*2.2)**2));v.append((r*math.cos(t),r*math.sin(t),z))
        for j in range(k):
            for i in range(n):
                q4=(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n);c=np.mean([v[a] for a in q4],0);F.append(q4) if not(c[1]<-.25 and inde(c[0],c[2])) else None
        o=net(navn,v,F,M);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.09;s.offset=-1;L=[o];st=Mat(navn+'s',Base_Color=(.08,.10,.03),Roughness=.8);L.append(roer([(0,0,.6),(.03,.02,.85),(.14,.03,1.05)],[.15,.10,.11],st))
        if ansigt:L.append(net('g',[(x*.80,y*.80,z*.80) for x,y,z in v],[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(k) for i in range(n)],gl))
        return saml(L,navn)
    A1=[graeskar(f'gr{i}',i,True) for i in range(2)];B1=graeskar('grb',5,False)
    for x,y,s,r,a in((-3.1,2.6,.95,.35,1),(-4.7,4.4,.7,.5,1),(3.2,2.2,1.05,-.32,1),(4.9,4.6,.75,-.5,1),(-2.2,.7,.42,.2,1),(2.3,.4,.40,-.3,0),(-4.3,1.4,.5,0,0),(4.6,1.6,.55,1,0),(1.9,8,.6,-.1,1),(-1.9,9.5,.62,.15,1),(2.7,15,.6,0,1),(-2.9,17,.65,.1,1),(5.8,9,.8,-.4,0),(-6.4,8,.85,.2,0)):
        z=T.z(x,y)+.62*s;kopi(R.choice(A1) if a else B1,x,y,z,r,s)
        if a:lampe((x+math.sin(r)*-1.1*s*-1,y-1.15*s,z),5*s*s,(1,.42,.08),.15)
    st=Mat('gsten',Roughness=.92);st.set('Base Color',st.mix(st.noise(1.6,9),(.05,.055,.055),(.17,.17,.16)));st.bump(st.noise(6,10),.9,.06)
    def grav(seed):
        q=random.Random(seed);w,hh,d=.42,1.25,.09;L=[(-w,0),(w,0),(w,hh-w)]+[(w*math.cos(t),hh-w+w*math.sin(t)) for t in np.linspace(0,math.pi,14)]+[(-w,hh-w)];n=len(L);return gem_vaek(net('grav',[(x,-d,z) for x,z in L]+[(x,d,z) for x,z in L],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],st,False))
    S=[grav(i) for i in range(2)];kors=saml([roer([(0,0,-.2),(0,0,1.5)],.09,st,1),roer([(-.42,0,1.05),(.42,0,1.05)],.09,st,1)],'kors')
    for _ in range(46):
        x=R.choice([-1,1])*R.uniform(2.6,17);y=R.uniform(5,34);kopi(R.choice(S+[kors]),x,y,T.z(x,y)-.1,R.gauss(0,.25),R.uniform(.9,1.35),(R.gauss(0,.10),R.gauss(0,.10)))
    D=[loevtrae(f'd{i}',bk,bk,11,i+20,0,3,.1,6,False,.75) for i in range(3)]
    for x,y,s in((-7.5,7,1.15),(8.4,8.5,1.2),(-13,17,1.3),(14,20,1.4),(-9,30,1.3),(17,36,1.5),(-20,34,1.5)):kopi(R.choice(D),x,y,T.z(x,y)-.2,R.random()*6,s)
    # det gamle hus på bakken
    hu=Mat('hus',Base_Color=(.018,.016,.022),Roughness=.85);vi=lys('v',(1,.45,.08),9)
    def kasse(x0,x1,y0,y1,z0,z1,m):return net('k',[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],m,False)
    def spids(x,y,z,w,hh):return net('sp',[(x-w,y-w,z),(x+w,y-w,z),(x+w,y+w,z),(x-w,y+w,z),(x,y,z+hh)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],hu,False)
    X,Y=1.5,62;Z=T.z(X,Y)-.5
    for x,w,hh,t in((-3.4,2.2,7,5),(.2,2.8,5.4,3.6),(3.6,1.7,10.5,6),(6.2,1.6,4.6,3.2)):
        kasse(X+x-w,X+x+w,Y-w,Y+w,Z,Z+hh,hu);spids(X+x,Y,Z+hh,w*1.22,t)
        for zz in np.arange(1.6,hh-1,2.3):
            for q in(-.45,.45):
                if R.random()<.7:kasse(X+x+q*w-.3,X+x+q*w+.3,Y-w-.06,Y-w,Z+zz,Z+zz+1.15,vi)
    gr=straa('gr',blad('gb',(.05,.045,.015),(.10,.085,.03)),.5,30,1,.3);spred([gr],T,900,lambda r:(r.gauss(0,1)*8,r.uniform(-4,26)),(.5,1.4),lambda x,y:abs(x)>1.1)
    # månen
    mm=Mat('_maane');mm.set('Base Color',(0,0,0));n=mm.noise(.012,10,.62);mm.set('Emission Color',mm.ramp(n,(.35,(.55,.40,.22)),(.62,(1,.86,.62))));mm.b.inputs['Emission Strength'].default_value=.8;bpy.ops.mesh.primitive_uv_sphere_add(radius=78,location=(-6,720,205),segments=64,ring_count=32);bpy.context.object.data.materials.append(mm.m);bpy.ops.object.shade_smooth()
    fl=Mat('_fl',Base_Color=(.004,.003,.006),Roughness=1.)
    for i in range(26): # flagermus
        x,y,z=R.gauss(-1,9),R.uniform(28,46),R.uniform(13,25);s=R.uniform(.35,.9);a=R.uniform(.1,.7);net('fl',[(x,y,z+.12*s),(x+.45*s,y,z+a*s*.7),(x+1.2*s,y,z+a*s*.35),(x+.85*s,y,z-.05*s),(x+.45*s,y,z-.02*s),(x,y,z-.22*s),(x-.45*s,y,z-.02*s),(x-.85*s,y,z-.05*s),(x-1.2*s,y,z+a*s*.35),(x-.45*s,y,z+a*s*.7)],[(0,1,4,5),(1,2,3,4),(0,5,6,9),(9,6,7,8)],fl,False)
    verden((-.05,(.13,.05,.10)),(.12,(.07,.03,.10)),(.45,(.018,.010,.045)),(1,(.004,.003,.015)),styrke=1.,skyer=((.10,.05,.10),.52,2.4));sol(17,180,.9,(1,.72,.48),2);taage((.12,.06,.115),7,110,.80,.7);kam((0,-6,1.7),(0,30,7.2),27,eks=.75)
def paaske():
    nulstil();g1=blad('gr1',(.05,.19,.012),(.14,.32,.03),0,.45,.45)
    def h(X,Y):return (stoej(X/16,Y/16,2,5,.4)-.5)*2.2+glat(3,20,np.abs(X))*1.4+(stoej(X/70,Y/70,6,4,.4)-.5)*26*glat(25,90,Y)
    m=Mat('eng',Roughness=.9);m.set('Base Color',m.mix(m.noise(.4,7),(.05,.14,.012),(.13,.26,.03)));m.bump(m.noise(5,8),.7,.1);T=Terraen(-110,110,-7,240,420,460,h,m,1.6)
    G=[straa(f's{i}',g1,.34,46,i,.30) for i in range(4)];spred(G,T,5200,lambda r:(r.gauss(0,1)*(4+0),r.uniform(-5.4,13)),(.6,1.3),None,.02);spred(G,T,1800,lambda r:(r.uniform(-16,16),r.uniform(8,30)),(1.1,2.1),None,.02)
    FV=[(.95,.32,.55),(.25,.62,.95),(1,.78,.14),(.55,.36,.9),(.28,.82,.55),(1,.45,.2)]
    def aeg(i):
        a,b=FV[i%6],R.choice([(1,1,.96),FV[(i+2)%6],FV[(i+3)%6]]);M=Mat(f'aeg{i}',Roughness=.18,Coat_Weight=.8,Coat_Roughness=.08);c=M.n('TexCoord').outputs['Object'];s=M.n('SeparateXYZ',{0:c});z=s.outputs[2];an=M.n('Math',{0:s.outputs[1],1:s.outputs[0]},operation='ARCTAN2').outputs[0]
        if i%3==0:k=M.math('GREATER_THAN',M.math('SINE',M.math('MULTIPLY',z,13)),.25)
        elif i%3==1:k=M.math('GREATER_THAN',M.math('SINE',M.math('ADD',M.math('MULTIPLY',z,15),M.math('MULTIPLY',M.math('PINGPONG',M.math('MULTIPLY',an,2.546),1.),2.6))),.2)
        else:k=M.math('LESS_THAN',M.n('TexVoronoi',{'Vector':c,'Scale':3.2}).outputs['Distance'],.24)
        M.set('Base Color',M.mix(k,a,b));bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=64,ring_count=40);o=bpy.context.object
        for v in o.data.vertices:q=v.co.z;v.co.x*=.76*(1-.17*q);v.co.y*=.76*(1-.17*q)
        o.data.materials.append(M.m);bpy.ops.object.shade_smooth();return gem_vaek(o)
    E_=[aeg(i) for i in range(12)]
    for i,(x,y,s) in enumerate(((-2.9,1.6,.62),(-4.1,2.7,.75),(-1.9,.5,.36),(3.0,1.3,.64),(4.3,2.6,.8),(2.0,.2,.38),(-3.4,.2,.42),(3.7,.0,.40),(-5.9,3.9,.7),(6.1,4.2,.72),(-1.5,4.2,.40),(1.7,4.7,.42),(-2.8,6.6,.5),(3.2,7.4,.5),(.9,9.5,.45),(-6.6,8,.6),(7,9.3,.65))):kopi(E_[i%12],x,y,T.z(x,y)+s*.72,R.random()*6,s,(R.gauss(0,.35),R.gauss(0,.35)))
    def tulipan(i,f):
        P=Mat(f'tu{i}',Roughness=.4,Subsurface_Weight=.2,Subsurface_Scale=.05);P.set('Base Color',P.mix(P.noise(9,3),f,tuple(min(1,x*1.3+.05) for x in f)));o=[roer([(0,0,0),(.02,.01,.3),(.0,.02,.58)],[.014,.012,.013],g1,2)]
        for k in range(6):
            a=k*math.pi/3;r0=.085 if k%2 else .072;v=[];f_=[]
            for u in range(7):
                t=u/6;z=.57+.20*t;r=r0*math.sin(math.pi*(.18+.62*t))**.8*1.15;w=.075*math.sin(math.pi*min(1,.15+.83*t))**.7+.002
                for q in(-1,0,1):b=a+q*w/max(r,.03)*.62;v.append((r*math.cos(b),r*math.sin(b),z))
            o.append(net('b',v,[(u*3+q,u*3+q+1,u*3+q+4,u*3+q+3) for u in range(6) for q in(0,1)],P))
        for a in(0,2.4):v=[];[v.extend([(math.cos(a)*(.02+.20*t*t)-math.sin(a)*.03*math.sin(math.pi*t),math.sin(a)*(.02+.20*t*t)+math.cos(a)*.03*math.sin(math.pi*t),.42*t),(math.cos(a)*(.02+.20*t*t)+math.sin(a)*.03*math.sin(math.pi*t),math.sin(a)*(.02+.20*t*t)-math.cos(a)*.03*math.sin(math.pi*t),.42*t)]) for t in np.linspace(0,1,8)];o.append(net('b',v,[(k*2,k*2+1,k*2+3,k*2+2) for k in range(7)],g1))
        return saml(o,f'tul{i}')
    TU=[tulipan(i,f) for i,f in enumerate([(.85,.05,.10),(1,.65,.04),(.9,.25,.5),(.95,.9,.85),(.5,.12,.6)])];spred(TU,T,430,lambda r:(r.choice([-1,1])*abs(r.gauss(4.2,3)),r.uniform(-2,15)),(.95,1.5),lambda x,y:abs(x)>1.2,.02,tip=.08)
    kb=blad('kb',(.95,.50,.62),(1,.80,.86),0,.5,.45);bk=bark((.10,.065,.055));K=[loevtrae(f'k{i}',kb,bk,7.5,i+3,26000,3.4,.12,5) for i in range(3)]
    for x,y,s in((-9.5,9,1.1),(9.8,10,1.15),(-15,19,1.2),(15.5,21,1.3),(-8,31,1.2),(9.5,35,1.25),(-22,36,1.3),(24,40,1.4),(1,58,1.2),(-14,62,1.4),(16,66,1.4)):kopi(R.choice(K),x,y,T.z(x,y)-.1,R.random()*6,s)
    verden((-.02,(.95,.86,.72)),(.06,(.72,.84,.93)),(.3,(.22,.50,.88)),(1,(.06,.24,.62)),styrke=.9,skyer=((1,.97,.93),.54,1.9));sol(27,-148,4.2,(1,.86,.64),1);taage((.80,.84,.80),25,260,.62);kam((0,-6.2,1.55),(0,22,2.9),29,eks=.45,look='AgX - Punchy',dof=9,blaende=1.6)
def oerken():
    nulstil()
    def klit(X,Y):
        a=X*.86+Y*.5+9*stoej(X/60,Y/60,3,3,.4);b=(a/34)%1;p=np.where(b<.72,(b/.72)**1.5,1-((b-.72)/.28)**.8);return p*8.5*(.45+.9*stoej(X/80,Y/80,8,3,.4))
    def h(X,Y):return (klit(X,Y)-2.5)*glat(6,40,np.hypot(X*1.2,Y+4))+(stoej(X/10,Y/10,2,4,.4)-.5)*.9
    m=Mat('sand',Roughness=.88);p=m.pos();m.set('Base Color',m.mix(m.noise(.08,6),(.58,.25,.085),(.76,.40,.16)));w=m.n('TexWave',{'Vector':p,'Scale':1.35,'Distortion':5,'Detail':3,'Detail Scale':.55},bands_direction='DIAGONAL');m.bump(m.math('ADD',w.outputs[1],m.math('MULTIPLY',m.noise(30,4),.25)),.42,.10);T=Terraen(-170,170,-9,330,640,700,h,m,1.7)
    k=Mat('klippe',Roughness=.92);s=k.n('SeparateXYZ',{0:k.pos()});l=k.noise(1.,8,.6,k.n('CombineXYZ',{0:k.math('MULTIPLY',s.outputs[0],.012),1:k.math('MULTIPLY',s.outputs[1],.012),2:k.math('MULTIPLY',s.outputs[2],.13)}).outputs[0]);k.set('Base Color',k.ramp(l,(.35,(.24,.065,.028)),(.5,(.48,.16,.055)),(.62,(.62,.27,.11))));k.bump(k.math('ADD',l,k.noise(.12,12,.65)),.9,3.)
    def mesa(x,y,b,hh,sd):
        def f(X,Y):r=np.hypot((X-x)/b,(Y-y)/b*1.2)+.34*(stoej(X/26+sd,Y/26,sd,6,.55,True)-.6);v=glat(1.0,.80,r)*hh*.72+glat(.76,.70,r)*hh*.28+glat(1.9,.9,r)*hh*.24;return v-3+stoej(X/9,Y/9,sd,5)*1.6
        Terraen(x-b*2,x+b*2,y-b*2,y+b*2,260,260,f,k)
    mesa(4,330,42,86,3);mesa(-125,390,60,74,5);mesa(118,300,30,72,8);mesa(170,450,80,66,9);mesa(-52,480,34,92,12)
    kg=Mat('kaktus',Roughness=.6);kg.set('Base Color',kg.mix(kg.noise(3,6),(.035,.095,.03),(.10,.19,.06)));pi=Mat('pig',Base_Color=(.75,.66,.45),Roughness=.6)
    def kaktus(seed,hh):
        q=random.Random(seed);o=[]
        def soejle(L,r):
            n=len(L);S=60;v=[];f=[]
            for i,p in enumerate(L):
                t=(Vector(L[min(n-1,i+1)])-Vector(L[max(0,i-1)])).normalized();a=t.cross(Vector((0,1,.01))).normalized();b=t.cross(a);e=min(1,((n-1-i)/2.6+.02))**.5*min(1,.8+i*.1)
                for s in range(S):w=2*math.pi*s/S;rr=r*e*(1+.13*math.cos(w*15));v.append(tuple(Vector(p)+a*rr*math.cos(w)+b*rr*math.sin(w)))
                if i%1==0 and i<n-1:
                    for s in range(15):
                        w=2*math.pi*s/15;c=Vector(p)+(a*math.cos(w)+b*math.sin(w))*r*e*1.12
                        for _ in range(3):d=(a*math.cos(w)+b*math.sin(w)+Vector((q.gauss(0,.6),q.gauss(0,.6),q.gauss(0,.6)))).normalized()*.10;P.append((c,c+d))
            f=[(i*S+s,i*S+(s+1)%S,(i+1)*S+(s+1)%S,(i+1)*S+s) for i in range(n-1) for s in range(S)];o.append(net('k',v,f,kg))
        P=[];soejle([(0,0,z) for z in np.linspace(-.3,hh,26)],.29)
        for i in range(q.choice([2,3])):
            a=q.choice([0,math.pi])+q.gauss(0,.4);z=hh*q.uniform(.35,.6);l=hh*q.uniform(.22,.42);c,s=math.cos(a),math.sin(a);soejle([(c*.95*math.sin(t),s*.95*math.sin(t),z+.45*(1-math.cos(t))) for t in np.linspace(.1,math.pi/2,9)]+[(c*.95,s*.95,z+.45+u) for u in np.linspace(.1,l,14)],.20)
        v=[];f=[]
        for a,b in P:I=len(v);d=(b-a).orthogonal().normalized()*.004;v+=[tuple(a-d),tuple(a+d),tuple(b)];f.append((I,I+1,I+2))
        o.append(net('p',v,f,pi,False));return saml(o,f'kk{seed}')
    KA=[kaktus(i,R.uniform(4,6)) for i in range(4)]
    for i,(x,y,s) in enumerate(((-6.8,6,1.15),(7.4,7.5,1.2),(-10.5,14,1.1),(12,18,1.1),(-17,30,1.2),(20,36,1.2),(-9,42,1),(9,55,1.1))):kopi(KA[i%4],x,y,T.z(x,y)-.1,R.gauss(0,.4),s)
    st=Mat('st',Roughness=.9);st.set('Base Color',st.mix(st.noise(1.5,9),(.24,.10,.05),(.50,.25,.12)));st.bump(st.noise(4,10),.9,.12);S=[sten(f's{i}',st,i) for i in range(3)];spred(S,T,60,lambda r:(r.gauss(0,1)*11,r.uniform(-3,34)),(.08,.7),lambda x,y:abs(x)>1.8,.25);gr=straa('gr',blad('tg',(.30,.22,.07),(.50,.38,.14)),.55,34,1,.16);spred([gr],T,110,lambda r:(r.gauss(0,1)*11,r.uniform(-3,38)),(.6,1.4),lambda x,y:abs(x)>1.5)
    verden((-.02,(1,.50,.20)),(.07,(.95,.52,.32)),(.25,(.42,.32,.45)),(1,(.07,.09,.28)),styrke=.85,skyer=((1,.45,.25),.55,2.2));sol(13,-112,4.8,(1,.62,.33),1);taage((.86,.42,.23),60,760,.68);kam((0,-6.6,2.2),(0,90,15),27,eks=-.25)
def rummet():
    nulstil();q=np.random.default_rng(3);KR=[(q.uniform(-70,70),6+q.random()**1.4*190,2.+q.pareto(1.6)*2.4) for _ in range(150)]
    KR=[(x,y,min(r,17)) for x,y,r in KR if abs(x)>r*.9+1 or y>30]
    def h(X,Y):
        z=(stoej(X/40,Y/40,4,7,.45)-.5)*9*glat(4,30,np.hypot(X,Y))+(stoej(X/5,Y/5,7,5,.5)-.5)*.5
        for x,y,r in KR:d=np.hypot(X-x,Y-y)/r;z+=np.where(d<1,(d*d-1)*r*.24,0)+np.exp(-((d-1)/.20)**2)*r*.085
        return z+glat(120,210,Y)*(stoej(X/45,Y/45,9,7,.5,True))*34
    m=Mat('maane',Roughness=.95);m.set('Base Color',m.mix(m.noise(.25,9),(.13,.125,.13),(.30,.29,.29)));m.bump(m.math('ADD',m.noise(1.6,12,.65),m.math('MULTIPLY',m.noise(16,6),.2)),.75,.25);T=Terraen(-160,160,-9,260,620,700,h,m,1.5);S=[sten(f's{i}',m,i) for i in range(4)];spred(S,T,320,lambda r:(r.gauss(0,1)*18,r.uniform(-4,90)),(.05,.75),lambda x,y:abs(x)>1.,.2)
    p=Mat('_planet',Roughness=.7);co=p.n('TexCoord').outputs['Object'];s=p.n('SeparateXYZ',{0:co});v=p.math('ADD',p.math('MULTIPLY',s.outputs[2],5.2),p.math('MULTIPLY',p.noise(2.2,10,.6,co,1.),.95));p.set('Base Color',p.ramp(p.math('FRACT',p.math('MULTIPLY',v,.42)),(0,(.32,.12,.42)),(.22,(.75,.34,.42)),(.42,(.92,.62,.42)),(.6,(.62,.26,.36)),(.8,(.30,.14,.46)),(1,(.32,.12,.42))))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=128,ring_count=64);o=bpy.context.object;o.data.materials.append(p.m);bpy.ops.object.shade_smooth();M=Matrix.Translation((40,900,345))@Euler((.42,.38,0)).to_matrix().to_4x4();o.matrix_world=M@Matrix.Scale(165,4)
    r=Mat('_ring',Roughness=.9);c=r.n('TexCoord').outputs['Object'];d=r.n('VectorMath',{0:c},operation='LENGTH').outputs['Value'];a=r.noise(9,8,.7,r.n('CombineXYZ',{0:d}).outputs[0]);r.set('Base Color',r.mix(a,(.45,.30,.35),(.95,.80,.68)));r.t.links.new(r.ramp(a,(.36,(.03,.03,.03)),(.60,(.92,.92,.92))),r.b.inputs['Alpha']);n=160;net('ring',[(k*math.cos(t),k*math.sin(t),0) for t in np.linspace(0,2*math.pi,n,endpoint=False) for k in(1.32,2.15)],[(i*2,i*2+1,(i*2+3)%(2*n),(i*2+2)%(2*n)) for i in range(n)],r).matrix_world=M@Matrix.Scale(165,4)
    p2=Mat('_p2',Roughness=.8);p2.set('Base Color',p2.mix(p2.noise(.05,10,.6),(.08,.22,.40),(.55,.70,.72)));bpy.ops.mesh.primitive_uv_sphere_add(radius=34,location=(-330,820,330),segments=64,ring_count=32);bpy.context.object.data.materials.append(p2.m);bpy.ops.object.shade_smooth()
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;N=w.node_tree;b=N.nodes['Background'];c=N.nodes.new('ShaderNodeTexCoord');L=N.links.new
    def nn(sc,lo,hi,f0,f1,det=10,dist=.8):
        x=N.nodes.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=sc;x.inputs['Detail'].default_value=det;x.inputs['Roughness'].default_value=.62;x.inputs['Distortion'].default_value=dist;L(c.outputs['Generated'],x.inputs['Vector']);r=N.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=lo;r.color_ramp.elements[1].position=hi;r.color_ramp.elements[0].color=(*f0,1);r.color_ramp.elements[1].color=(*f1,1);L(x.outputs[0],r.inputs[0]);return r.outputs[0]
    def plus(a,b_):x=N.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='ADD';x.inputs[0].default_value=1;L(a,x.inputs[6]);L(b_,x.inputs[7]);return x.outputs[2]
    vo=N.nodes.new('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=170;L(c.outputs['Generated'],vo.inputs['Vector']);r=N.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.0;r.color_ramp.elements[0].color=(3.5,3.5,4,1);r.color_ramp.elements[1].position=.075;r.color_ramp.elements[1].color=(0,0,0,1);L(vo.outputs['Distance'],r.inputs[0])
    L(plus(plus(nn(1.7,.45,.80,(.002,.002,.008),(.16,.035,.30)),nn(2.3,.50,.85,(0,0,0),(.02,.20,.34))),r.outputs[0]),b.inputs[0]);b.inputs[1].default_value=1.
    sol(20,-68,4.5,(1,.95,.88),.4);lampe((0,40,60),0,(1,1,1));kam((0,-6.8,2.6),(0,90,27),25,eks=-.1)
