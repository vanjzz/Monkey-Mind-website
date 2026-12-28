import json
import os; HER=os.path.dirname(os.path.abspath(__file__))+'/'
OUT=HER+'../data/'
names={b['name'] for b in json.load(open(OUT+'brawlers.json',encoding='utf-8'))}
S=' sek.'; P=' %'
def B(n,t,*l): 
    assert n in names,n; assert t in('buff','nerf','mix')
    return dict(b=n,t=t,l=[list(x) for x in l])
KILDE='https://supercell.com/brawlstars/en/blog/game-updates/release-notes-november-2026/'
balance=[
dict(dato='2026-11-11',titel='Lille balance-patch',tekst='En mindre omgang ni dage før World Finals. Næsten kun nerfs. Der er ikke kommet nye balance changes siden.',kilde=KILDE,liste=[
 B('Amber','nerf',('Angreb',2100,1800),('Super-opladning fra Super',53,40)),
 B('Mr. P','nerf',('Porter Reinforcements koster nu ammo',),('Porter Reinforcements, ventetid',22,26,S)),
 B('Vince','nerf',('Larver pr. Hypercharge-Super',6,4),('Hypercharge-larver mister liv 30 % hurtigere',)),
 B('Lou','nerf',('Avalanche, frys pr. træf',50,40,P)),
 B('Chester','nerf',("Prankster's Surprise, boksens liv",2250,1800),('Hypercharge giver 35 % mindre Super pr. skud (Buffie)',)),
 B('Gale','nerf',('North Wind Wall, ventetid',22,26,S),('North Wind Wall, hvor meget skud drejes',30,20,P),('North Wind Wall, fart til venners skud (Buffie)',30,20,P)),
 B('Mandy','nerf',('Cookie Crumbs, ventetid du får igen (Buffie)',50,30,P),('Caramelize gør fjender 10-25 % langsommere i stedet for et fast tal',)),
 B('Wendy','mix',('Angreb',1000,800),('Skjold, når hun rammer fjender',30,38,P)),
 B('Thunder Frogs','nerf',('Angreb, midten af trekanten',1050,900),('Soothing Shock, liv',2000,1500),('Leech Landing, liv af skaden',75,50,P)),
 B('Rey','nerf',("Queen's Gambit, ventetid",15,18,S)),
]),
dict(dato='2026-11-03',titel='Den store november-opdatering',tekst='27 brawlers blev ændret samme dag, som Ranked blev lavet om. Shade, Gus og Amber fik de hårdeste nerfs, og Draco fik det største buff.',kilde=KILDE,liste=[
 B('Draco','buff',('Super, skade',1120,1620),('Super, mindre skade på ham',20,25,P)),
 B('Hank','buff',('Liv',5500,6000)),
 B('Shelly','buff',('Angreb',300,340),('Super',320,360)),
 B('Melodie','buff',('Angreb',460,500),('Toner',920,1000),('Beholder sine Super-ladninger, når hun dør',)),
 B('Chuck','buff',('Ladetid',2,1.8,S),('Beholder sine Super-ladninger, når han dør',)),
 B('Darryl','buff',('Super',660,720),('Beholder sine Super-ladninger, når han dør',)),
 B('Ziggy','buff',('Angreb',950,1050),('The Great Ziggini, ekstra skade',18,7,P)),
 B('Buster','buff',('Super lader 10 % hurtigere tæt på venner',)),
 B('Angelo','buff',('Buen lader 10 % hurtigere op',)),
 B('R-T','buff',('Skuddene er 15 % større',)),
 B('Shade','nerf',('Liv',3700,3400),('Super varer',6,4,S),('Jump Scare, skjold',1000,400),('Jump Scare, ventetid',18,24,S),('Hardened Hoodie, skjold',30,20,P),('Super lader 12 % langsommere',)),
 B('Gus','nerf',('Ånder på banen ad gangen',10,3),('Knockback Spirit, skade',540,260),('Knockback Spirit, ventetid',18,26,S),('Health Bonanza, ekstra liv',75,50,P),('Super lader 8 % langsommere',)),
 B('Amber','nerf',('Dancing Flames, ventetid',14,20,S),('Fire Starters, ventetid',24,28,S),('Super, skade over tid',480,400),('Hypercharge, radius på Super',1600,1200)),
 B('Max','nerf',('Sneaky Sneakers, ventetid',18,24,S),('Sneaky Sneakers varer',3,2,S),('Super Charged, skjold varer',4,3,S),('Super lader 23 % langsommere, når hun går',)),
 B('Wendy','nerf',('Skuddene er 20 % mindre',),('Wind-Powered, rækkevidde',15,10),('Slowing Shield, hvor meget fjender sænkes',20,15,P)),
 B('Ash','nerf',('Super lader 15 % langsommere',),('Får 40 % mindre Super af sin egen Super',)),
 B('Maisie','nerf',('Angreb',1500,1360)),
 B('Pierce','nerf',('Sidste skud',1500,1400)),
 B('Nori','nerf',('Super, skade pr. fisk',4,3,P)),
 B('Colette','nerf',('Hypercharge: andet skud giver 75 % mindre Super',)),
 B('Brock','nerf',('Hypercharge lader 28 % langsommere',),('More Rockets, fart (Buffie)',30,20,P),('Rocket No. 4, ventetid på langt skud (Buffie)',6,8,S)),
 B('Rico','nerf',('Robo Retreat, fart',35,25,P),('Robo Retreat, maks. fart (Buffie)',50,40,P),('Multiball, hvor meget fjender sænkes (Buffie)',30,20,P)),
 B('Surge','mix',('Hypercharge giver ikke længere level 5 med det samme',),('Skyder hurtigere, tid pr. angreb',470,400,' ms'),('Power Shield, ventetid',22,18,S),('Power Shield, ventetid du får igen (Buffie)',50,30,P)),
 B('Cosmo','mix',('Liv',3400,3600),('Telescope Trap, ventetid',20,24,S),('Telescope Trap, størrelse',1300,1000)),
 B('Damian','mix',('Almindeligt slag',700,800),('Ildslag',800,880),('Super, fart på hoppet',3000,2400)),
 B('Squeak','mix',('Angreb',1160,1280),('Super',1000,1100),('Chain Reaction, ekstra skade',15,10,P)),
 B('Kit','mix',('Skaden fra Super falder nu efter 0,75 og 1,5 sek. i stedet for 1 og 2',)),
])]
kalender=[
 dict(fra='2026-12-21',til='2026-12-31',titel='Rey og Ruby',tekst='Release-event for den af de to, du ikke valgte. Du får en boks for hver to sejre.',sikker=False),
 dict(fra='2026-12-03',til='2027-01-07',titel='Brawlidays, sæson 57',tekst='Nuværende Brawl Pass. Derefter kommer sæson 58.',sikker=False),
 dict(fra='2027-01-16',til='2027-01-17',titel='BSC Invitational',tekst='Første store turnering i 2027.',sikker=True),
 dict(fra='2026-12-17',til='2027-01-21',titel='Ranked sæson 52',tekst='Når den slutter, falder alle to ranks.',sikker=True),
]
nyheder=[
 dict(dato='2026-12-21',type='brawler',titel='Den sidste af Rey og Ruby kan låses op',tekst='Valgte du Rey i julekalenderen, kan du nu vinde Ruby, og omvendt. Du får en boks for hver to sejre, og 14 bokse giver brawleren.'),
 dict(dato='2026-12-22',type='klub',titel='Mega Tree afløste Mega Pig i julen',tekst='Klub-eventet kørte 22.-25. december med 3 billetter om dagen til hvert medlem. Mega Pig ventes tilbage i januar.'),
 dict(dato='2026-12-17',type='ranked',titel='Ranked sæson 52 er i gang',tekst='Seks nye gratis brawlers på højeste niveau, blandt andre Edgar. Sæsonen slutter 21. januar.'),
 dict(dato='2026-12-12',type='brawler',titel='Rey og Ruby er ude',tekst='Kongen og dronningen af Toyland er de første brawlers, der er lavet til at spille sammen. De healer hinanden og løber hurtigere mod hinanden.'),
 dict(dato='2026-12-10',type='event',titel='Jingle Brawls',tekst='Vind kampe gennem flere baner for at pynte juletræet. Hver brawler kan kun bruges én gang pr. forsøg.'),
 dict(dato='2026-12-03',type='saeson',titel='Sæson 57: Brawlidays',tekst='Julesæson med skins til Squeak og Draco i Brawl Pass, julekalender og den nye gamemode Counterlight.'),
 dict(dato='2026-11-22',type='esport',titel='Natus Vincere vandt World Finals',tekst='NAVI slog FUT Esports 4-3 i finalen i Tokyo. Colonel Ruffs var mest valgt, og Lou var mest bannet.'),
 dict(dato='2026-11-19',type='brawler',titel='Thunder Frogs er ude',tekst='Tre frøer i én legendary brawler. De laver en trekant af strøm og kan samle sig til én kæmpefrø.'),
 dict(dato='2026-11-03',type='ranked',titel='Ranked blev lavet om',tekst='Ranked åbner nu ved 5.000 trofæer, alle brawlers skal være Power 11, og du falder kun to ranks ved ny sæson i stedet for seks.'),
 dict(dato='2026-11-03',type='event',titel='Nye gamemodes',tekst='Mega Showdown med 20 spillere, Counterlight og Super Hockey kom med november-opdateringen.'),
 dict(dato='2026-11-03',type='brawler',titel='Nye Buffies og Hypercharges',tekst='Buffies til Mr. P, Lou, Gale, Mandy, Chester og Berry. Hypercharge til Cosmo og Vince.'),
]
nyheder.sort(key=lambda x:x['dato'],reverse=True)
json.dump(dict(opdateret='2026-12-28',balance=balance,kalender=kalender,nyheder=nyheder),open(OUT+'nyt.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print([ (p['dato'],len(p['liste']),{t:sum(x['t']==t for x in p['liste']) for t in('buff','nerf','mix')}) for p in balance])

M='''MM|BrawlAlex🐐;v;160665;2Y0VUV2Y0
Wake Up?;m;134823;UPP00P8JV
Kukimuki;m;131742;8UYLVGLLR
breeze;m;129560;YULPQUQJC
Remus [RO];m;127492;8GG0YRJCC
C⚡️🏴⚡️;m;126072;9CGQJVC0V
Heracles;v;125425;8UPULLGUU
Jectab;m;121459;8PLVU2J
•~Skill Issue•~;m;121206;QRVLGYLQ9
TEDX3;m;120085;8VU8U20LR
MM|V1MM3L;m;119795;PJCJ0YCR0
Bad random;m;119314;P2VQLLVJJ
↯ |Lamsinho;m;118687;GRVJ9829U
super;m;117552;2Y090URQP
Gustav;m;116384;YCLQ8G2PJ
Regah;m;116051;YV0U2V829
R1̷G3̷R🍺;m;115780;8JUCR9QYV
Slínter零;m;113153;P9L9J9QY
I🤔 there4 I am;m;111976;2PCV29L2G
Youtube TayzoBs;m;111863;2LY0P29GVL
TH|MateoX16;m;110943;QJJP0RC8Y
MICRO;m;108964;2RRG2G2UJ
daddi;m;108238;L8L2VGG0V
Parzival;m;105809;28G8GVYJG
caprisonne;m;105611;PJUYQJ2
MM | Sbviva⚡️;v;104032;P2Y00Y9G0
MM | Blackfire;m;103144;98VGUUYC8
MM|MRSPIDERNIK;v;78011;90GRJ28PG
MM|L1lolsen;p;77680;2RQULQ8Q9'''.split('\n')
R={'p':'president','v':'vicePresident','m':'member'}
ml=[]
for l in M:
    n,r,t,g=l.rsplit(';',3); ml.append(dict(n=n,r=R[r],t=int(t),g=g))
assert len(ml)==29 and sum(m['t'] for m in ml)==3361516,sum(m['t'] for m in ml)
json.dump(dict(opdateret='2026-12-28T22:57:00Z',navn='Monkey Mind',tag='2QVYJ8QRC',trofaeer=3361516,krav=100000,type='open',discord=None,medlemmer=ml),open(OUT+'klub.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('klub ok',len(ml))
