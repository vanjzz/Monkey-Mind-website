"""Henter nyheder og balance changes fra Supercells egen blog og lægger dem i data/live/nyt.json.

Køres af .github/workflows/tal.yml og kræver ingen nøgle. Kun balance changes, der er nyere end dem
i data/nyt.json, kommer med. Linjer, robotten ikke kan oversætte helt, bliver stående på engelsk,
så der aldrig kommer et forkert tal eller en gættet tekst på siden.
"""
import datetime as dt, json, os, re, sys, urllib.parse, urllib.request
HER = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HER, '../data/')
UD = os.environ.get('NYT_FIL') or DATA + 'live/nyt.json'
BASE = 'https://supercell.com'
MD = 'january february march april may june july august september october november december'.split()
MDA = 'januar februar marts april maj juni juli august september oktober november december'.split()
KAT = {'esports': 'esport', 'community': 'community', 'news': 'nyhed', 'game-updates': 'opdatering', 'release-notes': 'opdatering'}
MAKS_NYHEDER, MAKS_PATCHES = 12, 6

laes = lambda f: json.load(open(f, encoding='utf-8'))
noegle = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
ALIAS = {'grey': 'Gray', 'colonelruffs': 'Ruffs', 'larry': 'Larry & Lawrie', 'lawrie': 'Larry & Lawrie', 'larrylawrie': 'Larry & Lawrie', 'larryandlawrie': 'Larry & Lawrie', 'primo': 'El Primo'}

def navne():
    N = {noegle(b['name']): b['name'] for b in laes(DATA + 'brawlers.json')}
    return {**ALIAS, **N}
def evner():
    """Alle gadgets og star powers, længste navn først."""
    return sorted({e['n'] for L in laes(DATA + 'evner.json').values() for e in L}, key=lambda n: -len(n))

# ---------- fra Supercells format til linjer ----------
def tekst(n): return n.get('value', '') if n['nodeType'] == 'text' else ''.join(tekst(c) for c in n.get('content', []))
def linjer(dok):
    """[(art, linje)] hvor art er 'h' (overskrift), 'p' (tekst) eller 'l' (punkt på en liste)."""
    ud = []
    def liste(n):
        for li in n['content']:
            for c in li['content']:
                if 'list' in c['nodeType']: liste(c)
                else: ud.extend(('l', x) for x in tekst(c).split('\n'))
    for n in dok['content']:
        if 'list' in n['nodeType']: liste(n)
        else: ud.extend(('h' if n['nodeType'].startswith('heading') else 'p', x) for x in tekst(n).split('\n'))
    r = []
    for a, x in ud:
        x = x.replace('\u00a0', ' ').replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"').strip()
        m = re.match(r'[•\-–—*]\s+', x)
        if m: a, x = 'l', x[m.end():]
        x = x.strip()
        if x: r.append((a, x))
    return r

