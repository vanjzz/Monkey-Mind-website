# Monkey Mind

Hjemmeside for Brawl Stars-klubben Monkey Mind (#2QVYJ8QRC): meta for hver gamemode, alle brawlers, push-beregner, balance changes og klubben. På dansk og engelsk og med mange temaer.

Siden ligger på https://vanjzz.github.io/Monkey-Mind-website/

## Sådan er den bygget

Ren HTML, CSS og JavaScript uden byggetrin. GitHub Pages viser filerne, som de er.

| Mappe | Indhold |
|---|---|
| `js/app.js` | Alle sider og menuen med aben |
| `js/push.js` | Trofætabellen og beregningerne |
| `js/en.js` | De engelske tekster til tips, nyheder og skadetal |
| `js/tegn.js` | Neonskilt, ikoner, tips til hver gamemode |
| `data/` | De færdige tal, som siden læser |
| `vaerktoej/` | Kilderne og de scripts, der laver `data/` |

## Sprog og temaer

Tekster på siderne står på begge sprog i `js/app.js` som `tt(dansk, engelsk)`. Tips til brawlers, nyheder, kalender og navne på skadetal ligger på dansk i `data/`, og oversættelsen står i `js/en.js`. Skriver du en ny nyhed, så tilføj den også i `EN_NYT`, ellers vises den på dansk.

Beskrivelser af brawlers er på engelsk som i spillet. Den danske udgave ligger i `data/beskrivelser-da.json` og kan vælges under indstillinger.

Et tema er kun en blok med farver øverst i `css/style.css`. Et nyt tema skal også stå i `TEMAER` i `js/app.js`.

## Tal, der opdaterer sig selv

`.github/workflows/tal.yml` kører `vaerktoej/opdater.mjs` hver tredje time. Scriptet spørger Brawl Stars' officielle API og lægger svarene i `data/live/`:

- **Klubben:** medlemmer, trofæer, placering i Danmark og løbet om Ugens abe (mandag til søndag, dansk tid).
- **Baner:** de baner, der er åbne nu.
- **Meta:** win rates, vi selv regner ud fra Ranked-kampe, hvor alle er Legendary eller højere. Siden skifter først til dem, når der er 1.500 kampe i hver gamemode. Indtil da bruger den tallene i `data/meta.json`.

- **Maps og combos:** de bedste brawlers og makkerpar på hvert map, både fra Ranked og trofækampe de sidste 21 dage. Et map kommer med efter 40 kampe. Med nøglen `NINJA_API_KEY` (gratis på https://brawltime.ninja/developers, ligger som hemmelighed ligesom den anden) kommer de fleste maps fra Brawl Time Ninja, som har mange flere kampe. Deres link skal stå, hvor tallene bliver vist. API'et fortæller ikke, hvilke maps der kommer som de næste.
- **Balance changes og nyheder:** `vaerktoej/hent_nyt.py` læser Supercells blog og oversætter ændringerne til dansk. Det kræver ingen nøgle. Linjer, den ikke kender, bliver stående på engelsk.
- **Skade, liv og healing:** `vaerktoej/hent_skade.py` læser tallene fra Brawl Stars Wiki (Fandom, CC BY-SA) og gemmer dem for Power 1. Siden ganger selv op til den valgte power. Springer et tal for meget, bliver det gamle stående.

Resten kræver en gratis nøgle fra https://developer.brawlstars.com. Den skal laves til IP-adressen `45.79.218.79`, som er RoyaleAPI's proxy, fordi GitHub skifter adresse hele tiden. Nøglen ligger som en hemmelighed med navnet `BRAWL_API_KEY` under Settings, Secrets and variables, Actions. Den må aldrig stå i en fil.

## Opdatere resten i hånden

Kalenderen, de danske nyheder og tekster om nye brawlers skal stadig skrives i hånden.

1. Ret filerne i `vaerktoej/kilder/` (teksterne om brawlers står i `beskrivelser.txt`) eller `lav_nyt_og_klub.py`.
2. Kør `python3 vaerktoej/lav_meta.py`, `lav_nyt_og_klub.py` og `lav_evner.py`.
3. Hæv `?v=` i `index.html` og øverst i `js/app.js`, hvis CSS eller JavaScript er ændret.

Kilder og datoer står i `vaerktoej/kilder/NOTES.md`.

## Billeder og rettigheder

Billeder af brawlers, baner og evner hentes fra Brawlifys CDN og tilhører Supercell. This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy: www.supercell.com/fan-content-policy.

Skrifttyperne Tilt Neon og Rubik er under SIL Open Font License, se `fonts/`.

## Temaer og profil

- `js/tema.js` tegner topbaren og det, der bevæger sig. Landskaberne ligger i `img/tema/` og er tegnet af `vaerktoej/temaer/tegn.py`.
- `js/profil.js` regner ud, hvad en spiller bør pushe. Tallene kommer fra `data/live/spillere/`.

## De realistiske verdener

Landskaber, snore og aber er lavet i 3D med Blender (`pip install bpy numpy scipy scikit-image pillow`). Kilderne ligger i `vaerktoej/tre/`: `alt.sh` laver billederne, og `ud.py` gør dem klar til `img/verden/`, `img/snor/` og `img/abe/`.

## Version 16

- `js/ekstra.js` har siderne under Mere: plan, Ranked-hjælper, mål, dueller, gåde, hjul, garderobe og resten.
- `js/effekt.js` har temaernes store effekter, for eksempel udbruddet i Lava. `js/lyd.js` laver lydene i browseren.
- `js/guide.js` er rundvisningen. En ny side får sin egen forklaring i `SIDE`.
- `img/toej/` er aben i lag (krop, briller, hat), og `img/abe/` er de løbende aber, en slags til hvert tema. `-k` er den forreste med krone.
- `vaerktoej/tre/alt2.sh` tegner de nye billeder, og `KUN="navn" ud.py verden snore lag flok aedel` gør dem klar.
- `data/live/historik.json`, `aktiv.json` og `maphist.json` vokser med tiden. Kurver, dueller, Tilt-tjek og Map-kalender bruger dem.
