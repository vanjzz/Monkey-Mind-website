# Monkey Mind

Hjemmeside for Brawl Stars-klubben Monkey Mind (#2QVYJ8QRC): meta for hver gamemode, alle brawlers på dansk, push-beregner, balance changes og klubben.

Siden ligger på https://vanjzz.github.io/Monkey-Mind-website/

## Sådan er den bygget

Ren HTML, CSS og JavaScript uden byggetrin. GitHub Pages viser filerne, som de er.

| Mappe | Indhold |
|---|---|
| `js/app.js` | Alle sider og menuen med aben |
| `js/push.js` | Trofætabellen og beregningerne |
| `js/tegn.js` | Neonskilt, ikoner, tips til hver gamemode |
| `data/` | De færdige tal, som siden læser |
| `vaerktoej/` | Kilderne og de scripts, der laver `data/` |

## Opdatere tallene

1. Ret filerne i `vaerktoej/kilder/` eller `lav_nyt_og_klub.py`.
2. Kør `python3 vaerktoej/lav_meta.py`, `lav_nyt_og_klub.py` og `lav_evner.py`.
3. Hæv `?v=` i `index.html`, hvis CSS eller JavaScript er ændret.

Kilder og datoer står i `vaerktoej/kilder/NOTES.md`.

## Billeder og rettigheder

Billeder af brawlers, baner og evner hentes fra Brawlifys CDN og tilhører Supercell. This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy: www.supercell.com/fan-content-policy.

Skrifttyperne Tilt Neon og Rubik er under SIL Open Font License, se `fonts/`.
