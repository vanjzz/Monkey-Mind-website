"""Builds site/data/*.json from the raw research files. Run: python3 -I build_data.py"""
import json, collections, re, os, unicodedata
import os; HER=os.path.dirname(os.path.abspath(__file__))+'/'
RAW=HER+'kilder/'; OUT=HER+'../data/'
os.makedirs(OUT, exist_ok=True)
CLS={'D':'Damage Dealer','T':'Tank','M':'Marksman','R':'Artillery','K':'Controller','A':'Assassin','S':'Support'}
def slug(n):
    n=unicodedata.normalize('NFKD',n.lower()).replace('&','og')
    return re.sub(r'[^a-z0-9]+','-',n).strip('-')
TXT={l.split('|')[0]:l.rstrip('\n').split('|')[1:] for l in open(RAW+'beskrivelser.txt',encoding='utf-8')}
B=[]
for l in open(RAW+'brawlers.txt',encoding='utf-8'):
    i,n,c,r,tip=l.rstrip('\n').split('|'); an,su,*tr=TXT[n]   # angreb, Super og evt. træk
    B.append(dict(id=16000000+int(i),name=n,slug=slug(n),cls=CLS[c],rar=int(r),a=an,s=su,**({'x':tr[0]} if tr else {}),tip=tip))
