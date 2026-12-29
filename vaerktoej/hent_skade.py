"""Henter liv, skade og healing for alle brawlers fra Brawl Stars Wiki (CC BY-SA) og skriver data/live/skade.json.
Køres af .github/workflows/tal.yml. Går noget galt, bliver den gamle fil liggende.

Alle tal i filen er for Power 1. Hver power giver 10 % mere, så Power 11 er det dobbelte.
  {id: {hp:[[tekst,tal]], a:[[tekst,tal,antal?]], s:[...], g:{gadgetnavn:[...]}, p:{star power:[...]}}}
"""
import json, os, re, sys, urllib.parse, urllib.request
HER = os.path.dirname(os.path.abspath(__file__)) + '/'
UD = os.environ.get('SKADE_FIL') or HER + '../data/live/skade.json'
API = 'https://brawlstars.fandom.com/api.php?'
# Wikien skriver gadgets, som de er ved Power 7, og star powers, som de er ved Power 9
GADGET, STAR = 1.6, 1.8
ENHED = {'shell': 'hagl', 'bullet': 'kugle', 'dynamite': 'dynamit', 'punch': 'slag', 'projectile': 'skud', 'dagger': 'dolk', 'arrow': 'pil',
 'mine': 'mine', 'spike': 'pig', 'grenade': 'granat', 'card': 'kort', 'blade': 'klinge', 'shot': 'skud', 'swing': 'sving', 'beam': 'stråle',
 'tick': 'tik', 'drone': 'drone', 'bee': 'bi', 'snowball': 'snebold', 'orb': 'kugle', 'flame': 'flamme', 'fireball': 'ildkugle', 'snow cone': 'iskugle',
 'laser': 'laser', 'rocket': 'raket', 'firework': 'skud', 'hit': 'træffer', 'blob': 'klump', 'sound wave': 'lydbølge', 'coin': 'mønt', 'banknote': 'seddel', 'rat': 'rotte',
 'bolt': 'skud', 'jewel': 'juvel', 'kernel': 'popcorn', 'paint blob': 'klat', 'balloon': 'ballon', 'spirit': 'ånd', 'torpedo': 'torpedo',
 'mushroom': 'svamp', 'cookie': 'småkage', 'spider': 'edderkop', 'explosion': 'eksplosion', 'note': 'tone', 'stone': 'sten', 'slice': 'hug',
 'ant': 'myre', 'fish': 'fisk', 'moth': 'møl', 'bell': 'klokke', 'needle': 'nål', 'minion': 'skygge', 'ally': 'ven', 'second': 'sekund'}
