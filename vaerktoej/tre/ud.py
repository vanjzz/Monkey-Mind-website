import sys,os,numpy as np
from PIL import Image,ImageFilter,ImageEnhance
from scipy.ndimage import gaussian_filter
U=os.environ.get('UD','/tmp/ud');O='/home/claude/monkey-mind-website/img';[os.makedirs(f'{O}/{d}',exist_ok=True) for d in('verden','snor','abe')]
def verden():
    GR=dict(lava=(1.05,1.06,1.05),jungle=(1.12,1.25,1.28),neonby=(.92,1.12,1.05),dybhav=(1.,1.12,1.05),dag=(1.10,1.28,1.06),sne=(1.05,1.18,1.05),jul=(1.05,1.10,1.02),halloween=(1.,1.10,1.05),paaske=(1.08,1.12,1.03),oerken=(1.05,1.12,1.05),rummet=(1.,1.10,1.06),is_=(1.04,1.14,1.05),tokyo=(1.05,1.12,1.05),tempel=(1.05,1.12,1.05),storm=(1.08,1.10,1.05),lava_ud=(1.05,1.06,1.05))
    for n,(l,m,k) in GR.items():
        if os.environ.get('KUN') and n not in os.environ['KUN'].split():continue
        f=f'{U}/{n}.png'
        if not os.path.exists(f):continue
        a=Image.open(f).convert('RGB')
        # let glød om det lyse
        x=np.asarray(a).astype(float)/255;h=np.clip(x-.72,0,1)*2.2;g=sum(np.stack([gaussian_filter(h[...,c],s) for c in range(3)],-1) for s in(5,22))*.42;x=1-(1-x)*(1-np.clip(g,0,1));a=Image.fromarray((np.clip(x,0,1)*255).astype('uint8'))
        for E,v in((ImageEnhance.Brightness,l),(ImageEnhance.Color,m),(ImageEnhance.Contrast,k)):a=E(a).enhance(v)
        a.save(f'{O}/verden/{n}.webp',quality=82,method=6);w,h=a.size;a.crop((w//6,0,w-w//6,h)).resize((420,354),Image.LANCZOS).save(f'{O}/verden/{n}-lille.webp',quality=80,method=6)
def sort():
    r=np.random.default_rng(4);W,H=1600,900;Z=np.zeros((H,W,3));yy,xx=np.mgrid[0:H,0:W];d=(yy-H*.42-(xx-W/2)*-.32)/150
    n=sum(gaussian_filter(r.random((H,W)),s)*s*k for s,k in((60,1.),(26,.8),(10,.6),(4,.5)));n=(n-n.min())/(n.max()-n.min());v=np.exp(-d*d)*np.clip(n*2.2-.85,0,1)
    Z+=v[...,None]*np.array([.30,.27,.33])
    for k,(mn,s) in enumerate(((5200,.45),(900,.8),(130,1.4))):
        y=r.integers(0,H,mn);x=r.integers(0,W,mn);L=np.zeros((H,W,3));f=np.array([[1,1,1],[1,.88,.7],[.75,.86,1]])[r.integers(0,3,mn)];L[y,x]=f*(r.random((mn,1))**2.5)*(1+9*k);Z+=np.stack([gaussian_filter(L[...,c],s) for c in range(3)],-1)*(2.2+s*4)
    a=Image.fromarray((np.clip(Z,0,1)*255).astype('uint8'));a.save(f'{O}/verden/sort.webp',quality=84,method=6);a.crop((266,0,1334,900)).resize((420,354)).save(f'{O}/verden/sort-lille.webp',quality=80)
def lava():
    # skorpe, der kan gentages: revner mellem flager
    N=512;r=np.random.default_rng(2);P=r.random((46,2))*N;yy,xx=np.mgrid[0:N,0:N].astype(float)
    def per(s):f=np.fft.fftfreq(N)*N;k=np.hypot(*np.meshgrid(f,f));G=np.fft.ifft2(np.fft.fft2(r.normal(size=(N,N)))*np.exp(-(k/s)**2)).real;return G/G.std()
    xx+=per(9)*7;yy+=per(9)*7;D=[]
    for p in P:dx=np.abs(xx-p[0])%N;dy=np.abs(yy-p[1])%N;D.append(np.hypot(np.minimum(dx,N-dx),np.minimum(dy,N-dy)))
    D=np.sort(np.array(D),0);e=(D[1]-D[0])/26+per(26)*.05;n=per(60)*.5+per(20)*.5;t=np.clip(e,0,1)
    st=[(0,(255,236,150)),(.10,(255,170,40)),(.24,(255,84,8)),(.42,(176,28,4)),(.62,(74,14,8)),(1,(34,14,12))];C=np.stack([np.interp(t,[a for a,_ in st],[c[i] for _,c in st]) for i in range(3)],-1)*(1+.16*n[...,None]*(t[...,None]))
    Image.fromarray(np.clip(C,0,255).astype('uint8')).save(f'{O}/snor/lava-skorpe.webp',quality=80)
def snore():
    for n in [x for x in os.environ.get('KUN','').split()] or 'lava guld jungle dag paaske neonby jul rummet halloween sne oerken dybhav sort is_ tokyo tempel storm banan'.split():
        if not os.path.exists(f'{U}/snor-{n}.png'):continue
        a=Image.open(f'{U}/snor-{n}.png').convert('RGBA');a=ImageEnhance.Color(ImageEnhance.Brightness(a).enhance({'sort':1.45,'jul':1.3,'jungle':1.15,'halloween':1.2,'guld':1.25}.get(n,1.08))).enhance(1.45 if n=='lava' else 1.12);a.save(f'{O}/snor/{n}.webp',quality=84,method=6)
        if n in('neonby','jul','halloween','rummet','lava','tokyo'):
            x=np.asarray(a).astype(float)/255;c=x[...,:3]*x[...,3:];mx,mn=c.max(-1),c.min(-1);m=np.clip((mx-(.80 if n!='jul' else .84))*6,0,1)
            c=np.clip((c-mn[...,None]*.75)*1.9,0,1)*m[...,None];g=sum(np.stack([gaussian_filter(c[...,i],s,mode=('constant','wrap')) for i in range(3)],-1)*k for s,k in((4,1.1),(13,2.6)));A=np.clip(g.max(-1),0,1);F=g/np.maximum(g.max(-1,keepdims=True),1e-4)
            Image.fromarray((np.clip(np.concatenate([F,A[...,None]*.85],-1),0,1)*255).astype('uint8'),'RGBA').save(f'{O}/snor/{n}-gloed.webp',quality=70,method=6)
def farve(a,h,m=1.,l=1.):
    # skub farvetonen uden at røre skygger og højlys
    a=a.convert('RGBA');A=a.getchannel('A');H,S,V=a.convert('RGB').convert('HSV').split();H=H.point(lambda x:h);S=S.point(lambda x:min(255,int(x*m)));V=V.point(lambda x:min(255,int(x*l)));r=Image.merge('HSV',(H,S,V)).convert('RGB');r.putalpha(A);return r
def lag():
    os.makedirs(f'{O}/toej',exist_ok=True);H='krone solbriller nisse heks oerer straa turban hjelm snorkel baand pirat'.split()
    import glob
    for f in glob.glob(f'{U}/lag-*.png'):
        n=os.path.basename(f)[4:-4];a=Image.open(f).convert('RGBA').crop((90,24,570,812))
        if n not in H:a=ImageEnhance.Color(ImageEnhance.Brightness(a).enhance(1.10)).enhance(1.0 if n in('brun','sort','graa','guld','roed','yeti','sand') else 1.4)
        a.save(f'{O}/toej/{n}.webp',quality=84,method=6)
        b=a.crop(a.getbbox()) if n in H else a.crop((90,30,390,480)) ;b.thumbnail((192,200),Image.LANCZOS);b.save(f'{O}/toej/{n}-lille.webp',quality=80,method=6)
    L=[Image.open(f'{O}/toej/{n}.webp').convert('RGBA') for n in('brun','solbriller','krone')];c=L[0]
    for x in L[1:]:c=Image.alpha_composite(c,x)
    c.save(f'{O}/abe-stor.webp',quality=88,method=6);ImageEnhance.Brightness(c.resize((150,246),Image.LANCZOS)).enhance(1.15).save(f'{O}/abe.webp',quality=90,method=6)
def flok():
    T='lava sne jul halloween paaske oerken rummet neonby dybhav dag sort guld is_ tokyo tempel storm banan'.split()
    for t in T:
        for k in('','-k'):
            F=[f'/tmp/loeb/{t}{k}-{i}.png' for i in range(8)]
            if not all(map(os.path.exists,F)):continue
            S=Image.new('RGBA',(208*8,169))
            for i,f in enumerate(F):a=Image.open(f).convert('RGBA').resize((208,169),Image.LANCZOS);S.paste(ImageEnhance.Color(ImageEnhance.Brightness(a).enhance(1.14)).enhance(1.35),(i*208,0))
            S.save(f'{O}/abe/{t+"_" if t in("sort","guld") else t}{k}.webp',quality=80,method=6)
def aedel():
    for n,h in(('rubin',250),('safir',148)):
        a=Image.open(f'{O}/snor/guld.webp');farve(a,h,1.25,1.05).save(f'{O}/snor/{n}.webp',quality=84,method=6)
        farve(Image.open(f'{O}/verden/guld-lille.webp'),h,1.3).convert('RGB').save(f'{O}/verden/{n}-lille.webp',quality=82,method=6)
    a=Image.open(f'{O}/verden/jungle.webp').convert('RGB');x=np.asarray(a).astype(float)/255;L=x@np.array([.3,.6,.1]);C=np.stack([np.interp(L,[0,.25,.6,1],v) for v in((.02,.42,.98,1),(.03,.40,.86,1),(.01,.04,.18,.75))],-1);x=x*.38+C*.62;b=Image.fromarray((np.clip(x,0,1)*255).astype('uint8'));b.save(f'{O}/verden/banan.webp',quality=82,method=6);w,h=b.size;b.crop((w//6,0,w-w//6,h)).resize((420,354),Image.LANCZOS).save(f'{O}/verden/banan-lille.webp',quality=80,method=6)
def aber():
    for f in 'brun sort guld graa roed'.split():
        S=Image.new('RGBA',(208*8,168))
        for i in range(8):a=Image.open(f'/tmp/loeb/{f}-{i}.png').convert('RGBA');S.paste(ImageEnhance.Brightness(a).enhance(1.12).resize((208,169),Image.LANCZOS).crop((0,0,208,168)),(i*208,0))
        S.save(f'{O}/abe/{f}.webp',quality=82,method=6)
    a=Image.open(f'{U}/abe-haenger.png').convert('RGBA');b=a.getbbox();x0,y0,x1,y1=b;c=a.crop(b);s=1080/6.6;hx=(450+(.98-.25)*s-x0)/(x1-x0);hy=(540-(1.80+1.2)*s-y0)/(y1-y0);print('bbox',c.size,'hx',round(hx,4),'hy',round(hy,4),'forhold',c.height/c.width)
    h=round(600*c.height/c.width);c.resize((600,h),Image.LANCZOS).save(f'{O}/abe-stor.webp',quality=86,method=6);h2=round(150*c.height/c.width);ImageEnhance.Brightness(c.resize((150,h2),Image.LANCZOS)).enhance(1.18).save(f'{O}/abe.webp',quality=90,method=6);print(h,h2)
for k in sys.argv[1:]:globals()[k]()