names={b['name'] for b in B}
assert len(B)==111 and len(names)==111 and len({b['slug'] for b in B})==111
json.dump(B,open(OUT+'brawlers.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)

# --- win rates per mode -------------------------------------------------
modes=['gemGrab','brawlBall','heist','bounty','hotZone','knockout']
meta={}
PRIOR=800   # pulls small samples towards 50 %
for m in modes:
    rows=[]
    for l in open(RAW+m+'.csv',encoding='utf-8'):
        n,w,g=l.rsplit(',',2); n=n.strip(); w=float(w); g=int(g)
        assert n in names,(m,n)
        rows.append([n,w,g,round((w*g+50*PRIOR)/(g+PRIOR),2)])
    assert len({r[0] for r in rows})==len(rows)
    meta[m]=rows
rows=[]
for l in open(RAW+'soloShowdown.csv',encoding='utf-8'):
    n,w=l.rsplit(',',1); n=n.strip(); assert n in names,n
    rows.append([n,float(w),None,float(w)])
assert {r[0] for r in rows}==names,(names-{r[0] for r in rows})
meta['showdown']=rows

def tiers(rows, cuts):
    rows=sorted(rows,key=lambda r:-r[3])
    out=[]
    for r in rows:
        t='D'; w=round(r[3]+1e-9,1)   # det viste tal er det justerede, så rækkefølge, tier og procent passer sammen
        for name,c in cuts:
            if w>=c: t=name; break
        out.append(dict(n=r[0],w=w,g=r[2],t=t))
    return out
C3=[('S',52.4),('A',50.4),('B',48.6),('C',46.4)]
CS=[('S',72.5),('A',69.0),('B',66.0),('C',62.5)]
res={}
for m in modes: res[m]=tiers(meta[m],C3)
res['showdown']=tiers(meta['showdown'],CS)
for m,r in res.items():
    c=collections.Counter(x['t'] for x in r); print(m,len(r),dict(c),'top:',[x['n'] for x in r[:6]])

# --- World Finals drafts ------------------------------------------------
MAP={'Hard Rock Mine':'gemGrab','Crystal Arcade':'gemGrab','Deathcap Trap':'gemGrab',
 'Pinhole Punt':'brawlBall','Triple Dribble':'brawlBall','Beach Ball':'brawlBall',
 'Layer Cake':'bounty','Dry Season':'bounty','Hideout':'bounty',
 'Open Business':'hotZone','Ring of Fire':'hotZone','Dueling Beetles':'hotZone',
 'Out in the Open':'knockout',"Belle's Rock":'knockout','Goldarm Gulch':'knockout',
 'Safe Zone':'heist','Hot Potato':'heist','Kaboom Canyon':'heist'}
KP=collections.defaultdict(collections.Counter); KB=collections.defaultdict(collections.Counter); P=collections.defaultdict(lambda:[0,0,0]); sets=collections.Counter(); tot=collections.defaultdict(lambda:[0,0,0])
for l in open(RAW+'wf.txt',encoding='utf-8'):
    if l.startswith('#') or not l.strip(): continue
    mp,sc,_,pa,ba,_,pb,bb=l.rstrip('\n').split('|'); m=MAP[mp]; sets[m]+=1
    a,b=map(int,sc.split(':'))
    for side,won in ((pa,a>b),(pb,b>a)):
        for n in side.split(','):
            assert n in names,n
            P[m,n][0]+=1; P[m,n][2]+=won; tot[n][0]+=1; tot[n][2]+=won; KP[mp][n]+=1
    for n in set(ba.split(',')+bb.split(',')):
        assert n in names,n
        P[m,n][1]+=1; tot[n][1]+=1; KB[mp][n]+=1
pro={'sets':dict(sets),'total':sum(sets.values()),
     'all':[dict(n=n,p=v[0],b=v[1],w=v[2]) for n,v in sorted(tot.items(),key=lambda kv:(-(kv[1][0]+kv[1][1]),-kv[1][0],kv[0]))],
     'modes':{m:[dict(n=n,p=v[0],b=v[1],w=v[2]) for (mm,n),v in sorted(P.items(),key=lambda kv:(-(kv[1][0]+kv[1][1]),-kv[1][0],kv[0][1])) if mm==m] for m in modes}}
print('sets',pro['sets'],pro['total'])
for m in modes: print(m,[(x['n'],x['p'],x['b']) for x in pro['modes'][m][:8]])

maps={
 'gemGrab':[['Double Swoosh','Bo',56.6,'Emz'],['Gem Fort','Bo',57.6,'Edgar'],['Hard Rock Mine','Bo',57.6,'Spike'],['Undermine','Bo',57.6,'Spike']],
 'brawlBall':[['Center Stage','Rico',55.7,'Griff'],['Pinball Dreams','Bibi',56.2,'Griff'],['Sneaky Fields','Bibi',56.5,'Griff'],['Triple Dribble','Bibi',56.5,'Bibi']],
 'knockout':[["Belle's Rock",'Tick',57.1,'Brock'],['Flaring Phoenix','Tick',56.9,'Brock'],['New Horizons','Brock',56.2,'Brock'],['Out in the Open','Brock',56.7,'Brock']],
 'hotZone':[['Dueling Beetles','Bibi',58.8,'Emz'],['Open Business','Tick',58.0,'Spike'],['Parallel Plays','Juju',60.5,'Edgar'],['Ring of Fire','Bo',61.7,'Spike']],
 'heist':[['Bridge Too Far','Jessie',58.0,'Colt'],['Hot Potato','Nita',61.2,'Colt'],['Kaboom Canyon','Nori',59.7,'Colt'],['Safe Zone','Jessie',60.6,'Colt']],
 'bounty':[['Dry Season','Tick',56.6,'Brock'],['Hideout','Tick',55.0,'Piper'],['Layer Cake','Tick',57.1,'Brock'],['Shooting Star','Tick',54.9,'Piper']]}
for ms in maps.values():
    for x in ms: assert x[1] in names and x[3] in names
IDS={"Double Swoosh":15000115,"Gem Fort":15000010,"Hard Rock Mine":15000007,"Undermine":15000011,"Center Stage":15000132,"Pinball Dreams":15000118,"Sneaky Fields":15000050,"Triple Dribble":15000025,"Belle's Rock":15000368,"Flaring Phoenix":15000440,"New Horizons":15000703,"Out in the Open":15000548,"Dueling Beetles":15000306,"Open Business":15000292,"Parallel Plays":15000293,"Ring of Fire":15000300,"Bridge Too Far":15000072,"Hot Potato":15000053,"Kaboom Canyon":15000018,"Safe Zone":15000019,"Dry Season":15000083,"Hideout":15000022,"Layer Cake":15000082,"Shooting Star":15000005}
def top(c,n):
    r=sorted(c.items(),key=lambda kv:(-kv[1],kv[0])); return [k for k,v in r[:n] if v>1]
for ms in maps.values():
    for x in ms: x.append(IDS[x[0]]); x.append([top(KP[x[0]],3),top(KB[x[0]],2)] if x[0] in KP else None)
print({x[0]:x[5] for ms in maps.values() for x in ms if x[5]})
json.dump(dict(opdateret='2026-12-27',kampe=616024,showdownKampe=2980969,modes=res,maps=maps),open(OUT+'meta.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
json.dump(pro,open(OUT+'pro.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
