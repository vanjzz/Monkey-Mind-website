# Linjerne øverst: hver er et stykke snor, der kan gentages uden synlig samling. 14 enheder bred, 1400 x 260 punkter.
from scener import *
import scener as _s
L=14.
def gentag(L0):
    bpy.context.view_layer.update()
    for o in list(L0):
        for s in(-1,1):k=o.copy();bpy.context.collection.objects.link(k);k.matrix_world=Matrix.Translation((s*L,0,0))@o.matrix_world;k.hide_render=False
def reb(m,R0=.10,r=.095,om=22,n=3,y=0,z=0,amp=0,o=0):
    ud=[]
    for i in range(n):
        P=[]
        for k in range(1201):x=-L*.75+L*1.5*k/1200;a=2*math.pi*(om*x/L+i/n);P.append((x,y+R0*math.sin(a),z+R0*math.cos(a)+amp*math.sin(2*math.pi*(2*x/L)+o)))
        ud.append(roer(P,r,m,5))
    return ud
def hamp(f=(.42,.28,.14)):
    m=Mat('hamp',Roughness=.9);p=m.pos();w=m.n('TexWave',{'Vector':p,'Scale':9,'Distortion':2.5,'Detail':4},bands_direction='DIAGONAL').outputs[1];n=m.noise(6,8);m.set('Base Color',m.mix(m.math('ADD',m.math('MULTIPLY',w,.5),m.math('MULTIPLY',n,.5)),tuple(x*.38 for x in f),tuple(min(1,x*1.5) for x in f)));m.bump(w,.8,.025);return m
def sæt(o,x,y,z,r=(0,0,0),s=1):
    for dx in(-L,0,L):
        if abs(x+dx)<L*.75:k=bpy.data.objects.new('k',o.data);bpy.context.collection.objects.link(k);k.matrix_world=Matrix.Translation((x+dx,y,z))@Euler(r).to_matrix().to_4x4()@Matrix.Scale(s,4)
def kugle(m,r=1,z=1.):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=40,ring_count=24);o=bpy.context.object;o.scale=(1,1,z);bpy.ops.object.transform_apply(scale=True);o.data.materials.append(m.m);bpy.ops.object.shade_smooth();return gem_vaek(o)
def loev(m,l=1.,b=.42,seed=0):
    v=[];n=12
    for i in range(n+1):
        t=i/n;w=b*math.sin(math.pi*min(1,t*.93+.04))**.75;z=.16*math.sin(t*2.6)
        for q in(-1,-.5,0,.5,1):v.append((q*w,l*t,z+abs(q)*w*.32))
    return gem_vaek(net('lv',v,[(i*5+j,i*5+j+1,i*5+j+6,i*5+j+5) for i in range(n) for j in range(4)],m))
def blomst(mb,mg,n=5,b=.5):
    o=[]
    for i in range(n):k=loev(mb,1,b);k.hide_render=False;k.matrix_world=Euler((.35,0,2*math.pi*i/n)).to_matrix().to_4x4();o.append(k)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.17,location=(0,0,.06),segments=16,ring_count=10);c=bpy.context.object;c.data.materials.append(mg.m);o.append(c);return saml(o,'bl')
def bladsnor(mB,n,l,sp=.13,op=.35):
    for i in range(n):
        x=L*(i+R.random())/n-L/2;a=R.uniform(math.pi*.72,math.pi*1.28) if R.random()>op else R.uniform(-.9,.9);s=R.uniform(.65,1.15)*l*(.72 if abs(a)<1 else 1);sæt(R.choice(mB),x,-R.uniform(.06,.24),R.uniform(-sp,sp),(math.pi/2+R.gauss(0,.35),R.gauss(0,.4),a) if 0 else (math.pi/2+R.gauss(0,.3),a,0),s)
def start():
    nulstil();verden((-1,(.10,.10,.11)),(0,(.35,.36,.38)),(1,(.95,.95,1)),styrke=.55);sol(48,-28,3.6,(1,.93,.82),4);sol(20,150,1.1,(.7,.85,1),6)
def slut(f,eks=.75):
    s=bpy.context.scene;kam((0,-20,-.62),(0,0,-.62),50,eks=eks,look='AgX - Punchy');c=s.camera.data;c.type='ORTHO';c.ortho_scale=L;s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA';rend(f,1400,int(sys.argv[3]) if len(sys.argv)>3 else 40,260)