# ---------- én linje bliver til dansk ----------
EGENSKAB = {
 'health': 'liv', 'health points': 'liv', 'base health': 'liv', 'hp': 'liv', 'max health': 'liv', 'damage': 'skade', 'main damage': 'skade', 'cooldown': 'ventetid', 'duration': 'varighed',
 'reload speed': 'ladetid', 'reload time': 'ladetid', 'range': 'rækkevidde', 'radius': 'radius', 'explosion radius': 'eksplosionens radius', 'healing': 'healing', 'heal': 'healing',
 'shield': 'skjold', 'shield duration': 'skjoldets varighed', 'movement speed': 'fart', 'speed': 'fart', 'speed boost': 'ekstra fart', 'speedboost duration': 'fartens varighed', 'speed boost duration': 'fartens varighed',
 'bonus movement speed': 'ekstra fart', 'movement speed boost': 'ekstra fart', 'max movement speed': 'højeste fart', 'projectile speed': 'skuddets fart', 'projectile size': 'skuddets størrelse', 'projectile range': 'skuddets rækkevidde',
 'size': 'størrelse', 'area': 'område', 'spread': 'spredning', 'slow': 'hvor meget fjender sænkes', 'slow potency': 'hvor meget fjender sænkes', 'slow duration': 'hvor længe fjender sænkes', 'stun duration': 'hvor længe fjender er stunnet', 'bonus damage': 'ekstra skade', 'bonus health': 'ekstra liv', 'bonus healing': 'ekstra healing',
 'damage reduction': 'hvor meget skade der blokeres', 'damage resistance': 'hvor meget skade der blokeres', 'damage over time': 'skade over tid', 'burn damage': 'brandskade', 'explosion damage': 'eksplosionens skade', 'area damage': 'områdeskade',
 'charge rate': 'opladning', 'recharge rate': 'opladning', 'rate': 'opladning', 'super charge': 'Super-opladning', 'super charge rate': 'Super-opladning', 'super recharge rate': 'Super-opladning', 'hypercharge rate': 'Hypercharge-opladning', 'hypercharge charge rate': 'Hypercharge-opladning',
 'super charge from super': 'Super-opladning fra Super', 'super charge gained from super': 'Super-opladning fra Super', 'super charge gained from her super': 'Super-opladning fra Super', 'super charge gained from his super': 'Super-opladning fra Super',
 'unload speed': 'tid pr. angreb', 'turret health': "turret'ens liv", 'barrel health': 'tøndens liv', 'box health': 'boksens liv', 'shield percentage': 'skjold', 'cooldown refund': 'ventetid du får igen', 'healing increase': 'ekstra healing', 'max charge time': 'tid til fuld ladning', 'knockback': 'skub', 'first hit damage': 'første slag, skade', 'second hit damage': 'andet slag, skade',
}
LAVT_ER_GODT = {'ventetid', 'ladetid', 'spredning', 'tid pr. angreb', 'tid til fuld ladning'}
DEL = [(r'\bmain attacks?\b', 'Angreb'), (r'\bhyper ?charged? super\b', 'Hypercharge-Super'), (r'\bhypercharge\b(?! (charge )?rate)', 'Hypercharge'), (r'\bsuper\b(?! (re)?charge)', 'Super')]
ENHED = {'%': ' %', 's': ' sek.', 'sec': ' sek.', 'secs': ' sek.', 'second': ' sek.', 'seconds': ' sek.', 'ms': ' ms', '': ''}
TAL = r'(\d+(?:[.,]\d+)*)\s*(%|ms\b|s(?:ec(?:ond)?s?)?\b)?'
OP, NED = r'increased|raised', r'reduced|decreased|lowered'
FRA_TIL = re.compile(rf'(?:(?:from|:)\s*)?{TAL}\s*(?:to|→|➡️?|->|>)\s*{TAL}', re.I)
MED = re.compile(rf'(?:by|:)\s*\+?(\d+(?:\.\d+)?)\s*%', re.I)
TIL = re.compile(rf'(?:to)\s*{TAL}', re.I)
def tal(s):
    s = re.sub(r',(?=\d{3}\b)', '', s).replace(',', '.'); f = float(s); return int(f) if f == int(f) else f

