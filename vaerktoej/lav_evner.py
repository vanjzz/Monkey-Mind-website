import json,re
import os; HER=os.path.dirname(os.path.abspath(__file__))+'/'
R=HER+'kilder/evner.txt'; D=HER+'../data/'
br={b['id']:b['name'] for b in json.load(open(D+'brawlers.json',encoding='utf-8'))}
out={}; ids=[]; names=[]
for l in open(R,encoding='utf-8').read().strip().split('\n'):
    n,*ev=l.split('|'); i=16000000+int(n); L=[]; ude=n=='88'  # Buzz Lightyear findes ikke længere i spillet
    assert ude or i in br,n
    for e in ev:
        # navne kan indeholde kolon ("Order: Swap"): teksten starter efter det sidste ": " før en sætning med stort
        m=re.match(r'^([GS])(\d*) (.+)$',e); assert m,e
        t,k,rest=m.groups()
        for pre in('Order: ','Protocol: ','Mission: '):
            if rest.startswith(pre): name,d=rest[len(pre):].split(': ',1); name=pre+name; break
        else: name,d=rest.split(': ',1)
        assert d.endswith('.') and len(d)<130 and name,(n,name,len(d))
        L.append(dict(t=t.lower(),n=name,d=d,**({'i':23000000+int(k)} if k else {})))
        if k: ids.append(int(k)); names.append((int(k),re.sub('[^a-z0-9]','',name.lower().replace('é','e')))) 
    g=sum(x['t']=='g' for x in L); assert (g,len(L)-g)in((2,2),(1,3)),(n,g,len(L))
    if not ude: out[i]=L
assert set(out)==set(br),(set(br)-set(out))
json.dump(out,open(D+'evner.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
h=0
for k,n in sorted(names):
    for c in f'{k}{n}': h=(h*31+ord(c))&0xffffffff
print(len(out),'brawlers',len(ids),'evner, unikke',len(set(ids)),'sum',sum(ids),'hash',h)
import os; print(os.path.getsize(D+'evner.json'))
