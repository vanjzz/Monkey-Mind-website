// Rundvisningen: lyser én ting op ad gangen og fortæller, hvad den gør.
const $=(s,r=document)=>r.querySelector(s);
export function lavGuide({tt,roligt,gem}){
  const b=$('#guide');let L=[],i=0,foer=null;
  const m=n=>`[data-side="${n}"]`;
  const HELE=()=>[
    [null,tt('Velkommen','Welcome'),tt('Her er en kort tur rundt. Tryk Næste, eller brug piletasterne. Du kan stoppe når som helst.','Here is a short tour. Press Next, or use the arrow keys. You can stop at any time.')],
    ['#menu',tt('Menuen','The menu'),tt('Aben hænger altid over den side, du er på.','The monkey always hangs above the page you are on.')],
    [m('meta'),'Meta',tt('Se, hvem der er stærkest i hver gamemode og på hvert map.','See who is strongest in every game mode and on every map.')],
    [m('brawlers'),'Brawlers',tt('Læs om alle brawlers: tips, skade og de bedste maps til dem.','Read about every brawler: tips, damage and their best maps.')],
    [m('push'),'Push',tt('Regn ud, hvor mange kampe der er til næste Prestige.','Work out how many matches are left to the next Prestige.')],
    [m('nyt'),tt('Nyt','News'),tt('Balance changes, nyheder og kalenderen.','Balance changes, news and the calendar.')],
    [m('ugens-abe'),tt('Ugens abe','Weekly race'),tt('Hele klubben løber om kap om flest trofæer hver uge.','The whole club races for the most trophies every week.')],
    [m('klub'),tt('Klub','Club'),tt('Medlemmerne, og hvordan man kommer med.','The members, and how to join.')],
    [m('mere'),tt('Mere','More'),tt('Dagens plan, dueller, mål, gåder og tøj til aben.','Today’s plan, duels, goals, riddles and clothes for the monkey.')],
    ['#lup',tt('Søg','Search'),tt('Find en brawler, et map eller et medlem. Du kan også trykke på / på tastaturet.','Find a brawler, a map or a member. You can also press / on the keyboard.')],
    ['#mig',tt('Din profil','Your profile'),tt('Dine stats, badges og det, du bør pushe lige nu.','Your stats, badges and what you should push right now.')],
    ['#gear',tt('Indstillinger','Settings'),tt('Skift tema, lyd, sprog og neonlys.','Change theme, sound, language and neon light.')],
    ['#fxknap',tt('Temaets effekt','The theme’s effect'),tt('Prøv den. I Lava går vulkanen i udbrud.','Try it. In Lava, the volcano erupts.')],
    ['#hjaelp','Guide',tt('Tryk her, når du er i tvivl. Guiden forklarer den side, du er på.','Press here when in doubt. The guide explains the page you are on.')]];
  const SIDE={
    '':()=>[['.kontakter',tt('Vælg gamemode','Choose a game mode'),tt('Tryk på en, så skifter tallene nedenunder.','Tap one, and the numbers below change.')],['#mapnu .mapnu',tt('Lige nu','Right now'),tt('Mappet, der er åbent, de stærkeste brawlers og de bedste combos.','The open map, the strongest brawlers and the best combos.')],['[data-naeste]',tt('Næste map','Next map'),tt('Vælg det map, spillet viser som det næste.','Choose the map the game shows as next.')],['.tildig',tt('Det passer til dig','Right for you'),tt('Valgt ud fra dine egne brawlers og trofæer.','Chosen from your own brawlers and trophies.')],['.nubaner a',tt('Alle maps','All maps'),tt('Tryk på et map for at se hele listen.','Tap a map to see the full list.')]],
    meta:()=>[['.kontakter',tt('Gamemodes','Game modes'),tt('Skift mellem de syv gamemodes her.','Switch between the seven game modes here.')],['.faner',tt('Faner','Tabs'),tt('Tier list, combos, maps, proernes valg og tips.','Tier list, combos, maps, the pros’ picks and tips.')],['.hylde',tt('Tier listen','The tier list'),tt('S er bedst, og D er dårligst. Procenten er, hvor tit de vinder.','S is best and D is worst. The percentage is how often they win.')]],
    brawlers:()=>[['.soeg',tt('Søg','Search'),tt('Skriv de første bogstaver.','Type the first letters.')],['.valgpar',tt('Sortér','Sort'),tt('Vælg sjældenhed, eller se de stærkeste først.','Choose rarity, or see the strongest first.')],['#gitter .brik',tt('En brawler','A brawler'),tt('Tryk for at se evner, skade, tips og de bedste maps.','Tap to see abilities, damage, tips and the best maps.')],['.power','Power',tt('Vælg power, så skifter tallene for skade og liv.','Choose power, and the numbers for damage and health change.')]],
    push:()=>[['.skyder',tt('Dine trofæer','Your trophies'),tt('Træk den hen til dine trofæer på brawleren.','Drag it to your trophies on the brawler.')],['#facit',tt('Svaret','The answer'),tt('Så mange kampe er der til næste Prestige.','This is how many matches are left to the next Prestige.')],['.tabel',tt('Tabellen','The table'),tt('Hvad en sejr og et nederlag er værd. Din række er tændt.','What a win and a loss are worth. Your row is lit.')]],
    nyt:()=>[['.faner',tt('Faner','Tabs'),tt('Balance changes, nyheder og kalender.','Balance changes, news and calendar.')],['.chips',tt('Buffs og nerfs','Buffs and nerfs'),tt('Vis kun dem, der blev bedre, eller dem, der blev dårligere.','Show only those that got better, or those that got worse.')]],
    'ugens-abe':()=>[['.ur',tt('Uret','The clock'),tt('Så lang tid er der, til løbet slutter søndag ved midnat.','This is how long is left until the race ends on Sunday at midnight.')],['.sejr',tt('Podiet','The podium'),tt('De tre, der har hentet flest trofæer i denne uge.','The three who have gained the most trophies this week.')],['.loeb li',tt('Løbet','The race'),tt('Nummer 1 løber hurtigst. Tryk på et navn for at se spilleren.','Number 1 runs fastest. Tap a name to see the player.')]],
    klub:()=>[['#kopi',tt('Kopiér tagget','Copy the tag'),tt('Søg på det i spillet for at komme med.','Search for it in the game to join.')],['#gris','Mega Pig',tt('Se, om vi fylder den, når flere spiller med.','See if we fill it when more people play.')],['.medlemmer',tt('Medlemmerne','The members'),tt('Tryk på et navn for at se stats.','Tap a name to see stats.')]],
    profil:()=>[['#tagform',tt('Dit tag','Your tag'),tt('Skriv dit Brawl Stars-tag her.','Type your Brawl Stars tag here.')],['.hvemer',tt('Er du i klubben?','Are you in the club?'),tt('Så tryk bare på dit navn.','Then just tap your name.')],['.forslagsgitter',tt('Push nu','Push now'),tt('Dine bedste valg på de maps, der er åbne.','Your best choices on the maps that are open.')],['.badges','Badges',tt('Dem, der lyser, har du låst op.','The lit ones are unlocked.')],['.kampe',tt('Dine kampe','Your matches'),tt('Grøn er godt, og rød er skidt.','Green is good and red is bad.')]],
    mere:()=>[['[data-flise=plan]',tt('Dagens plan','Today’s plan'),tt('Start her, når du vil pushe.','Start here when you want to push.')],['[data-flise=duel]',tt('Klubduel','Club duel'),tt('Udfordr en fra klubben.','Challenge someone from the club.')],['[data-flise=gaet]',tt('Gæt en brawler','Guess the brawler'),tt('Der er en ny gåde hver dag.','There is a new riddle every day.')],['[data-flise=klaed]',tt('Klæd aben på','Dress the monkey'),tt('Brug dine Prestige til at låse tøj op.','Use your Prestige to unlock clothes.')]],
  };
  const synlig=s=>{const e=s&&$(s);if(!e)return null;const r=e.getBoundingClientRect();return r.width&&r.height?e:null};
  const stil=()=>{
    const[s,h,t]=L[i],e=synlig(s),k=$('.gkort',b),hul=$('.ghul',b);$('h2',k).textContent=h;$('.gt',k).textContent=t;$('.gn',k).textContent=`${i+1} / ${L.length}`;$('[data-g=til]',k).hidden=!i;$('[data-g=frem]',k).textContent=i===L.length-1?tt('Færdig','Done'):tt('Næste','Next');
    if(!e){hul.style.cssText='left:50%;top:50%;width:0;height:0';k.style.cssText='left:50%;top:50%;transform:translate(-50%,-50%)';return}
    const fast=e.closest('.top,.lian');if(!fast){const r=e.getBoundingClientRect(),y=scrollY+r.top-Math.max(140,(innerHeight-Math.min(r.height,innerHeight*.5))/2);scrollTo({top:Math.max(0,y),behavior:'instant'})}
    const r=e.getBoundingClientRect(),p=7,a=Math.max(4,r.left-p),o=Math.max(4,r.top-p),w=Math.min(innerWidth-a-4,r.width+2*p),hh=Math.min(innerHeight-o-(fast?4:190),r.height+2*p);hul.style.cssText=`left:${a}px;top:${o}px;width:${w}px;height:${hh}px`;
    const kw=Math.min(360,innerWidth-24),kh=k.offsetHeight||190,under=o+hh+14+kh<innerHeight;k.style.cssText=`width:${kw}px;left:${Math.max(12,Math.min(innerWidth-kw-12,a+w/2-kw/2))}px;top:${under?o+hh+14:Math.max(12,o-kh-14)}px`;
  };
  const luk=()=>{b.close();b.innerHTML='';gem('guide','1');foer?.focus?.()};
  const gaa=n=>{if(n<0)return;if(n>=L.length)return luk();i=n;stil();$('[data-g=frem]',b).focus({preventScroll:true})};
  b.addEventListener('click',e=>{const k=e.target.closest('[data-g]');if(k)k.dataset.g==='luk'?luk():gaa(i+(k.dataset.g==='frem'?1:-1))});
  b.addEventListener('cancel',e=>{e.preventDefault();luk()});b.addEventListener('keydown',e=>{if(e.key==='ArrowRight')gaa(i+1);if(e.key==='ArrowLeft')gaa(i-1)});addEventListener('resize',()=>b.open&&stil());
  // hele: den store tur. Ellers forklarer den siden, man står på.
  return(side,hele=false)=>{
    L=(hele?[...HELE(),...SIDE['']()]:[...(SIDE[side]?.()||[]),...(SIDE[side]?[]:HELE().slice(1))]).filter(([s])=>!s||synlig(s));if(!L.length)L=HELE().filter(([s])=>!s||synlig(s));i=0;foer=document.activeElement;
    b.innerHTML=`<div class="ghul"></div><div class="gkort" role="document"><p class="gn"></p><h2></h2><p class="gt" aria-live="polite"></p><div class="gknap"><button type="button" class="link" data-g="luk">${tt('Stop guiden','Stop the guide')}</button><button type="button" class="knap" data-g="til">${tt('Tilbage','Back')}</button><button type="button" class="knap fuld" data-g="frem"></button></div></div>`;
    b.setAttribute('aria-label',tt('Rundvisning','Tour'));if(!hele)scrollTo(0,0);b.showModal();gaa(0);
  };
}