def oversaet(l, evne):
    """Returnerer ([label, fra, til, enhed] eller [label], retning +1/-1/0)."""
    org = l.rstrip(' .'); x = org
    ned, op = re.search(rf'\b({NED})\b', x, re.I), re.search(rf'\b({OP})\b', x, re.I)
    if (ned and op) or len(FRA_TIL.findall(x)) > 1: return [org], 0      # to ændringer i én linje: rør den ikke
    m = FRA_TIL.search(x); by = kun = enh = None
    if not m: by = MED.search(x)
    if not m and not by: kun = TIL.search(x)
    hit = m or by or kun
    if not hit or not (m or ned or op): return [org], 0
    efter = re.sub(r'\([^)]*\)', ' ', x[hit.end():]).strip(' .;,')
    v = re.sub(r'\([^)]*\)', ' ', x[:hit.start()].replace('"', "'") + ' ' + efter)
    v = re.sub(rf'\b({OP}|{NED})\b', ' ', v, flags=re.I)
    raa = re.sub(rf'\b({OP}|{NED})\b', ' ', re.sub(r'\([^)]*\)', ' ', x[:hit.start()].replace('"', "'")), flags=re.I)
    raa = ' '.join(re.sub(r"^\W*(gadget|star ?power)\W+", '', raa, flags=re.I).split()).strip(" -:'→")
    raa = re.sub(r"['\"]?\s+-\s+|['\"]?:\s+|(?<=[\w!?])['\"](?=\s)", ', ', raa)
    raa = ' '.join(raa.replace(" '", ' ').split()) + (f' ({efter})' if raa and efter else '')
    def engelsk():                                            # teksten på engelsk, men tallene på plads
        if not m or enh is None: return [org], 0
        lav = re.search(r'cooldown|decay|reload|time|spread|unload', raa, re.I)
        return [raa[0].upper() + raa[1:], a, b, enh], (-1 if lav else 1) * (1 if b > a else -1)
    if m:
        a, b, ea, eb = tal(m[1]), tal(m[3]), (m[2] or '').lower(), (m[4] or '').lower()
        enh = None if (ea and eb and ENHED[ea] != ENHED[eb]) or a == b or not raa or '%' in raa or re.search(r'\d', x[hit.end():]) else ENHED[eb or ea]
    buffie = bool(re.search(r'\bbuffie[ds]?\b', v, re.I)); v = re.sub(r'\bbuffie[ds]?\b', ' ', v, flags=re.I)
    dele = []; evnelinje = bool(re.search(r'\b(gadget|star ?power)\b', v, re.I))
    for n in evne:                                            # "Fire Starters" er et navn og skal ikke oversættes
        k = re.compile(r'(?<!\w)' + r'\W*'.join(map(re.escape, re.findall(r'\w+', n))) + r'(?!\w)', re.I)
        if k.search(v): v = k.sub(' ', v, 1); dele.append(n); break
    v = re.sub(r'\b(gadget|star ?power|trait|the|his|her|their)\b', ' ', v, flags=re.I)
    ren = lambda t: ' '.join(re.sub(r'[^\w\s]', ' ', t).split())
    for r, d in DEL:
        if ren(v).lower() in EGENSKAB: break
        if re.search(r, v, re.I): v = re.sub(r, ' ', v, 1, re.I); dele.append(d); break
    rest = ren(v).lower()
    if rest not in EGENSKAB and evnelinje and not dele:       # et navn, vi ikke kender: "Long arms cooldown"
        o = ren(v).split()
        for i in range(1, len(o)):
            if ' '.join(o[i:]).lower() in EGENSKAB: dele, rest = [' '.join(o[:i])], ' '.join(o[i:]).lower(); break
    if rest not in EGENSKAB: return engelsk()
    e = EGENSKAB[rest]; dele.append(e)
    if e == 'opladning' and dele[0] == 'Hypercharge': dele = ['Hypercharge-opladning']
    if dele[0] == 'Super' and e.startswith('Super-opladning'): dele = [e]
    lab = ', '.join(dele); lab = lab[0].upper() + lab[1:] + (' (Buffie)' if buffie else '')
    fortegn = -1 if e in LAVT_ER_GODT else 1
    if by:
        if e in ('ladetid', 'tid pr. angreb'): return [org], 0  # "reload speed +10 %" kan betyde begge dele
        return [f"{lab}: {'+' if op else '−'}{by[1].replace('.', ',')} %"], fortegn if op else -fortegn
    if kun: return [f"{lab} er nu {str(tal(kun[1])).replace('.', ',')}{ENHED[(kun[2] or '').lower()]}"], fortegn if op else -fortegn
    if enh is None: return [org], 0
    if e == 'ladetid' and not enh and a >= 100: a, b, enh = a / 1000, b / 1000, ' sek.'
    if op and b < a or ned and b > a:                          # ord og tal er uenige: kun okay for tider
        if e not in LAVT_ER_GODT: return [org], 0
    return [lab, a, b, enh], fortegn if b > a else -fortegn

