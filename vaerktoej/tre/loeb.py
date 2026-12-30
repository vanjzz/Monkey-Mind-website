import sys;sys.argv=sys.argv[:1]+sys.argv[1:]
from abe import *
def trit(f): # f 0..1: fodens plads i forhold til hoften, jorden er z=0
    f%=1
    if f<.42:u=f/.42;return .75-1.5*u,0
    u=(f-.42)/.58;e=u*u*(3-2*u);return -.75+1.5*e,.55*math.sin(math.pi*u)
def loeb(t):
    ho=.10*math.sin(2*math.pi*(t+.1));hi=V(-.95,0,.05-ho);sk=V(.85,0,.12+ho);J=-1.45;ar=[];be=[]
    for y,fa in((-.40,0),(.40,.12)):
        x,z=trit(t+fa);h=V(sk[0]+x*1.05+.1,y*1.05,J+z);s=sk+V(0,y,-.05);ar.append([s,led(s,h,.92,.92,V(-1,y*.4,0)),h])
    for y,fa in((-.36,.45),(.36,.57)):
        x,z=trit(t+fa);h=V(hi[0]+x*1.05-.05,y*1.05,J+z);s=hi+V(0,y,-.1);be.append([s,led(s,h,.92,.92,V(1,y*.4,.1)),h])
    hv=.12*math.sin(2*math.pi*t+1)
    return dict(pl=.62,H=hovedM((1.72,-.22,.92+ho*1.3),(.02,.0,math.radians(48))),hs=.80,r0=.52,r1=.55,krop=[sk+V(-.1,0,0),hi+V(.1,0,0)],arme=ar,ben=be,
      hale=buet([hi+V(-.4,0,.15),hi+V(-1.0,0,.45+hv),hi+V(-1.35,0,1.05+hv),hi+V(-1.15,0,1.6+hv*2),hi+V(-.8,0,1.5+hv*2),hi+V(-.95,0,1.25+hv*2)],6),
      ret=[V(.75,0,-.65)]*2+[V(.8,0,-.6)]*2,ned=[V(-.6,0,-.8)]*4)
TEMA=dict(lava=('ild',None),sne=('yeti',None),jul=('brun','nisse'),halloween=('zombie','heks'),paaske=('kanin','oerer'),oerken=('sand','turban'),rummet=('rum','hjelm'),neonby=('cyber',None),dybhav=('hav','snorkel'),dag=('guld','straa'),sort=('nat',None),guld=('statue',None),is_=('krystal',None),tokyo=('raev','baand'),tempel=('sort','turban'),storm=('storm',None),banan=('banan',None))
if __name__=='__main__':
    import os
    navn,foerer,w,sa=sys.argv[1],sys.argv[2]=='1',int(sys.argv[3]),int(sys.argv[4]);art,hat=TEMA[navn];F=range(8) if len(sys.argv)<6 else [int(sys.argv[5])]
    for i in F:
        ud=f'/tmp/loeb/{navn}{"-k" if foerer else ""}-{i}.png'
        if os.path.exists(ud) and len(sys.argv)<6:continue
        nulstil();abe(loeb(i/8),art,tæt=.24,krone=foerer and hat!='hjelm',hat=None if foerer and hat!='hjelm' else hat,d=.06)
        lys([((-3,-6,5),(0,0,0),800,(1,.95,.88),3),((5,-4,2),(0,0,0),260,(.7,.85,1),2),((0,5,4),(0,0,0),900,(1,.85,.6),3)]);kamera((.15,-14,.62),(.15,0,.47),6.3,w,w*13//16,sa);rend(ud)