HEL = {k.lower(): v for k, v in {
 'Health': 'Liv', 'Damage': 'Skade', 'Heal': 'Healing', 'Healing': 'Healing', 'Dmg/Heal': 'Skade og healing', 'Damage / Heal': 'Skade og healing', 'Damage/Heal': 'Skade og healing',
 'Damage and Healing': 'Skade og healing', 'Damage / Heal per second': 'Skade og healing pr. sekund', 'Dmg per second': 'Skade pr. sekund', 'After 1st bounce': 'Efter 1. hop', 'After 2nd bounce': 'Efter 2. hop',
 'Damage Increase': 'Ekstra skade', 'Damage Bonus': 'Ekstra skade', 'Max Bonus Damage': 'Ekstra skade, højst', 'Total damage': 'Skade i alt', 'Bonus Heal': 'Ekstra healing', 'Health Increase': 'Ekstra liv',
 'Bear Health': 'Bjørnens liv', 'Bear Damage': 'Bjørnens skade', 'Nita heal per Bear hit': 'Nitas healing pr. slag fra bjørnen', 'Bear heal per Nita hit': 'Bjørnens healing pr. træffer fra Nita',
 'Poison Damage': 'Giftskade', 'Fire Damage': 'Skade fra ild', 'Spray Damage': 'Skade på dem bagved', 'Split Damage': 'Skade, når skuddet deler sig', 'Damage on hit': 'Skade',
 'Head Health': 'Hovedets liv', 'Head Damage': 'Hovedets skade', 'Supercharged Damage': 'Skade med superladet skud', 'Base Health': 'Basens liv', 'Porter Health': 'Portørens liv', 'Porter Dmg.': 'Portørens skade',
 'Minimum damage': 'Skade, mindst', 'Maximum damage': 'Skade, højst', 'Min. damage': 'Skade, mindst', 'Max. damage': 'Skade, højst', 'Damage to special targets': 'Skade på store mål som pengeskabet',
 'Barrel Health': 'Tøndens liv', 'Direct Hit Damage': 'Skade ved direkte træffer', 'Sandbag health': 'Sandsækkenes liv', 'Bounce Damage': 'Skade, når strømmen hopper',
 'Stage 1 damage': 'Skade, trin 1', 'Stage 2 damage': 'Skade, trin 2', 'Stage 3 damage': 'Skade, trin 3', 'Maximum Heal': 'Healing, højst',
 'Mecha damage per bolt': 'Robottens skade pr. skud', 'Mecha Health': 'Robottens liv', 'Mecha Super Damage': 'Robottens Super, skade', 'Mecha Damage Landing': 'Skade, når robotten lander',
 'Clone Health': 'Kopiens liv', 'Kick Damage': 'Spark, skade', 'Shoe Damage': 'Sko, skade', 'Maximum Damage Reduction': 'Skade, der bliver blokeret, højst',
 'Small Egg': 'Lille æg, skade', 'Medium Egg': 'Mellem æg, skade', 'Large Egg': 'Stort æg, skade', 'Big Egg Health': 'Det store ægs liv', 'Hatchling Health': 'Ungens liv', 'Hatchling Dmg.': 'Ungens skade',
 'Clyde Health': 'Clydes liv', 'Damage (Clyde)': 'Clydes skade', 'Damage per grenade (Bonnie)': 'Bonnies skade pr. granat', 'Damage on landing': 'Skade ved landing', 'Bonnie Health': 'Bonnies liv', 'Heal (from Bonnie)': 'Healing fra Bonnie',
 'Damage per punch with Knuckle Busters': 'Skade pr. slag med knojern', 'Damage per punch without Knuckle Busters': 'Skade pr. slag uden knojern', 'Damage while throwing Knuckle Busters': 'Skade, når de bliver kastet', 'Damage while retrieving Knuckle Busters': 'Skade, når de kommer tilbage',
 'Shield Health': 'Skjoldets liv', 'Counterattack damage': 'Skade, når skuddet bliver sendt tilbage', 'post damage': 'Skade fra stolpen', 'Dash damage': 'Skade ved dash', 'Cocoon Health': 'Kokonens liv', 'Landing Damage': 'Skade ved landing',
 'Lawrie Health': 'Lawries liv', 'Lawrie Damage': 'Lawries skade', 'Attached damage': 'Skade på ryggen af en fjende', 'Damage over time': 'Skade over tid',
 'Damage at Stage 1': 'Skade, trin 1', 'Damage at Stage 2': 'Skade, trin 2', 'Damage at Stage 3': 'Skade, trin 3', 'Max. damage at Stage 1/2': 'Skade, højst, trin 1 og 2', 'Max. damage at Stage 3': 'Skade, højst, trin 3',
 'Driller damage per second': 'Borets skade pr. sekund', 'Underground/Destination damage': 'Skade under jorden og ved landing', 'Slash Damage': 'Skade ved sværdhug', 'Damage on the ground': 'Skade, når hun står på jord',
 'Center Hug Damage': 'Skade i midten', 'Center Damage': 'Skade i midten', 'Edge Damage': 'Skade i kanten', 'Main Damage': 'Skade i midten', 'Sides Damage': 'Skade i siderne',
 'Damage while throwing maces': 'Skade, når de bliver kastet', 'Damage while retrieving maces': 'Skade, når de kommer tilbage', '1st Explosion': '1. eksplosion, skade', '2nd Explosion': '2. eksplosion, skade', '3rd Explosion': '3. eksplosion, skade',
 '1st Fire per second': '1. ild, skade pr. sekund', '2nd Fire per second': '2. ild, skade pr. sekund', '3rd Fire per second': '3. ild, skade pr. sekund',
 'Dmg in work mode': 'Skade på arbejde', 'Dmg in party mode': 'Skade til fest', 'Heal in party mode': 'Healing til fest', 'Projectile Damage': 'Skade fra skuddet', 'Activation Damage': 'Skade, når den bliver brugt',
 'Min. bonus dmg': 'Ekstra skade, mindst', 'Special target/Max. bonus dmg': 'Ekstra skade, højst', 'Sandal Damage': '1. angreb, skade', 'Tambourine Damage': '2. angreb, skade', 'Wind Damage': '3. angreb, skade',
 'Returning damage': 'Skade, når hun vender tilbage', 'Last Ammo Damage': 'Skade med det sidste skud', 'Pickup Shell Damage': 'Skade fra patronen', 'Initial damage': 'Skade, når den rammer', 'Bomb Damage': 'Bombens skade', 'Strike Damage': 'Skyggeslagets skade',
 'Jar Damage': 'Krukkens skade', 'Snake Damage': 'Slangens skade', 'Snake Poison Damage': 'Slangens giftskade', 'Snake Health': 'Slangens liv', 'Jar Poison Damage': 'Krukkens giftskade', 'Vase Health': 'Vasens liv',
 'Empowered Attack Damage': 'Sparkets skade', 'Explosion Damage': 'Eksplosionens skade', 'Sword Damage': 'Sværdets skade', 'Melee Damage': 'Skade tæt på', 'Dash/Ranged Damage': 'Skade ved dash og på afstand',
 'Shield Health on herself': 'Skjold til sig selv', 'Shield Health on allies': 'Skjold til venner', 'Max Self Shield': 'Eget skjold, højst', 'Bonus damage per moth': 'Ekstra skade pr. møl',
 'Frog Damage': 'Frøens skade', 'Area Damage': 'Skade i trekanten', 'Edge damage': 'Skade i kanten', 'Central damage': 'Skade i midten', 'Healing (Edge)': 'Healing i kanten', 'Healing (Central)': 'Healing i midten',
 'Maximum marked damage': 'Skade på helt mærket fjende', 'Damage at intersection': 'Skade, når begge rammer',
 'Candy Popper damage': 'Candy Popper, skade', 'Jawbreaker damage': 'Jawbreaker, skade', 'Salmiakki damage per second': 'Salmiakki, skade pr. sekund', 'Pop Rocks damage per second': 'Pop Rocks, skade pr. sekund', 'Strong Mint heal per second': 'Strong Mint, healing pr. sekund',
 'Outer Edge Damage per second': 'Geisha, skade i kanten pr. sekund', 'Damage at close range': 'Ninja, skade tæt på', 'Mark Damage': 'Ninja, skade på mærket fjende'}.items()}