def s_jungle():
    start();b=bark((.13,.085,.045));reb(b,.10,.085,7,2);g=blad('g',(.03,.13,.02),(.10,.27,.04),0,.4,.35);g.b.inputs['Coat Weight'].default_value=.25;LV=[loev(g,1,.34),loev(g,1,.44),loev(g,1,.26)];bladsnor(LV,78,.62)
    for i in range(6):
        x=L*(i+R.random()*.7)/6-L/2;h=R.uniform(.6,1.35);
        for dx in(-L,0,L):roer([(x+dx+.05*math.sin(k*1.1),-.05,-.05-h*k/8) for k in range(9)],.022,g)
        for k in range(int(h/.13)):sæt(R.choice(LV),x+.05*math.sin(k*1.1),-.07,-.12-k*.13,(math.pi/2,math.pi+(1 if k%2 else -1)*R.uniform(.6,1.1),0),R.uniform(.20,.32))
    gu=Mat('gu',Base_Color=(1,.62,.05),Roughness=.6)
    for i,f in enumerate([(.95,.12,.38),(1,.55,.04),(.93,.9,.95)]):
        bl=blomst(Mat(f'b{i}',Base_Color=f,Roughness=.5,Subsurface_Weight=.2,Subsurface_Scale=.05),gu);[sæt(bl,L*(i+k*3+R.random()*.6)/9-L/2,-.42,R.uniform(-.12,.05),(math.pi/2+R.gauss(0,.3),R.random()*6,0),R.uniform(.22,.30)) for k in range(3)]
def s_dag():
    start();reb(hamp((.60,.44,.25)),.10,.098,20);g=blad('g',(.06,.20,.02),(.18,.36,.05),0,.4,.35);v=[];f=[]
    for s in range(1,15): # et lille palmeblad
        t=s/15;w=.50*math.sin(math.pi*min(1,t*.8+.18))
        for q in(-1,1):I=len(v);v+=[(0,t-.022,0),(0,t+.022,0),(q*w*.6,t+w*.30+.02,.05),(q*w,t+w*.42,-.04),(q*w*.6,t+w*.30-.03,.05)];f+=[(I,I+1,I+2,I+4),(I+4,I+2,I+3)]
    v+=[(-.012,-.1,0),(.012,-.1,0),(.006,1,0),(-.006,1,0)];f.append((len(v)-4,len(v)-3,len(v)-2,len(v)-1));P=gem_vaek(net('p',v,f,g));gu=Mat('gu',Base_Color=(1,.75,.08),Roughness=.6);B=[blomst(Mat(f'b{i}',Base_Color=q,Roughness=.45,Subsurface_Weight=.2,Subsurface_Scale=.05),gu,5,.55) for i,q in enumerate([(1,.10,.22),(1,.93,.88),(1,.45,.08)])]
    for i in range(7):
        x=L*(i+.5)/7-L/2
        for a in(-2.35,-2.8,-3.3,-3.85):sæt(P,x,-.16,-.02,(math.pi/2+R.gauss(0,.2),a+R.gauss(0,.12),0),R.uniform(.62,.86))
        for d,k in((-.17,0),(.17,1),(0,2)):sæt(B[(i+k)%3],x+d,-.36-.05*k,-.02-.13*(k==2),(math.pi/2,R.random()*6,0),.21)
