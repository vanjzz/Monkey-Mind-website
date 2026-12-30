# Tegner landskaberne til de seks temaer. Hvert tema har et bagerste lag og et forreste lag med gennemsigtig baggrund.
import random, math, sys, os
W,H=1600,900
def P(pts,luk=True): return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+('Z' if luk else '')
def ryg(r,y0,ampl,n=9,h=.55,y1=None):
    "bjergryg fra venstre til højre"
    L=[y0,y1 if y1 is not None else y0];a=ampl
    for _ in range(n):
        M=[]
        for i in range(len(L)-1): M+= [L[i],(L[i]+L[i+1])/2+r.uniform(-a,a)]
        L=M+[L[-1]];a*=h
    return [(-20+(W+40)*i/(len(L)-1),y) for i,y in enumerate(L)]
fyld=lambda R,c,e='':f'<path d="{P(R+[(W+20,H+20),(-20,H+20)])}" fill="{c}" {e}/>'
DEF='''<filter id="b4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter><filter id="b10" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter><filter id="b30" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="30"/></filter><filter id="b70" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="70"/></filter>
<filter id="ru" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="4"/><feDisplacementMap in="SourceGraphic" scale="16"/></filter>
<filter id="sky" x="-60%" y="-60%" width="220%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".009 .012" numOctaves="5" seed="8"/><feDisplacementMap in="SourceGraphic" scale="150"/><feGaussianBlur stdDeviation="7"/></filter>
<filter id="korn"><feTurbulence type="fractalNoise" baseFrequency=".02 .05" numOctaves="5" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.8 0 0 0 -.75"/></filter>'''
def lin(i,*s,x2=0,y2=1): return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a[0] if a else 1}"/>' for o,c,*a in s)+'</linearGradient>'
def rad(i,*s): return f'<radialGradient id="{i}">'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a[0] if a else 1}"/>' for o,c,*a in s)+'</radialGradient>'
def svg(d,b): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><defs>{DEF}{d}</defs>{b}</svg>'
baggr='<rect x="-10" y="-10" width="1620" height="920" fill="url(#h)"/>'

FLOD=[[(778,262),(770,330),(738,400),(742,470),(690,545),(672,640),(610,745)],[(806,266),(818,350),(806,430),(846,510),(850,600),(905,690),(930,790)],[(832,262),(868,330),(902,392),(960,450),(985,540),(1070,620),(1120,730)],[(690,545),(640,590),(560,640),(520,740)],[(846,510),(800,580),(790,680),(750,790)]]
def blod(L):
    s=f'M{L[0][0]} {L[0][1]}'
    for a,b in zip(L,L[1:]): s+=f'C{a[0]} {(a[1]+b[1])/2} {b[0]} {(a[1]+b[1])/2} {b[0]} {b[1]}'
    return s