FLERTAL = {'raket': 'raketter', 'kugle': 'kugler', 'dolk': 'dolke', 'pil': 'pile', 'mine': 'miner', 'granat': 'granater', 'klinge': 'klinger', 'stråle': 'stråler', 'drone': 'droner', 'snebold': 'snebolde', 'iskugle': 'iskugler', 'laser': 'lasere',
 'klump': 'klumper', 'lydbølge': 'lydbølger', 'mønt': 'mønter', 'seddel': 'sedler', 'juvel': 'juveler', 'torpedo': 'torpedoer', 'svamp': 'svampe', 'småkage': 'småkager', 'tone': 'toner', 'klat': 'klatter', 'pig': 'pigge'}
ukendte = set()

def rens(s): return re.sub(r'\s+', ' ', re.sub(r'<!--.*?-->|<[^>]+>|\'\'+', ' ', s, flags=re.S)).strip()
def dansk(s):
    s = rens(s); k = s.lower()
    if k in HEL: return HEL[k], None
    m = re.fullmatch(r'(min\.|max\.|minimum|maximum)?\s*(damage|dmg\.?|heal|healing|health) per ([a-z ]+?)(?: at (min|max)\.? range)?', k)
    if m and m[3] in ENHED:
        t = {'d': 'Skade', 'h': 'Healing'}[m[2][0]] if m[2] != 'health' else 'Liv'; e = ENHED[m[3]]
        lang = {'min': ' tæt på', 'max': ' langt væk'}.get(m[4], '')
        return t + ' pr. ' + e + lang + {'mi': ', mindst', 'ma': ', højst'}.get((m[1] or '')[:2], ''), None if m[3] in ('second', 'ally', 'hit', 'tick') else e
    m = re.fullmatch(r'damage at (min|max)\.? range', k)
    if m: return 'Skade ' + {'min': 'tæt på', 'max': 'langt væk'}[m[1]], None
    ukendte.add(s)
    return ('Healing' if 'heal' in k and 'health' not in k else 'Liv' if 'health' in k else 'Skade'), None