def s_oerken():
    start();reb(hamp((.46,.28,.13)),.12,.115,18);h=hamp((.40,.23,.10));fj=[Mat(f'f{i}',Base_Color=q,Roughness=.7) for i,q in enumerate([(.62,.12,.05),(.05,.35,.38),(.85,.52,.12)])];tr=Mat('ko',Base_Color=(.80,.74,.62),Roughness=.5);k=kugle(tr,1)
    for i in range(8):
        x=L*(i+.5)/8-L/2
        for q in range(5):bpy.ops.mesh.primitive_torus_add(major_radius=.24,minor_radius=.05,location=(x+(q-2)*.085,0,0),rotation=(0,math.pi/2,0));o=bpy.context.object;o.data.materials.append(h.m);bpy.ops.object.shade_smooth()
        if i%2==0:
            for q in range(9):roer([(x+(q-4)*.045,-.1,-.2),(x+(q-4)*.06+R.gauss(0,.02),-.1,-.5),(x+(q-4)*.07+R.gauss(0,.04),-.1,-.75-R.random()*.15)],.022,fj[(i//2)%3])
            for q,f in enumerate((0,1,2)):pass
            sæt(kugle(fj[(i//2+1)%3]),x,-.16,-.28,(0,0,0),.10)
def s_sne():
    start();reb(hamp((.36,.25,.16)),.10,.095,20);s=snemat();i_=Mat('is',Base_Color=(.80,.92,1),Roughness=.05,IOR=1.31,Transmission_Weight=.35);k=kugle(s,1,.62)
    for i in range(210):x=L*i/210-L/2;a=.5+.5*math.sin(2*math.pi*3*i/210+1)+.3*math.sin(2*math.pi*11*i/210);sæt(k,x,R.gauss(-.02,.03),.12+.05*a,(0,0,0),.11+.10*max(0,a)+R.uniform(0,.03))
    for i in range(56):
        x=L*(i+R.random()*.8)/56-L/2;h=R.uniform(.12,.5)*(1+R.random()**3*1.5);r=.035+h*.055
        for dx in(-L,0,L):
            if abs(x+dx)<L*.75:roer([(x+dx,-.05,-.12),(x+dx,-.05,-.12-h*.3),(x+dx+.01,-.05,-.12-h*.7),(x+dx,-.05,-.14-h)],[r,r*.78,r*.38,.004],i_,6)
def s_jul():
    start();g=blad('g',(.012,.085,.025),(.04,.17,.045),0,.6,.1);v=[];f=[]
    for i in range(24000):
        x=L*1.5*(R.random()-.5);a=R.random()*6.283;l=R.uniform(.22,.40);d=Vector((R.gauss(.45,.35),math.cos(a),math.sin(a))).normalized();p=Vector((x,0,0));s=d.orthogonal().normalized()*.011;I=len(v);v+=[p-s,p+s,p+d*l];f.append((I,I+1,I+2))
    net('naal',v,f,g,False);roer([(-L,0,0),(L,0,0)],.05,bark());F=[(1,.03,.02),(1,.50,.06),(.05,.8,.12),(.08,.28,1),(1,.2,.65)];P=[kugle(lys(f'p{i}',q,2.2),1,1.4) for i,q in enumerate(F)]
    for i in range(35):x=L*(i+.5)/35-L/2;z=-.20+.16*math.sin(2*math.pi*5*(i+.5)/35);sæt(P[i%5],x,-.30,z,(0,0,0),.055);[lampe((x+dx,-.42,z),1.1,F[i%5],.05) for dx in(-L,0,L) if abs(x+dx)<L*.6]
    K=[kugle(Mat(f'k{i}',Base_Color=q,Metallic=.9,Roughness=.12),1) for i,q in enumerate([(.8,.015,.03),(1,.60,.14),(.8,.82,.9)])];gu=Mat('gu',Base_Color=(1,.65,.2),Metallic=1.,Roughness=.2)
    for i in range(9):
        x=L*(i+.5)/9-L/2;s=R.uniform(.17,.24);z=-.30-s-R.uniform(0,.28);sæt(K[i%3],x,-.26,z,(0,0,0),s);[roer([(x+dx,-.2,0),(x+dx,-.26,z+s)],.012,gu) for dx in(-L,0,L) if abs(x+dx)<L*.6]
    rø=Mat('sl',Base_Color=(.70,.01,.02),Roughness=.35)
    for i in range(3):
        x=L*(i)/3-L/2+.8
        for q in(-1,1):
            for dx in(-L,0,L):
                if abs(x+dx)>L*.6:continue
                o=roer([(x+dx,-.34,-.02),(x+dx+q*.24,-.44,.17),(x+dx+q*.42,-.38,.04),(x+dx+q*.24,-.36,-.10),(x+dx,-.34,-.02)],.065,rø);roer([(x+dx,-.36,-.02),(x+dx+q*.12,-.40,-.3),(x+dx+q*.22,-.38,-.55)],[.06,.06,.075],rø)
        sæt(kugle(rø),x,-.42,-.02,(0,0,0),.09)
def s_halloween():
    start();b=bark((.045,.035,.032));reb(b,.09,.08,6,2);t=roer([(0,0,0),(0,0,.12),(.02,0,.24)],[.03,.018,.002],b);t=saml([t],'torn')
    for i in range(60):sæt(t,L*(i+R.random())/60-L/2,-.08,R.uniform(-.1,.1),(0,R.uniform(0,6.3),0),R.uniform(.7,1.5))
    sp=Mat('spind',Base_Color=(.8,.8,.88),Roughness=.6)
    for i in range(5):
        x0=L*(i+.25)/5-L/2;b_=1.5
        for dx in(-L,0,L):
            if abs(x0+dx)>L*.7:continue
            x=x0+dx;T=[(x+b_*math.cos(a),-.05,-b_*.8*math.sin(a)) for a in np.linspace(0,math.pi/2,7)]
            for p in T:roer([(x,-.05,0),p],.006,sp,1)
            for k in range(2,9):
                q=k/9;L_=[]
                for a,c in zip(T,T[1:]):
                    for u in(0,.5):m=Vector(a).lerp(Vector(c),u)-Vector((x,-.05,0));L_.append(Vector((x,-.05,0))+m*q*(1-.10*(u==.5)))
                roer([tuple(p) for p in L_]+[tuple(Vector((x,-.05,0))+(Vector(T[-1])-Vector((x,-.05,0)))*q)],.005,sp,1)
    o_=Mat('or',Roughness=.4,Subsurface_Weight=.15,Subsurface_Scale=.05);o_.set('Base Color',o_.mix(o_.noise(4,5),(.55,.13,.01),(.95,.33,.03)));v=[];n,k=72,30
    for j in range(k+1):
        for i in range(n):p=math.pi*j/k;a=2*math.pi*i/n;r=math.sin(p)**.85*(1-.12*(1-abs(math.sin(a*5)))**2);v.append((r*math.cos(a),r*math.sin(a),.8*math.cos(p)))
    g=net('gr',v,[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(k) for i in range(n)],o_);st=roer([(0,0,.6),(.05,0,.95),(.2,0,1.15)],[.16,.10,.12],Mat('s',Base_Color=(.10,.12,.03),Roughness=.8));ly=lys('ly',(1,.45,.04),2.6);A=[]
    for q in(-1,1):A.append(net('o',[(q*.36-.17,-.95,.10),(q*.36+.17,-.95,.10),(q*.36,-.88,.40)],[(0,1,2)],ly,False))
    A.append(net('m',[(-.52,-.90,-.12),(-.28,-.99,-.22),(-.14,-1.02,-.14),(0,-1.02,-.24),(.14,-1.02,-.14),(.28,-.99,-.22),(.52,-.90,-.12),(.30,-.93,-.44),(0,-.96,-.52),(-.30,-.93,-.44)],[tuple(range(10))],ly,False));G=saml([g,st]+A,'gr')
    for i in range(7):
        x=L*(i+.6)/7-L/2;s=R.uniform(.20,.27);h=R.uniform(.45,.8);sæt(G,x,-.1,-h,(0,0,R.gauss(0,.3)),s);[roer([(x+dx,-.08,0),(x+dx+.03,-.1,-h+s*1.05)],.012,b) for dx in(-L,0,L) if abs(x+dx)<L*.6]
def s_paaske():
    start();b=bark((.12,.08,.05));reb(b,.075,.065,8,2);g=blad('g',(.07,.22,.02),(.20,.42,.06),0,.4,.4);bladsnor([loev(g,1,.32),loev(g,1,.42)],64,.36);gu=Mat('gu',Base_Color=(1,.72,.08),Roughness=.6);B=[blomst(Mat(f'b{i}',Base_Color=q,Roughness=.5,Subsurface_Weight=.25,Subsurface_Scale=.05),gu,5,.6) for i,q in enumerate([(1,.55,.68),(1,.90,.92),(.98,.80,.15)])]
    for i in range(38):x=L*(i+R.random()*.7)/38-L/2;sæt(R.choice(B[:2] if R.random()<.8 else B),x,-.28,R.uniform(-.17,.17),(math.pi/2+R.gauss(0,.35),R.random()*6,0),R.uniform(.12,.20))
    FV=[(.95,.32,.55),(.25,.62,.95),(1,.78,.14),(.55,.36,.9),(.28,.82,.55),(1,.45,.2)];sn=Mat('sn',Base_Color=(.95,.9,.85),Roughness=.6)
    for i in range(8):
        M=Mat(f'ae{i}',Roughness=.16,Coat_Weight=.8);z=M.n('SeparateXYZ',{0:M.n('TexCoord').outputs['Object']}).outputs[2];M.set('Base Color',M.mix(M.math('GREATER_THAN',M.math('SINE',M.math('MULTIPLY',z,14)),.3),FV[i%6],(1,1,.96) if i%2 else FV[(i+2)%6]));o=kugle(M,1)
        for v in o.data.vertices:q=v.co.z;v.co.x*=.76*(1-.17*q);v.co.y*=.76*(1-.17*q)
        x=L*(i+.5)/8-L/2;h=R.uniform(.55,.95);s=.25;sæt(o,x,-.1,-h,(0,R.gauss(0,.12),0),s);[roer([(x+dx,-.05,0),(x+dx,-.1,-h+s)],.012,sn) for dx in(-L,0,L) if abs(x+dx)<L*.6]
def s_neonby():
    start();bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.25;mk=Mat('mk',Base_Color=(.015,.015,.02),Roughness=.35,Coat_Weight=.5);me=Mat('me',Base_Color=(.6,.6,.65),Metallic=1.,Roughness=.22);roer([(-L,.12,.10),(L,.12,.10)],.085,mk,6);F=[(1,.05,.55),(.05,.75,1),(.50,.18,1),(1,.55,.05)]
    for i in range(4):
        x0=L*i/4-L/2;f=F[i]
        for dx in(-L,0,L):
            a,b=x0+dx+.28,x0+dx+L/4-.28
            if b<-L*.7 or a>L*.7:continue
            roer([(a,-.1,.05),(a+.02,-.1,-.10),(a+.14,-.1,-.16),(b-.14,-.1,-.16),(b-.02,-.1,-.10),(b,-.1,.05)],.052,lys('n',f,1.9),6);roer([(a+.5,-.1,-.42),(b-.5,-.1,-.42)],.04,lys('n2',F[(i+1)%4],1.7),6)
            for q in(a+.6,b-.6):roer([(q,.05,.1),(q,-.02,-.42)],.018,mk)
            for q in(a,b):bpy.ops.mesh.primitive_cylinder_add(radius=.085,depth=.24,location=(q,-.1,.10));bpy.context.object.data.materials.append(me.m);bpy.ops.object.shade_smooth()
            for q in np.linspace(a,b,5):lampe((q,-.5,-.18),2.5,f,.1)
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x0,0,.05));o=bpy.context.object;o.scale=(.30,.34,.36);o.data.materials.append(mk.m);be=o.modifiers.new('b','BEVEL');be.width=.04;be.segments=3;gentag([o])
def s_dybhav():
    start();s=bpy.context.scene;h=hamp((.20,.24,.15));reb(h,.12,.115,16);g=blad('g',(.02,.10,.03),(.08,.20,.05),0,.35,.4)
    for i in range(46):
        x=L*(i+R.random())/46-L/2;H=R.uniform(.35,1.25);n=14;ph=R.random()*6;v=[]
        for k in range(n):u=k/(n-1);w=.055*math.sin(math.pi*min(1,u*.92+.06))**.6*(1+.4*math.sin(k*2.2+ph));c=.09*math.sin(u*5+ph)*u;v+=[(c-w,0,-H*u),(c+w,.03,-H*u)]
        sæt(gem_vaek(net('t',v,[(k*2,k*2+1,k*2+3,k*2+2) for k in range(n-1)],g)),x,-.12,0)
    ru=Mat('ru',Roughness=.8);ru.set('Base Color',ru.mix(ru.noise(9,5),(.40,.38,.33),(.80,.77,.68)));ru.bump(ru.noise(24,5),.7,.03);bpy.ops.mesh.primitive_cone_add(radius1=1,radius2=.45,depth=1,vertices=14);K=gem_vaek(bpy.context.object);K.data.materials.append(ru.m)
    for i in range(90):x=L*(int(R.random()*9)+.5+R.gauss(0,.13))/9-L/2;a=R.uniform(-1.6,1.6);sæt(K,x,-.20*math.cos(a),.20*math.sin(a),(a+math.pi/2,0,0),R.uniform(.035,.085))
    for i,f in enumerate([(.95,.30,.06),(.75,.12,.30),(.95,.62,.12)]):
        m=Mat(f'st{i}',Roughness=.7,Subsurface_Weight=.2,Subsurface_Scale=.04);m.set('Base Color',m.mix(m.noise(14,4),tuple(q*.55 for q in f),f));m.bump(m.n('TexVoronoi',{'Vector':m.pos(),'Scale':16}).outputs[0],.8,.04);A=[roer([(0,0,0),(.5*math.sin(a),0,.5*math.cos(a)),(math.sin(a),-.03,math.cos(a))],[.26,.17,.05],m,5) for a in[2*math.pi*j/5 for j in range(5)]];o=saml(A,'sj');sæt(o,L*(i+.35)/3-L/2,-.28,-.06,(0,R.random()*6,0),.33)
    pe=Mat('pe',Base_Color=(.95,.92,.90),Roughness=.10,Coat_Weight=1.);k=kugle(pe);[sæt(k,L*(i+.5)/14-L/2,-.24,-.13,(0,0,0),.065) for i in range(14)]
def s_rummet():
    start();me=Mat('me',Base_Color=(.62,.65,.72),Metallic=1.,Roughness=.22);mo=Mat('mo',Base_Color=(.10,.11,.14),Metallic=1.,Roughness=.35);bl=lys('bl',(.05,.40,1),1.8);li=lys('li',(.60,.08,1),1.8)
    for z in(.14,-.14):roer([(-L,0,z),(L,0,z)],.045,me,6)
    roer([(-L,-.02,0),(L,-.02,0)],.032,bl,6);n=28
    for i in range(-n,n):x=i*L/n;roer([(x,0,.14),(x+L/n/2,0,-.14),(x+L/n,0,.14)],.022,me,3)
    for i in range(7):
        x=L*(i+.5)/7-L/2
        for dx in(-L,0,L):
            if abs(x+dx)>L*.65:continue
            bpy.ops.mesh.primitive_cylinder_add(radius=.25,depth=.42,location=(x+dx,0,0),rotation=(0,math.pi/2,0),vertices=48);o=bpy.context.object;o.data.materials.append(mo.m);be=o.modifiers.new('b','BEVEL');be.width=.05;be.segments=3;bpy.ops.object.shade_smooth()
            for q in(-.13,.13):bpy.ops.mesh.primitive_torus_add(major_radius=.255,minor_radius=.016,location=(x+dx+q,0,0),rotation=(0,math.pi/2,0));bpy.context.object.data.materials.append(li.m if i%2 else bl.m)
            lampe((x+dx,-.6,-.1),3,(.65,.2,1) if i%2 else (.2,.5,1),.1);roer([(x+dx,0,-.24),(x+dx,0,-.52)],.03,me)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.07,location=(x+dx,0,-.57));bpy.context.object.data.materials.append((li if i%2 else bl).m)
def s_sort():
    start();gu=Mat('gu',Base_Color=(1,.60,.14),Metallic=1.,Roughness=.14);n=44
    for i in range(int(-n*.75),int(n*.75)):
        x=i*L/n;P=[(x+.165*math.cos(t)*(1.15),.105*math.sin(t)*(1 if i%2 else 0),.105*math.sin(t)*(0 if i%2 else 1)) for t in np.linspace(0,2*math.pi,25)];roer(P,.036,gu,6)
    d=Mat('d',Base_Color=(1,1,1),Roughness=.0,IOR=2.4,Transmission_Weight=1.);kr=saml([roer([(a*.16,0,-b*.16) for a,b in KRONE],.026,gu,5)],'kr')
    for i in range(4):x=L*(i+.5)/4-L/2;sæt(kr,x,-.05,-.40);[roer([(x+dx,-.02,-.08),(x+dx,-.05,-.24)],.014,gu) for dx in(-L,0,L) if abs(x+dx)<L*.6]
def s_lava():
    # et reb af størknet lava: sort skorpe med glødende revner og dråber, der hænger
    start();bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.35
    m=Mat('lava',Roughness=.7);p=m.pos();v=m.n('TexVoronoi',{'Vector':m.n('VectorMath',{0:p,1:m.n('CombineXYZ',{0:m.math('MULTIPLY',m.noise(3.,5),.22),1:0.,2:m.math('MULTIPLY',m.noise(4.,5),.22)}).outputs[0]}).outputs[0],'Scale':4.2},feature='DISTANCE_TO_EDGE').outputs['Distance']
    z=m.n('SeparateXYZ',{0:p}).outputs[2];q=m.math('ADD',v,m.math('MULTIPLY',z,.55))
    m.set('Base Color',(.022,.016,.014));m.set('Emission Color',m.ramp(q,(0,(1,.42,.04)),(.05,(1,.16,.006)),(.13,(.45,.02,0)),(.24,(0,0,0))));m.b.inputs['Emission Strength'].default_value=1.35;m.bump(m.math('ADD',v,m.math('MULTIPLY',m.noise(9,7),.35)),.9,.07)
    n=1100;S=28;V_=[];F=[]
    for i in range(n+1):
        x=-L*.75+L*1.5*i/n;u=2*math.pi*x/L;r=.17+.018*math.sin(9*u)+.014*math.sin(23*u+1)+.010*math.sin(41*u+2)
        for k in range(S):a=2*math.pi*k/S;rr=r*(1+.09*math.sin(3*a+13*u)+.06*math.sin(5*a-29*u));V_.append((x,rr*math.cos(a),rr*math.sin(a)))
    F=[(i*S+k,i*S+(k+1)%S,(i+1)*S+(k+1)%S,(i+1)*S+k) for i in range(n) for k in range(S)];net('reb',V_,F,m)
    d=Mat('draabe',Roughness=.25,Coat_Weight=.6);zz=d.n('SeparateXYZ',{0:d.pos()}).outputs[2];d.set('Base Color',(.3,.03,.0));d.set('Emission Color',d.ramp(d.math('ADD',d.math('MULTIPLY',zz,-1.3),d.math('MULTIPLY',d.noise(7,4),.25)),(.18,(.5,.02,0)),(.45,(1,.13,.005)),(1,(1,.40,.04))));d.b.inputs['Emission Strength'].default_value=1.1
    for i in range(17):
        x=L*(i+R.random()*.7)/17-L/2;h=R.uniform(.16,.45)*(1+(R.random()<.35)*.8);w=R.uniform(.045,.075);P=[]
        for k in range(16):t=k/15;P.append(((x,-.03,.02-(h+.1)*t),w*(1.7*(1-t)**3+.55+.75*math.exp(-((t-.86)/.13)**2))*(1 if k<15 else .15)))
        for dx in(-L,0,L):
            if abs(x+dx)<L*.7:roer([(a+dx,b,c) for (a,b,c),_ in P],[r for _,r in P],d,8)
    for x in np.linspace(-L*.7,L*.7,40):lampe((x,-.5,-.45),.9,(1,.3,.05),.1)
def s_guld():
    # sort lak, guldringe og små sten
    start();bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.8
    k=Mat('lak',Base_Color=(.012,.012,.014),Roughness=.16,Coat_Weight=1.,Coat_Roughness=.03);gu=Mat('gu',Base_Color=(1,.60,.17),Metallic=1.,Roughness=.12);reb(k,.075,.082,24,2);reb(gu,.112,.016,24,2)
    st=Mat('sten',Base_Color=(1,.93,.78),Roughness=.02,Coat_Weight=1.,Metallic=.6);st.b.inputs['Emission Color'].default_value=(1,.93,.80,1);st.b.inputs['Emission Strength'].default_value=.42
    bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=1,radius2=0,depth=1.25,rotation=(math.pi,0,0));a=bpy.context.object;bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=1,radius2=.55,depth=.42,location=(0,0,.83));b=bpy.context.object
    for o in(a,b):o.data.materials.append(st.m)
    dia=saml([a,b],'dia');bpy.ops.mesh.primitive_torus_add(major_radius=.19,minor_radius=.035,rotation=(0,math.pi/2,0),major_segments=64,minor_segments=20);bpy.ops.object.shade_smooth();o=bpy.context.object;o.data.materials.append(gu.m);bpy.ops.object.transform_apply(rotation=True);ring=gem_vaek(o)
    for i in range(10):
        x=L*(i+.5)/10-L/2
        for q in(-.075,0,.075):sæt(ring,x+q,0,0,(0,0,0),1 if q==0 else .9)
        if i%2==0:
            sæt(dia,x,-.10,-.47,(0,0,.3),.13)
            for dx in(-L,0,L):
                if abs(x+dx)<L*.7:roer([(x+dx,-.1,-.16),(x+dx,-.1,-.36)],.014,gu)
def s_is_():
    start();m=Mat('is',Base_Color=(.62,.88,1),Roughness=.06,IOR=1.31,Transmission_Weight=.45,Coat_Weight=1.);m.bump(m.noise(4,6),.5,.05);reb(m,.085,.10,13,2);F=[(.15,.7,1),(.55,.3,1),(.2,1,.85)];K=[]
    for i,f in enumerate(F):
        M=Mat(f'k{i}',Base_Color=tuple(.4+.6*q for q in f),Roughness=.03,Coat_Weight=1.,Transmission_Weight=.3);M.b.inputs['Emission Color'].default_value=(*f,1);M.b.inputs['Emission Strength'].default_value=.55;v=[]
        for r,z in((.02,0),(1,-1.0),(.92,-2.4),(.02,-3.4)):v+=[(r*math.cos(2*math.pi*j/6),r*math.sin(2*math.pi*j/6),z) for j in range(6)]
        K.append(gem_vaek(net('k',v,[(a*6+j,(a+1)*6+j,(a+1)*6+(j+1)%6,a*6+(j+1)%6) for a in range(3) for j in range(6)],M,False)))
    for i in range(13):
        x=L*(i+.5)/13-L/2
        for q in range(3):sæt(K[(i+q)%3],x+(q-1)*.10,-.10,-.08,(0,(q-1)*-.34,R.random()*3),R.uniform(.09,.13)*(1.35 if q==1 else .9))
def s_tokyo():
    start();reb(stof_reb((.62,.03,.02)),.085,.085,18);la=Mat('lan',Roughness=.6);z=la.n('SeparateXYZ',{0:la.n('TexCoord').outputs['Object']}).outputs[2];la.set('Base Color',(.6,.02,.01));la.set('Emission Color',la.ramp(la.math('ABSOLUTE',z),(0,(1,.20,.03)),(.9,(.85,.02,.01))));la.b.inputs['Emission Strength'].default_value=.95;la.bump(la.math('SINE',la.math('MULTIPLY',z,26)),.7,.05);k=kugle(la,1,1.12);g=Mat('gu',Base_Color=(1,.62,.15),Metallic=1.,Roughness=.2);sk=Mat('sk',Base_Color=(.02,.015,.015),Roughness=.4);kv=roer([(-.4,0,0),(.4,0,0)],.028,sk);G=Mat('g',Base_Color=(1,.72,.2),Roughness=.6);B=blomst(Mat('b',Base_Color=(1,.60,.72),Roughness=.5,Subsurface_Weight=.2,Subsurface_Scale=.05),G,5,.6)
    for i in range(9):
        x=L*(i+.5)/9-L/2;h=.52+.12*(i%2);sæt(k,x,-.05,-h,(0,0,0),.25)
        for dx in(-L,0,L):
            if abs(x+dx)<L*.62:roer([(x+dx,-.05,-.05),(x+dx,-.05,-h+.28)],.014,sk);roer([(x+dx,-.05,-h+.25),(x+dx,-.05,-h+.31)],[.13,.13],sk);roer([(x+dx,-.05,-h-.25),(x+dx,-.05,-h-.31)],[.13,.13],sk);[roer([(x+dx+q*.02,-.05,-h-.31),(x+dx+q*.035,-.05,-h-.55)],.008,g) for q in(-2,-1,0,1,2)]
    for i in range(30):sæt(B,L*(i+R.random()*.6)/30-L/2,-.20,R.uniform(-.13,.13),(math.pi/2+R.gauss(0,.3),R.random()*6,0),R.uniform(.09,.14))
def stof_reb(f):
    m=Mat('sr',Roughness=.8);m.set('Base Color',m.mix(m.noise(20,4),tuple(q*.55 for q in f),f));m.bump(m.n('TexWave',{'Vector':m.pos(),'Scale':12.},bands_direction='DIAGONAL').outputs[1],.6,.02);return m
def s_tempel():
    start();gu=Mat('gu',Base_Color=(1,.60,.14),Metallic=1.,Roughness=.15);n=30
    for i in range(int(-n*.75),int(n*.75)):x=i*L/n;roer([(x+.29*math.cos(t),.17*math.sin(t)*(1 if i%2 else .25),.17*math.sin(t)*(.25 if i%2 else 1)) for t in np.linspace(0,2*math.pi,33)],.06,gu,7)
    J=[Mat(f'j{i}',Base_Color=c,Roughness=.03,Coat_Weight=1.) for i,c in enumerate([(.85,.01,.03),(.01,.16,.9),(.0,.55,.16)])];bpy.ops.mesh.primitive_cylinder_add(radius=.24,depth=.05,vertices=48,rotation=(math.pi/2,0,0));o=bpy.context.object;o.data.materials.append(gu.m);bpy.ops.object.transform_apply(rotation=True);m=saml([o]+[roer([(.20*math.cos(t),-.03,.20*math.sin(t)) for t in np.linspace(0,2*math.pi,33)],.022,gu),roer([(a*.10,-.035,-b*.10) for a,b in KRONE],.018,gu)],'moent')
    for i in range(10):
        x=L*(i+.5)/10-L/2
        if i%2:sæt(m,x,-.12,-.46,(0,0,0),1.)
        else:sæt(kugle(J[(i//2)%3]),x,-.10,-.40,(0,0,0),.13);[roer([(x+dx+.155*math.cos(t),-.12,-.40+.155*math.sin(t)) for t in np.linspace(0,2*math.pi,33)],.028,gu) for dx in(-L,0,L) if abs(x+dx)<L*.6]
def s_storm():
    start();reb(hamp((.30,.29,.27)),.12,.115,17);t=Mat('t',Metallic=.9,Roughness=.35,Base_Color=(.35,.36,.38));k=Mat('k',Base_Color=(.75,.06,.03),Roughness=.35,Coat_Weight=.5);h=Mat('h',Base_Color=(.9,.9,.88),Roughness=.4);gl=lys('gl',(1,.60,.18),1.5)
    for i in range(8):
        x=L*(i+.5)/8-L/2
        for dx in(-L,0,L):
            if abs(x+dx)>L*.62:continue
            X=x+dx
            if i%2:
                for a0,a1,m in[(q*math.pi/2,(q+1)*math.pi/2,(k,h)[q%2]) for q in range(4)]:roer([(X+.24*math.cos(a),-.16,-.42+.24*math.sin(a)) for a in np.linspace(a0,a1,14)],.075,m,7)
                roer([(X,-.1,0),(X,-.16,-.15)],.02,t)
            else:
                roer([(X,-.1,-.10),(X,-.1,-.24)],.018,t);roer([(X,-.12,-.24),(X,-.12,-.30)],[.09,.15],t);roer([(X,-.12,-.32),(X,-.12,-.58)],[.10,.10],gl,7);[roer([(X+.13*math.cos(a),-.12+.13*math.sin(a),-.30),(X+.13*math.cos(a),-.12+.13*math.sin(a),-.60)],.012,t,2) for a in np.linspace(0,5.5,7)];roer([(X,-.12,-.60),(X,-.12,-.67)],[.16,.16],t);lampe((X,-.6,-.45),3,(1,.6,.2),.1)
def s_banan():
    start();b=bark((.13,.085,.045));reb(b,.09,.08,7,2);g=blad('g',(.03,.13,.02),(.10,.27,.04),0,.4,.35);bladsnor([loev(g,1,.34),loev(g,1,.44)],44,.5);y=Mat('y',Roughness=.4,Coat_Weight=.2);y.set('Base Color',y.mix(y.ramp(y.noise(6,6),(.60,(0,0,0)),(.72,(1,1,1))),(.98,.66,.03),(.42,.22,.03)));e=Mat('e',Base_Color=(.12,.08,.03),Roughness=.8)
    def ban():
        P=[(.55*math.sin(t)-.1,0,-.75+.62*math.cos(t)-.12) for t in np.linspace(.3,2.35,18)];return saml([roer(P,[.05,.07,.11,.14,.155,.165,.17,.172,.172,.17,.165,.155,.14,.12,.095,.07,.045,.03],y,5),roer([P[0],(.02,0,-.12),(0,0,.0)],[.05,.045,.05],e)],'ban')
    B=ban()
    for i in range(9):x=L*(i+.5+R.gauss(0,.1))/9-L/2;[sæt(B,x+(q-1)*.05,-.18-.03*q,.02,(0,(q-1)*.30,q*.9+R.random()),.62) for q in range(3)]
if __name__=='__main__':globals()['s_'+sys.argv[1]]();slut(sys.argv[2])