def lava():
    r=random.Random(5)
    d=lin('h',(0,'#0b0104'),(.35,'#2c0609'),(.62,'#7a1a0a'),(.8,'#e2570f'),(1,'#ffb13a'))+lin('v',(0,'#5b1a10'),(.3,'#2d0a0a'),(1,'#120305'))+rad('g',(0,'#fff0a8'),(.25,'#ffa52b',.9),(.6,'#ff4d0a',.35),(1,'#ff2a00',0))+lin('r1',(0,'#fff3b0'),(.4,'#ffb52e'),(1,'#ff5a0c'))+lin('fj',(0,'#571408'),(1,'#270706'))+lin('fj2',(0,'#36090a'),(1,'#170406'))
    b=baggr
    # røgsøjle, lyst op nedefra
    for i in range(26):
        t=i/25;x=800+math.sin(t*4.2)*60+t*t*330;y=250-t*330;rr=48+t*150
        c=['#ff7a25','#c23f14','#6d1b12','#36100f','#1d090b'][min(4,int(t*6))]
        b+="".join(f'<ellipse cx="{x+r.uniform(-1,1)*rr*.6:.0f}" cy="{y+r.uniform(-1,1)*rr*.4:.0f}" rx="{rr*.62:.0f}" ry="{rr*.52:.0f}" fill="{c}" opacity="{.5-.2*t:.2f}" filter="url(#b10)"/>' for _ in range(3))
    b+='<circle cx="803" cy="262" r="330" fill="url(#g)" opacity=".75"/>'
    b+=fyld(ryg(r,600,90),'url(#fj)')
    # vulkanen
    v=[(735,258),(752,268),(775,262),(800,272),(828,264),(850,268),(866,256)]
    hs=[(866,256),(900,330),(960,420),(1050,520),(1190,640),(1400,770),(1500,900)];vs=[(80,900),(190,770),(400,640),(545,520),(640,420),(700,330),(735,258)]
    krop='M80 900C230 770 480 660 590 500C660 400 700 330 735 256L752 268L775 260L800 271L828 262L850 268L866 254C905 330 960 410 1040 500C1150 640 1390 760 1530 900Z'
    b+=f'<clipPath id="k"><path d="{krop}"/></clipPath><path d="{krop}" fill="url(#v)" filter="url(#ru)"/><g clip-path="url(#k)"><rect width="1600" height="900" filter="url(#korn)" opacity=".6"/>'
    for i in range(40):
        x=r.uniform(740,860);dx=(x-800)*r.uniform(3.5,8);y=r.uniform(290,420)
        b+=f'<path d="M{x:.0f} {y:.0f}Q{x+dx*.3:.0f} {y+170:.0f} {x+dx:.0f} {y+r.uniform(240,430):.0f}" stroke="{r.choice(["#ff6a1f","#0a0203","#0a0203"])}" stroke-width="{r.uniform(2,8):.1f}" opacity="{r.uniform(.12,.4):.2f}" fill="none" filter="url(#b4)"/>'
    b+='<ellipse cx="800" cy="280" rx="190" ry="150" fill="url(#g)" opacity=".6"/></g>'
    F=''.join(f'<path d="{blod(L)}"/>' for L in FLOD)
    st='fill="none" stroke-linecap="round" stroke-linejoin="round"'
    b+=f'<g {st} stroke="#ff3d00" stroke-width="44" opacity=".5" filter="url(#b30)">{F}</g><g {st} stroke="#ff4a08" stroke-width="17" filter="url(#ru)">{F}</g><g {st} stroke="#ff9a24" stroke-width="9" filter="url(#ru)">{F}</g><g {st} stroke="#fff0a0" stroke-width="3.4" filter="url(#ru)">{F}</g>'
    # fontæne
    b+='<g filter="url(#b10)"><path d="M765 268Q770 190 742 120Q790 170 800 80Q812 170 862 112Q832 190 838 268Z" fill="#ff7a16"/></g><g filter="url(#b4)"><path d="M778 268Q784 210 770 165Q796 200 801 140Q808 200 838 160Q820 212 826 268Z" fill="#ffe79a"/></g>'
    for _ in range(80):
        a=r.gauss(0,.5);l=r.uniform(40,270);x=800+math.sin(a)*l;y=255-math.cos(a)*l*.95+(abs(a)*l*.35)
        b+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r.uniform(1.2,4):.1f}" fill="{r.choice(["#ffd45c","#ff9328","#fff3bd"])}"/>'
    b+=fyld(ryg(r,735,38),'url(#fj2)')
    bag=svg(d,b)
    # forrest: en lavasø mellem sorte klipper
    d2=lin('s',(0,'#ffdb70'),(.18,'#ff9520'),(.6,'#e63d06'),(1,'#7c1204'))+lin('kl',(0,'#2a0909'),(.5,'#0d0304'),(1,'#050102'))
    b=f'<ellipse cx="800" cy="800" rx="900" ry="60" fill="#ff6a12" opacity=".55" filter="url(#b30)"/><path d="M-20 812Q200 796 420 806T860 800T1300 808T1620 798V920H-20Z" fill="url(#s)"/>'
    for i in range(34):
        x=r.uniform(-50,1550);y=r.uniform(815,890);w=r.uniform(30,170)*(y-780)/60
        b+=f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{w:.0f}" ry="{w*.055+1:.1f}" fill="{r.choice(["#3a0905","#5c1006","#ffd873"])}" opacity="{r.uniform(.45,.85):.2f}" filter="url(#ru)"/>'
    def klippe(x0,x1,top,seed):
        q=random.Random(seed);L=[];n=16
        for i in range(n+1):
            t=i/n;kant=math.sin(math.pi*t)**.55
            L.append((x0+(x1-x0)*t,900-(900-top)*kant*q.uniform(.72,1.05)))
        return f'<path d="{P([(x0,920)]+L+[(x1,920)])}" fill="url(#kl)" stroke="#ff7a22" stroke-opacity=".55" stroke-width="2.5" stroke-linejoin="bevel"/>'
    for a in ((-140,250,640,1),(150,470,790,2),(1210,1420,770,3),(1340,1760,610,4),(640,790,868,5),(940,1080,862,6)): b+=klippe(*a)
    return bag,svg(d2,b)

BL="M0 0C14 -22 44 -34 86 -30C70 -8 40 8 0 0Z"
def palme(x,y,s,r,c,k=1):
    "en palme, der står med foden i x,y"
    b=f'<g transform="translate({x} {y}) scale({s*k} {s})"><path d="M-9 0C-4 -90 6 -170 40 -250L52 -246C26 -170 16 -90 12 0Z" fill="{c}"/><g transform="translate(46 -250)">'
    for a in (-172,-150,-122,-60,-32,-8,14,196):
        L=r.uniform(105,140);b+=f'<g transform="rotate({a})"><path d="M0 0Q{L*.5:.0f} -26 {L:.0f} 22" stroke="{c}" stroke-width="4" fill="none"/>'
        for j in range(3,22):
            t=j/22;X=t*L;Y=2*(1-t)*t*-26+t*t*22;l=34*math.sin(math.pi*min(1,t*.86+.12))
            b+=f'<path d="M{X:.1f} {Y:.1f}l{l*.42:.1f} {l:.1f}l-{5} -{l*.7:.1f}Z" fill="{c}"/><path d="M{X:.1f} {Y:.1f}l{l*.62:.1f} -{l*.52:.1f}l-{7} {l*.2:.1f}Z" fill="{c}"/>'
        b+='</g>'
    return b+'</g></g>'
def bregne(x,y,s,rot,c,n=17):
    b=f'<g transform="translate({x:.0f} {y:.0f}) rotate({rot:.0f}) scale({s:.2f})"><path d="M-40 8Q100 -46 262 14" stroke="{c}" stroke-width="5" fill="none"/>'
    for j in range(n):
        t=j/n;X=250*t+4;Y=2*(1-t)*t*-50+t*t*10;l=104*(1-t)**.75*min(1,.55+t*2.2)+14
        for z in (1,-1): b+=f'<path d="M{X:.0f} {Y:.0f}Q{X+l*.34:.0f} {Y+z*l*.42:.0f} {X+l*.62:.0f} {Y+z*l:.0f}Q{X+l*.42+7:.0f} {Y+z*l*.4:.0f} {X+7:.0f} {Y:.0f}" fill="{c}"/>'
    return b+'</g>'
def monstera(x,y,s,rot,c,s2):
    b=f'<g transform="translate({x} {y}) rotate({rot}) scale({s})"><path d="M0 0C-70 -14 -112 -70 -96 -132C-84 -182 -34 -214 0 -236C34 -214 84 -182 96 -132C112 -70 70 -14 0 0Z" fill="{c}"/>'
    for k in (1,-1):
        for i,(yy,l) in enumerate(((-52,96),(-92,104),(-132,98),(-168,76))): b+=f'<path d="M{k*34} {yy}L{k*(l+20)} {yy-16}L{k*(l+20)} {yy-32}Z" fill="{s2}"/>'
        for yy in (-46,-86,-126,-164): b+=f'<path d="M0 {yy+18}Q{k*30} {yy} {k*72} {yy-14}" stroke="{s2}" stroke-width="2.5" fill="none" opacity=".55"/>'
    return b+f'<path d="M0 40V-226" stroke="{s2}" stroke-width="4" opacity=".6"/></g>'
def jungle():
    r=random.Random(11)
    d=lin('h',(0,'#04211f'),(.35,'#0a4a40'),(.62,'#1f8a6a'),(.8,'#7fd49a'),(1,'#d9f0a0'))+rad('m',(0,'#fffbe0'),(.18,'#f8f3b8'),(.2,'#d9f5b8',.55),(1,'#5fd8a0',0))+lin('st',(0,'#eafcc0',.5),(1,'#eafcc0',0))+lin('t1',(0,'#1c6b58'),(1,'#0f4a3f'))+lin('t2',(0,'#0f453b'),(1,'#072824'))+lin('sten',(0,'#2b7a66'),(1,'#0f4238'))+lin('vf',(0,'#e8fff0',.95),(1,'#a8f0d0',.5))
    b=baggr+'<circle cx="800" cy="330" r="360" fill="url(#m)"/>'
    for i in range(7): b+=f'<path d="M800 330L{-100+i*300} 900L{40+i*300} 900Z" fill="url(#st)" opacity=".16" filter="url(#b10)"/>'
    b+=fyld(ryg(r,540,60),'#3fae86','opacity=".55"')+fyld(ryg(r,590,50),'#23846b','opacity=".8"')
    # templet
    T='<g>'
    for i in range(6):
        w=330-i*46;y=700-i*44;T+=f'<path d="M{800-w} {y}L{800-w+14} {y-44}H{800+w-14}L{800+w} {y}Z" fill="url(#sten)" stroke="#0b352d" stroke-width="3"/>'
        for j in range(int(w/30)): xx=800-w+30+j*60;T+=f'<path d="M{xx} {y-40}v36" stroke="#0b352d" stroke-width="2" opacity=".5"/>'
    T+='<path d="M740 436L752 372H848L860 436Z" fill="url(#sten)" stroke="#0b352d" stroke-width="3"/><path d="M730 372H870L856 350H744Z" fill="#2f8a72" stroke="#0b352d" stroke-width="3"/>'
    T+='<path d="M762 700L772 436H828L838 700Z" fill="#134d41"/>'+''.join(f'<path d="M{762+ (700-y)*.038:.0f} {y}H{838-(700-y)*.038:.0f}" stroke="#0b352d" stroke-width="3"/>' for y in range(452,700,13))
    T+='<ellipse cx="800" cy="408" rx="52" ry="44" fill="#ffc93c" opacity=".7" filter="url(#b10)"/><path d="M782 436V400Q800 380 818 400V436Z" fill="#fff2b0"/><path d="M768 348L760 312L780 330L800 300L820 330L840 312L832 348Z" fill="#ffc93c"/></g>'
    b+=T
    for x,s,k in ((250,1.25,1),(420,.95,-1),(1180,1.0,1),(1360,1.35,-1),(90,1.0,1),(1520,1.05,1)): b+=palme(x,760,s,r,'#125546',k)
    b+=fyld(ryg(r,740,26),'url(#t2)')
    for i in range(60):
        x=r.uniform(-30,1630);b+=bregne(x,r.uniform(760,800),r.uniform(.28,.5),r.uniform(-150,-30),'#0b3a33',12)
    bag=svg(d,b)
    m='#041a18';n='#0a322b';b=''
    # stammer og trækroner i siderne
    b+=f'<path d="M-20 920V-20H130Q96 220 118 430Q130 660 210 920Z" fill="{m}"/><path d="M1620 920V-20H1490Q1520 240 1494 470Q1476 700 1400 920Z" fill="{m}"/>'
    for i in range(16): b+=bregne(r.uniform(-60,300),r.uniform(-40,30),r.uniform(.7,1.15),r.uniform(10,80),n if i%2 else m)+bregne(r.uniform(1300,1660),r.uniform(-40,30),r.uniform(.7,1.15),r.uniform(100,170),n if i%2 else m)
    for x,l in ((176,430),(236,260),(300,160),(1420,460),(1362,280),(1300,180),(60,340),(1550,300)):
        b+=f'<path d="M{x} -10Q{x+16} {l*.5} {x-6} {l}" stroke="{n}" stroke-width="5" fill="none"/>'
        for j in range(30,l,34): b+=f'<path d="{BL}" transform="translate({x+6} {j}) rotate({r.choice([40,120])+r.uniform(-20,20):.0f}) scale({r.uniform(.24,.42):.2f})" fill="#125243"/>'
    for i in range(22):
        x=r.choice([r.uniform(-60,420),r.uniform(1180,1660)]);b+=bregne(x,r.uniform(890,930),r.uniform(.8,1.4),r.uniform(-140,-40),r.choice([m,n]))
    for a in ((60,930,1.0,24),(240,960,.8,-14),(1540,930,1.05,-22),(1370,960,.82,12)): b+=monstera(*a,'#0d4337',m)
    b+=fyld(ryg(r,882,12),m)
    return bag,svg('',b)

KRONE="M-40 26L-52 -26L-22 0L0 -44L22 0L52 -26L40 26Z"
BANAN="M-46 -20Q-30 34 34 26Q48 22 44 12Q-6 14 -28 -28Q-36 -36 -46 -20Z"
def neonby():
    r=random.Random(21)
    d=lin('h',(0,'#07021a'),(.4,'#27095a'),(.68,'#8d1c8f'),(.82,'#ff4fb0'),(1,'#ffb27a'))+rad('m',(0,'#fff'),(1,'#ff62d4',0))+lin('b1',(0,'#4a1a86'),(1,'#7a2a9c'))+lin('b2',(0,'#241056'),(1,'#3a1470'))+lin('b3',(0,'#12072f'),(1,'#1c0b44'))+lin('so',(0,'#ffe08a'),(.55,'#ff7ab0'),(1,'#ff3fb4'))
    b=baggr
    for _ in range(120): b+=f'<circle cx="{r.uniform(0,1600):.0f}" cy="{r.uniform(0,360):.0f}" r="{r.uniform(.5,1.6):.1f}" fill="#fff" opacity="{r.uniform(.3,.9):.2f}"/>'
    b+='<circle cx="800" cy="470" r="400" fill="#ff4fb0" opacity=".4" filter="url(#b70)"/><circle cx="800" cy="470" r="190" fill="url(#so)"/>'
    def by(y0,h0,h1,w0,w1,f,lys,tæt,skilt=False):
        x=-30;s=''
        while x<1630:
            w=r.uniform(w0,w1);midt=abs(x+w/2-800)/800;h=r.uniform(h0,h1)*(.55+.75*midt);y=y0-h
            s+=f'<rect x="{x:.0f}" y="{y:.0f}" width="{w+1:.0f}" height="{h+300:.0f}" fill="url(#{f})"/>'
            if r.random()<.45: s+=f'<path d="M{x+w/2:.0f} {y:.0f}v-{r.uniform(18,60):.0f}" stroke="#ff62d4" stroke-width="2" opacity=".7"/><circle cx="{x+w/2:.0f}" cy="{y-20:.0f}" r="2.4" fill="#ff5c7a"/>'
            elif r.random()<.5: s+=f'<path d="M{x+w*.2:.0f} {y+1:.0f}v-{w*.18:.0f}h{w*.6:.0f}v{w*.18:.0f}Z" fill="url(#{f})"/>'
            g=11 if w0<70 else 16
            for yy in range(int(y)+14,int(y0)+80,g):
                for xx in range(int(x)+9,int(x+w)-9,g):
                    if r.random()<tæt: s+=f'<rect x="{xx}" y="{yy}" width="{g*.42:.0f}" height="{g*.5:.0f}" fill="{r.choice(lys)}" opacity="{r.uniform(.45,1):.2f}"/>'
            if skilt and r.random()<.75:
                c=r.choice(['#2fe0ff','#ff62d4','#ffd34d','#7dff9a']);X=x+w/2;Y=y+r.uniform(60,110);k=min(1,w/140)
                form=r.choice([KRONE,BANAN,'M-9 -60V60H9V-60Z','M0 -34A34 34 0 1 0 .1 -34Z'])
                s+=f'<g transform="translate({X:.0f} {Y:.0f}) scale({k:.2f})" fill="none" stroke-linejoin="round"><path d="{form}" fill="#0a0320" stroke="{c}" stroke-width="14" opacity=".7" filter="url(#b10)"/><path d="{form}" stroke="{c}" stroke-width="6"/><path d="{form}" stroke="#fff" stroke-width="2"/></g>'
            x+=w+r.choice([0,0,4,14])
        return s
    b+=by(720,130,330,34,74,'b1',['#ffd9f4','#ff9ee2','#ffe6a0'],.42)+'<rect y="560" width="1600" height="260" fill="#ff4fb0" opacity=".28" filter="url(#b30)"/>'+by(780,170,400,70,130,'b2',['#8ff0ff','#ffd978','#ff9ee2'],.3,True)
    bag=svg(d,b)
    d2=lin('g',(0,'#1c0a44'),(1,'#080217'))+lin('b3',(0,'#170a3a'),(1,'#0d0526'))
    b=''
    for x0,x1,y in ((-20,180,250),(180,330,470),(1270,1420,450),(1420,1620,220)):
        b+=f'<rect x="{x0}" y="{y}" width="{x1-x0}" height="700" fill="url(#b3)"/><path d="M{x0} {y}H{x1}" stroke="#ff62d4" stroke-width="4"/><path d="M{x0} {y}H{x1}" stroke="#ff62d4" stroke-width="12" opacity=".6" filter="url(#b4)"/>'
        for yy in range(y+40,800,46):
            for xx in range(x0+30,x1-34,42):
                if r.random()<.38: b+=f'<rect x="{xx}" y="{yy}" width="20" height="26" rx="2" fill="{r.choice(["#8ff0ff","#ffd978","#ff9ee2"])}" opacity="{r.uniform(.25,.8):.2f}"/>'
    for x,y,f,c,s in ((90,400,KRONE,'#ffd34d',1.3),(1520,390,BANAN,'#ffe14d',1.5),(255,590,'M-12 -80V80H12V-80Z','#2fe0ff',1),(1345,570,'M0 -34A34 34 0 1 0 .1 -34ZM0 -16A16 16 0 1 0 .1 -16Z','#7dff9a',1.1)):
        b+=f'<g transform="translate({x} {y}) scale({s})" fill="none" stroke-linejoin="round"><path d="{f}" stroke="{c}" stroke-width="26" opacity=".55" filter="url(#b10)"/><path d="{f}" fill="#0a0320" stroke="{c}" stroke-width="7"/><path d="{f}" stroke="#fff" stroke-width="2.4"/></g>'
    b+='<path d="M-20 800H1620V920H-20Z" fill="url(#g)"/><path d="M-20 800H1620" stroke="#2fe0ff" stroke-width="3" opacity=".8"/>'
    for i in range(70):
        x=r.uniform(0,1600);b+=f'<rect x="{x:.0f}" y="{r.uniform(804,840):.0f}" height="{r.uniform(20,70):.0f}" fill="{r.choice(["#ff62d4","#2fe0ff","#ffd34d","#7dff9a"])}" width="{r.uniform(4,22):.0f}" opacity="{r.uniform(.12,.42):.2f}" filter="url(#b4)"/>'
    return bag,svg(d2,b)

def dybhav():
    r=random.Random(31)
    d=lin('h',(0,'#7fe6ff'),(.12,'#22a6dd'),(.42,'#0b5aa8'),(.75,'#062c6b'),(1,'#031338'))+lin('st',(0,'#e8fdff',.75),(1,'#7de8ff',0))+lin('sk',(0,'#0b3b78'),(1,'#051d48'))
    b=baggr
    for i in range(12):
        x=-200+i*165+r.uniform(-40,40);w=r.uniform(30,90);b+=f'<path d="M{x+240:.0f} -20h{w:.0f}L{x+w*3-60:.0f} 860H{x-90:.0f}Z" fill="url(#st)" opacity="{r.uniform(.14,.36):.2f}" filter="url(#b10)"/>'
    b+=fyld(ryg(r,640,70),'#0c4c93','opacity=".75"')+fyld(ryg(r,710,46),'#083873')
    # sunket skib
    b+='<g transform="translate(800 690) rotate(-11)" fill="url(#sk)" stroke="#1b69b5" stroke-width="3"><path d="M-300 -40Q-250 92 -140 104H170Q262 90 300 -76L226 -58L212 -24H-216L-238 -52Z"/><path d="M-196 -26V-240M0 -26V-310M170 -26V-190" stroke-width="13" stroke="#083066"/><path d="M-262 -188H-132M-90 -244H92M108 -146H232" stroke-width="7" stroke="#083066"/><path d="M-80 -240Q-30 -190 -74 -110L-10 -128L6 -238ZM12 -238Q70 -180 40 -112L80 -150L86 -240Z" fill="#0d4a90" opacity=".8"/>'+''.join(f'<circle cx="{x}" cy="34" r="12" fill="#ffd86b"/><circle cx="{x}" cy="34" r="30" fill="#ffc93c" opacity=".5" filter="url(#b10)"/>' for x in range(-150,190,66))+'</g>'
    def fisk(x,y,s,c,k): return f'<g transform="translate({x:.0f} {y:.0f}) scale({s*k:.2f} {s:.2f})" fill="{c}"><path d="M-22 0Q0 -15 24 0Q0 15 -22 0L-36 -11V11Z"/></g>'
    for cx,cy,n,k,c in ((420,330,34,1,'#0a417f'),(1210,400,30,-1,'#0a417f'),(620,520,16,1,'#ffb13d')):
        for _ in range(n): b+=fisk(cx+r.gauss(0,80),cy+r.gauss(0,36),r.uniform(.35,.7),c,k)
    b+=fyld(ryg(r,790,22),'#06275a')
    bag=svg(d,b)
    m='#020d28';b=fyld(ryg(r,846,20),m)
    # tang
    for x in [r.uniform(-10,330) for _ in range(15)]+[r.uniform(1270,1610) for _ in range(15)]:
        h=r.uniform(260,650)*(1-min(1,min(x,1600-x)/420)*.6);c=r.choice(['#04204a','#0a4a6a','#063a5e',m]);w=r.uniform(12,24);s1=r.uniform(-40,40)
        b+=f'<path d="M{x-w:.0f} 900C{x+s1:.0f} {900-h*.35:.0f} {x-s1-w:.0f} {900-h*.65:.0f} {x+s1*.6:.0f} {900-h:.0f}C{x-s1+w:.0f} {900-h*.65:.0f} {x+s1+w*1.6:.0f} {900-h*.35:.0f} {x+w:.0f} 900Z" fill="{c}"/>'
    # koraller
    def koral(x,y,l,a,w,c,n):
        if n==0: return f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{w*.9:.1f}" fill="{c}"/>'
        X=x+math.cos(a)*l;Y=y+math.sin(a)*l;s=f'<path d="M{x:.0f} {y:.0f}L{X:.0f} {Y:.0f}" stroke="{c}" stroke-width="{w:.1f}" stroke-linecap="round"/>'
        for da in (-.48,.42): s+=koral(X,Y,l*r.uniform(.7,.88),a+da+r.uniform(-.15,.15),w*.76,c,n-1)
        return s
    for x,l,c in ((120,52,'#ff5d9e'),(330,34,'#ff9a4d'),(1490,56,'#b86bff'),(1300,34,'#ff5d9e'),(1400,38,'#2fe0c8'),(230,40,'#2fe0ff')): 
        K=koral(x,880,l,-math.pi/2,15,c,5);b+=f'<g opacity=".45" filter="url(#b10)">{K}</g>{K}'
    # vandmænd
    for x,y,s,c in ((180,240,1.1,'#ff8be6'),(1440,300,1.3,'#7df0ff'),(1290,130,.7,'#c79bff')):
        b+=f'<g transform="translate({x} {y}) scale({s})"><ellipse rx="62" ry="50" fill="{c}" opacity=".45" filter="url(#b30)"/><path d="M-44 8Q-44 -46 0 -46T44 8Q33 0 22 8Q11 0 0 8Q-11 0 -22 8Q-33 0 -44 8Z" fill="{c}" opacity=".85"/>'+''.join(f'<path d="M{t} 8Q{t+14} 46 {t-6} 84T{t+4} 142" stroke="{c}" stroke-width="3.4" fill="none" opacity=".7"/>' for t in(-28,-10,8,26))+'</g>'
    return bag,svg('',b)

def sort():
    r=random.Random(41)
    b='<rect width="1600" height="900" fill="#000"/>'
    for _ in range(420):
        x=r.uniform(0,1600);y=r.uniform(0,900);b+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{max(.4,r.expovariate(1.5)):.1f}" fill="{r.choice(["#fff","#ffe9b0","#cfe6ff"])}" opacity="{r.uniform(.2,.85):.2f}"/>'
    # stjernebillede: en krone
    K=[(560,250),(610,470),(990,470),(1040,250),(912,372),(800,170),(688,372)]
    b+=f'<path d="{P(K)}" fill="none" stroke="#ffc93c" stroke-width="1.6" opacity=".5"/>'
    for x,y in K: b+=f'<circle cx="{x}" cy="{y}" r="16" fill="#ffc93c" opacity=".55" filter="url(#b10)"/><path d="M{x} {y-15}L{x+3} {y-3}L{x+15} {y}L{x+3} {y+3}L{x} {y+15}L{x-3} {y+3}L{x-15} {y}L{x-3} {y-3}Z" fill="#ffe9ad"/>'
    return svg('',b),svg('','')

def dag():
    r=random.Random(51)
    d=lin('h',(0,'#4fb9f2'),(.4,'#a5e2fb'),(.66,'#e9fbf4'),(1,'#fff3c8'))+lin('hav',(0,'#39c3d8'),(1,'#a5f0e0'))+lin('sand',(0,'#fff0c2'),(1,'#f5cf8a'))
    b=baggr+'<circle cx="800" cy="260" r="260" fill="#fff6c0" opacity=".8" filter="url(#b70)"/><circle cx="800" cy="260" r="92" fill="#ffe16b"/><circle cx="800" cy="260" r="78" fill="#fff2a8"/>'
    def sky(x,y,s): return f'<g transform="translate({x} {y}) scale({s})" fill="#fff"><ellipse cx="0" cy="0" rx="120" ry="34"/><circle cx="-46" cy="-20" r="42"/><circle cx="14" cy="-38" r="56"/><circle cx="68" cy="-14" r="36"/></g>'
    b+=sky(260,190,1.1)+sky(1300,150,1.3)+sky(1010,330,.6)+sky(560,360,.55)+sky(1500,330,.7)
    b+='<path d="M560 610Q660 460 760 520Q820 420 900 510Q980 470 1060 610Z" fill="#69c48a"/><path d="M620 610Q720 520 800 560Q880 500 990 610Z" fill="#4fae78"/>'
    b+='<rect x="-10" y="606" width="1620" height="200" fill="url(#hav)"/>'
    for _ in range(60): x=r.uniform(0,1600);y=r.uniform(614,760);b+=f'<path d="M{x:.0f} {y:.0f}h{r.uniform(14,90):.0f}" stroke="#fff" stroke-width="{r.uniform(1.5,3.5):.1f}" stroke-linecap="round" opacity="{r.uniform(.4,.9):.2f}"/>'
    b+='<path d="M-20 770Q300 736 700 772T1620 748V920H-20Z" fill="#fff" opacity=".8"/><path d="M-20 782Q300 748 700 784T1620 760V920H-20Z" fill="url(#sand)"/>'
    bag=svg(d,b)
    b=palme(110,900,2.1,r,'#2f8f62')+palme(270,910,1.45,r,'#46a874')+palme(1500,900,2.15,r,'#2f8f62',-1)+palme(1340,910,1.4,r,'#46a874',-1)
    for i in range(22): b+=bregne(r.choice([r.uniform(-60,360),r.uniform(1240,1660)]),r.uniform(890,930),r.uniform(.6,1.1),r.uniform(-140,-40),r.choice(['#3a9d6b','#57b884','#2f8f62']))
    return bag,svg('',b)

ud=sys.argv[1]
for n in ('lava','jungle','neonby','dybhav','sort','dag'):
    a,b=globals()[n]()
    open(f'{ud}/{n}-1.svg','w').write(a);open(f'{ud}/{n}-2.svg','w').write(b)