# ---------- én sektion bliver til en liste af brawlers ----------
AENDRING = re.compile(rf'\b({OP}|{NED}|no longer|now|removed|added|chang\w*|consumes)\b|→|➡', re.I)
SNAK = re.compile(r"\b(we|we're|we've|we'll|our|us|you|i|feel\w*|aim|goal|bit|as such)\b|!$", re.I)
def rubrik(l):
    """'buff', 'nerf', 'mix', 'stop', 'start' eller None for en linje, der kun er en overskrift."""
    k = ' '.join(re.sub(r'[^\w\s]', ' ', l).lower().split())
    if len(k.split()) > 7: return None
    if re.search(r'arena|nano ?power', k): return 'andet'      # gælder ikke de almindelige kampe
    if re.search(r'bug ?fix|^(general )?fixes$|known issue|^note', k): return 'stop'
    if re.fullmatch(r'(new )?(general )?balance changes?( .*)?', k): return 'start'
    if re.fullmatch(r'(major |minor |small )?buffs?', k): return 'buff'
    if re.fullmatch(r'(major |minor |small )?nerfs?', k): return 'nerf'
    if re.fullmatch(r'(changes?|adjustments?|reworks?|mixed( changes?)?|other)', k): return 'mix'
def brawler(l, N):
    """('Shelly', 'nerf' eller None) hvis linjen er et brawlernavn, evt. med 'NERF' bagefter."""
    m = re.fullmatch(r"\W*([\w .&'\-]+?)\W*(?:[-–—:(]\s*(?:major |minor |small )?(buff|nerf|change)s?\b\W*)?", l, re.I)
    if m and len(m[1]) < 25: return N.get(noegle(m[1])), {'change': 'mix'}.get((m[2] or '').lower(), (m[2] or '').lower()) or None
    return None, None
def sektion(L, N, evne, altid=True):
    """altid=False: tag først noget med, når der har stået 'Balance changes'."""
    med, art, nu, ud, andet = altid, None, None, {}, False
    for a, l in L:
        r = rubrik(l)
        if r:
            if r in ('stop', 'andet'): med, nu, andet = False, None, r == 'andet'
            elif r == 'start': med, art, nu, andet = True, None, None, False
            elif med:
                if nu and not ud[nu]['l']: ud[nu]['art'] = r   # DAMIAN / BUFF
                elif nu and a != 'h' and ud[nu]['egen']: ud[nu]['art'] = 'mix'
                else: art, nu = r, None
                if nu: ud[nu]['egen'] = True
            continue
        n, egen = brawler(l, N)
        if n and (med or egen and not andet):
            if not med: med, art = True, None
            nu = n; x = ud.setdefault(n, dict(l=[], ret=[], art=None, egen=False))
            t = egen or art
            x['art'] = t if x['art'] in (None, t) else 'mix'; x['egen'] = bool(egen); continue
        if not med: continue
        if a == 'p' and len(l) < 25 and not AENDRING.search(l): nu = None; continue   # ukendt navn eller overskrift
        if a == 'h': nu = None; continue
        if not nu or not AENDRING.search(l) or len(l) > 170: continue
        if a == 'p' and SNAK.search(l): continue
        if re.match(r'(bug )?fix(ed)?\b|note\b', l, re.I) or len(l) > 110 and not re.search(r'\d', l): continue
        o, ret = oversaet(l, evne)
        ud[nu]['l'].append(o); ud[nu]['ret'].append(ret)
    res = []
    for n, x in ud.items():
        if not x['l']: continue
        R = {r for r in x['ret'] if r}
        t = x['art'] or ('mix' if len(R) != 1 else 'buff' if R == {1} else 'nerf')
        res.append(dict(b=n, t=t, l=x['l']))
    return res