def info(w):
    """Læser den første {{... Infobox|a=b|...}} på siden."""
    m = re.search(r'\{\{[^{}|]*Infobox', w); i = m.start(); d = 0; b = ''; P = []; j = i + 2
    while j < len(w):
        if w[j:j+2] in ('{{', '[['): d += 1; b += w[j:j+2]; j += 2; continue
        if w[j:j+2] in ('}}', ']]'):
            if d == 0: break
            d -= 1; b += w[j:j+2]; j += 2; continue
        if w[j] == '|' and d == 0: P.append(b); b = ''
        else: b += w[j]
        j += 1
    P.append(b)
    return {a.strip(): v.strip() for a, v in (p.split('=', 1) for p in P[1:] if '=' in p)}

def tal(s):
    m = re.match(r'\d+(?:\.\d+)?', rens(s or '').replace(',', '')); return float(m[0]) if m else None

def laes(r):
    def raekker(noegle, del_med=1, antal=None):
        ud = []
        for n in ('', '1', '2', '3', '4', '5'):
            v, lab = tal(r.get(noegle + n)), rens(r.get(noegle + 'Label' + n) or '')
            if not v or not lab or 'buffie' in lab.lower(): continue
            t, e = dansk(lab); x = [t, round(v / del_med, 3)]
            if antal and e and not ud: x += [antal, FLERTAL.get(e, e)]
            if x[0] not in [y[0] for y in ud]: ud.append(x)
        return ud
    def antal(k):
        m = re.match(r'(\d+)\s*(<br|\n|$)', (r.get(k) or '').strip()); return int(m[1]) if m and int(m[1]) > 1 else None
    hp = tal(r.get('Health') or r.get('Health1'))
    d = dict(hp=hp, a=raekker('Attack', antal=antal('AttackBullets')), s=raekker('Super', antal=antal('SuperBullets')), g={}, p={})
    if 'Health1' in r: d['a'][0][0] = 'Geisha, skade'   # Kaze har to former
    if r.get('HealthLabel') == 'Clyde Health': d['hpt'] = 'Clydes liv'
    for ud, navn, f in (('g', 'Gadget', GADGET), ('p', 'StarPower', STAR)):
        for n in '12':
            # her hedder felt nummer to "Gadget12" og "Gadget1Label2"
            L = raekker(navn + n, f)
            if L and r.get(navn + n + 'Name'): d[ud][re.sub('[^a-z0-9]', '', r[navn + n + 'Name'].lower())] = L
    return d

def main():
    B = json.load(open(HER + '../data/brawlers.json', encoding='utf-8')); sider = {}
    for i in range(0, len(B), 40):
        q = urllib.parse.urlencode(dict(action='query', prop='revisions', rvprop='content', rvslots='main', redirects=1, format='json', formatversion=2, titles='|'.join(b['name'] for b in B[i:i+40])))
        svar = urllib.request.urlopen(urllib.request.Request(API + q, headers={'User-Agent': 'Mozilla/5.0 (brawl stats)'}), timeout=40)
        for p in json.load(svar)['query']['pages']:
            if 'revisions' in p: sider[p['title'].lower()] = p['revisions'][0]['slots']['main']['content']
    try: gammel = json.load(open(UD, encoding='utf-8'))
    except (OSError, ValueError): gammel = {}
    ud = {}; holdt = []
    for b in B:
        i = str(b['id']); g = gammel.get(i)
        try: d = laes(info(sider[b['name'].lower()]))
        except Exception as e: d = None; print('kunne ikke læse', b['name'], repr(e))
        # Alle kan rette i en wiki. Ser tallene forkerte ud, beholder vi de gamle.
        ok = d and d['hp'] and 1500 <= d['hp'] <= 9000 and d['a'] and all(0 < x[1] < 9000 for x in d['a'] + d['s'])
        if ok and g: ok = all(.6 < n / o < 1.7 for n, o in ((d['hp'], g['hp']), (d['a'][0][1], g['a'][0][1])))
        if not ok: holdt.append(b['name']); d = g
        if d: ud[i] = d
    if len(ud) < len(B) * .9: raise RuntimeError(f'kun {len(ud)} brawlers kunne læses')
    json.dump(ud, open(UD, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'Skade for {len(ud)} brawlers.', 'Beholdt de gamle tal for: ' + ', '.join(holdt) if holdt else '', 'Ukendte ord: ' + ', '.join(sorted(ukendte)) if ukendte else '')

if __name__ == '__main__':
    try: main()
    except Exception as e: print('::warning::Skadetallene blev ikke hentet:', repr(e)); sys.exit(0)