# ---------- artikler ----------
def hent(sti):
    r = urllib.request.Request(BASE + urllib.parse.quote(sti, safe='/%'), headers={'User-Agent': 'Mozilla/5.0'})
    t = urllib.request.urlopen(r, timeout=30).read().decode('utf-8')
    return json.loads(re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', t, re.S)[1])['props']['pageProps']
def sektionsdato(titel, udgivet):
    m = re.search(rf'\b({"|".join(x[:3] for x in MD)})[a-z]*\.?\s+(\d{{1,2}})(?:st|nd|rd|th)?\b', titel, re.I)
    if not m: return None
    md = [x[:3] for x in MD].index(m[1][:3].lower()) + 1; g = dt.date.fromisoformat(udgivet)
    for aar in (g.year + 1, g.year, g.year - 1):
        try: d = dt.date(aar, md, int(m[2]))
        except ValueError: continue
        if d <= g + dt.timedelta(days=45): return d.isoformat()
def antal(L):
    t = {k: sum(x['t'] == k for x in L) for k in ('buff', 'nerf', 'mix')}
    dele = [f"{n} blev {o}" for n, o in ((t['buff'], 'bedre'), (t['nerf'], 'dårligere'), (t['mix'], 'ændret på andre måder')) if n]
    return ', '.join(dele[:-1]) + (' og ' if len(dele) > 1 else '') + dele[-1] + '.'
def balance(art, sti, N, evne):
    """Alle balance changes i en artikel: hver maintenance for sig og den store opdatering."""
    udgivet = art['publishDate'][:10]; blokke = []
    for b in art['bodyCollection']:
        j = (b.get('text') or {}).get('json') if isinstance(b.get('text'), dict) else None
        if j: blokke.append(((b.get('title') or '').strip(), j))
    datoer = [d for d in (sektionsdato(t, udgivet) for t, _ in blokke if re.search('maintenance|update|hotfix|patch', t, re.I)) if d]
    ud = []
    for t, j in blokke:
        d = sektionsdato(t, udgivet)
        stor = re.fullmatch(r'\W*balance changes?\W*', t, re.I) or not t and re.search('balance', art['title'], re.I)
        if not stor and not (d and re.search('maintenance|update|hotfix|patch', t, re.I)): continue
        L = sektion(linjer(j), N, evne, altid=bool(stor))
        if not L: continue
        if stor:
            m = re.search('|'.join(MD), art['title'], re.I)
            titel = (MDA[MD.index(m[0].lower())].capitalize() + '-opdateringen') if m else 'Balance changes'
        else: titel = 'Balance-patch'
        ud.append(dict(id=sti + '#' + ('stor' if stor else d), dato=min(datoer + [udgivet]) if stor else d, titel=titel, tekst=antal(L), kilde=BASE + sti, auto=True, liste=L))
    return ud

def main():
    try: gl = laes(UD)
    except (OSError, ValueError): gl = {}
    fast = laes(DATA + 'nyt.json'); basis = max(p['dato'] for p in fast['balance'])
    N, evne = navne(), evner()
    forside = hent('/brawlstars/en/blog/')['cards']
    if not forside: raise RuntimeError('bloggen var tom')
    kort = {c['href']: c for c in forside}
    nyheder = [dict(dato=c['publishedAt'][:10], type=KAT.get(c['categorySlug'], 'nyhed'), titel=' '.join(c['title'].split()), kilde=BASE + c['href']) for c in forside]
    nyheder = sorted(nyheder, key=lambda x: x['dato'], reverse=True)[:MAKS_NYHEDER]
    # artikler, der kan have balance changes. Den seneste, vi kender, bliver altid tjekket igen,
    # for Supercell skriver nye maintenances ind i den gamle artikel
    vil = [h for h, c in kort.items() if re.search(r'release notes|balance|maintenance|patch', c['title'], re.I)]
    vil += [h for h in gl.get('foelger', []) if h not in vil]
    vil = vil[:4]
    P = {p['id']: p for p in gl.get('balance', [])}
    for sti in vil:
        try: art = hent(sti)
        except Exception as e: print(f'{sti}: {e}'); continue
        for p in balance(art, sti, N, evne):
            if p['id'] in P: p['dato'] = P[p['id']]['dato']        # datoen fra første gang, vi så den
            if p['dato'] > basis: P[p['id']] = p
    B = sorted((p for p in P.values() if p['dato'] > basis), key=lambda p: p['dato'], reverse=True)[:MAKS_PATCHES]
    ny = dict(opdateret=dt.datetime.now(dt.timezone.utc).date().isoformat(), foelger=vil, balance=B, nyheder=nyheder)
    if ny != gl:
        os.makedirs(os.path.dirname(UD), exist_ok=True)
        json.dump(ny, open(UD, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    eng = sum(len(l) == 1 and not re.search(' er nu |: [+−]', l[0]) for p in B for x in p['liste'] for l in x['l'])
    print(f"Nyheder: {len(nyheder)}. Nye balance changes: {len(B)} omgange ({eng} linjer på engelsk).")

if __name__ == '__main__':
    try: main()
    except Exception as e: print(f'::warning::Nyhederne blev ikke hentet: {e}')   # de gamle bliver stående
