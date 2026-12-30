// Siderne under "Mere": hjælp til at pushe, klubbens konkurrencer og det sjove.
import {kampe,gevinst,trin} from './push.js?v=16';
import {forslag} from './profil.js?v=16';

export const FARVER_=['brun','sort','guld','graa','roed'];
const tone=a=>{let h=2166136261;for(const c of String(a)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const terning=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const bland=(L,r)=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=r()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L};
const dagen=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Copenhagen',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);

// ---------- abens tøj ----------
export const PELS=[['brun',0],['sort',0],['guld',0],['graa',0],['roed',0],['kanin',5],['sand',12],['hav',20],['zombie',30],['yeti',42],['raev',54],['storm',66],['nat',78],['cyber',90],['rum',100],['krystal',110],['ild',120],['statue',140],['banan','bananer']];
export const HATTE=[['',0],['krone',0],['straa',0],['nisse',3],['baand',10],['pirat',20],['snorkel',35],['oerer',50],['turban',70],['heks',90],['hjelm',110]];
export const TEMAABE={jungle:['brun','krone'],lava:['ild','krone'],sne:['yeti','krone'],jul:['brun','nisse'],halloween:['zombie','heks'],paaske:['kanin','oerer'],oerken:['sand','turban'],rummet:['rum','hjelm'],neonby:['cyber','krone'],dybhav:['hav','snorkel'],dag:['guld','straa'],sort:['nat','krone'],guld:['statue','krone'],rubin:['ild','krone'],safir:['storm','krone'],is_:['krystal','krone'],tokyo:['raev','baand'],tempel:['sort','turban'],storm:['storm','krone'],banan:['banan','krone']};
export const BANANER=[['','forside'],['meta','meta'],['brawlers','brawlers'],['push','push'],['nyt','nyt'],['ugens-abe','loeb'],['klub','klub'],['profil','profil'],['mere','mere'],['klaed','klaed']];

export default function lav(H){
  const{tt,EN,$,$$,esc,tal,pct,dato,foto,til,link,brik,medlem,modeAf,lukker,ikonbillede,felterne,soejler,plus,gem,hent,live,fejl,MODES,CDN,indhold,kurve,siden,DAG}=H;
  const json=(k,d)=>{try{return JSON.parse(hent(k))??d}catch{return d}},gemJson=(k,v)=>gem(k,JSON.stringify(v));
  const L_={};const hentL=n=>L_[n]??=live(n);
  const side=(titel,html,efter,lys='#ffc93c')=>({titel,lys,side:'mere',html,efter});
  const top=(h,p)=>`<a class="tilbage" href="#/mere"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5L8 12L15 19"/></svg>${tt('Mere','More')}</a><h1>${h}</h1><p class="under">${p}</p>`;
  const vaelger=(id,nu,navn,tom)=>`<label class="valg vf"><span>${navn}</span><select id="${id}">${tom?`<option value="">${tom}</option>`:''}${H.D.klub.medlemmer.map(m=>`<option value="${m.g}"${m.g===nu?' selected':''}>${esc(m.n)}</option>`).join('')}</select></label>`;
  const mig=()=>H.MIG&&medlem(H.MIG.g)?H.MIG.g:'';
  const prestige=()=>H.MIG?H.MIG.b.reduce((a,x)=>a+Math.floor(x.t/1000),0):0;
  const skalProfil=t=>`<div class="tomkort"><p>${t}</p><a class="knap fuld" href="#/profil">${tt('Lav din profil','Make your profile')}</a></div>`;
  const abe=(art,k)=>`<i class="rad ${k}" aria-hidden="true"></i>`;

  /* ---------- oversigten ---------- */
  const ik=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const FLISER=[
   [tt('Push bedre','Push better'),[
    ['plan',tt('Dagens plan','Today’s plan'),tt('Hvor lang tid har du? Så får du en rækkefølge.','How much time do you have? Get an order to play in.'),'M8 3V6M16 3V6M4 9H20M5 5H19V20H5ZM8 13H12M8 16.500H15'],
    ['ranked',tt('Ranked-hjælper','Ranked helper'),tt('Tryk på dem, der er bannet, og se de bedste, der er tilbage.','Tap the banned ones and see the best that are left.'),'M12 3L20 6V12C20 17 16 20 12 21C8 20 4 17 4 12V6ZM9 12L11 14L15 9.500'],
    ['maal',tt('Mål','Goals'),tt('Sæt et mål, og følg en bjælke, der fylder sig op.','Set a goal and watch a bar fill up.'),'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18ZM12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8ZM12 11.900V12.100'],
    ['mapkalender',tt('Map-kalender','Map calendar'),tt('Hvornår er din brawlers bedste maps åbne?','When are your brawler’s best maps open?'),'M3 6L9 3.500L15 6L21 3.500V18L15 20.500L9 18L3 20.500ZM9 3.500V18M15 6V20.500'],
    ['tilt',tt('Tilt-tjek','Tilt check'),tt('Se, hvornår på dagen du spiller bedst.','See what time of day you play best.'),'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18ZM12 7V12L15.500 14'],
    ['holdfinder',tt('Hold-finder','Team finder'),tt('Vælg tre medlemmer og et map, og få et hold.','Choose three members and a map, and get a team.'),'M8 5a3 3 0 1 0 0 6a3 3 0 1 0 0-6ZM16 5a3 3 0 1 0 0 6a3 3 0 1 0 0-6ZM2.500 19C3 15.500 5 14 8 14S13 15.500 13.500 19M14 14.200C18 13.500 21 15 21.500 19']]],
   [tt('Klubben','The club'),[
    ['nyt',tt('Nyt','News'),tt('Balance changes, nyheder og kalender.','Balance changes, news and calendar.'),'M13.500 3L5 13.500H11L10 21L19 10H12.500Z'],
    ['duel',tt('Klubduel','Club duel'),tt('To medlemmer dyster om flest trofæer.','Two members compete for the most trophies.'),'M5 4L14 13M19 4L10 13M4 20L9 15M20 20L15 15M12.500 16.500L16.500 12.500M11.500 16.500L7.500 12.500'],
    ['hold',tt('Hold mod hold','Team against team'),tt('Klubben er delt i to hver uge.','The club is split in two every week.'),'M12 3V21M4 7H9V12H4ZM15 12H20V17H15Z'],
    ['hal','Hall of Fame',tt('Alle tidligere vindere og Månedens abe.','All former winners and Monkey of the Month.'),'M7 4H17V9A5 5 0 0 1 7 9ZM7 5.500H3.500C3.500 9 5 10.500 7.300 10.500M17 5.500H20.500C20.500 9 19 10.500 16.700 10.500M12 14V17M8 20H16'],
    ['klubtal',tt('Kurver og rekorder','Curves and records'),tt('Klubbens trofæer over tid, rekorder og aktivitet.','The club’s trophies over time, records and activity.'),'M4 4V20H20M7 15L11 10L14 13L19 6'],
    ['sammenlign',tt('Sammenlign','Compare'),tt('To spillere side om side.','Two players side by side.'),'M8 4V20M16 4V20M4 8H8M4 13H8M16 10H20M16 15H20']]],
   [tt('For sjov','For fun'),[
    ['gaet',tt('Gæt en brawler','Guess the brawler'),tt('En ny gåde hver dag.','A new riddle every day.'),'M9 9A3 3 0 1 1 12.500 12C12 12.200 12 13 12 14M12 17.400V17.600M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18Z'],
    ['hjul',tt('Lykkehjul','Lucky wheel'),tt('Lad hjulet vælge, hvem du skal spille.','Let the wheel choose who you play.'),'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18ZM12 3V21M3 12H21M5.600 5.600L18.400 18.400M18.400 5.600L5.600 18.400'],
    ['klaed',tt('Klæd aben på','Dress the monkey'),tt('Lås hatte og pels op med Prestige.','Unlock hats and fur with Prestige.'),'M9 4L4 7L6 11L8 10V20H16V10L18 11L20 7L15 4C14.500 6 9.500 6 9 4Z'],
    ['bananer',tt('Skjulte bananer','Hidden bananas'),tt('Find alle ti, og få et hemmeligt tema.','Find all ten and get a secret theme.'),'M5 5C6 14 12 19 20 18C19 20 16 21 13 21C7 21 3 14 4 6Z'],
    ['aar',tt('Tilbageblik','Look back'),tt('Dine tal som en lille film.','Your numbers as a little film.'),'M4 5H20V19H4ZM10 9L15 12L10 15Z'],
    ['kort',tt('Kort til Discord','Card for Discord'),tt('Din profil som et billede, du kan dele.','Your profile as a picture you can share.'),'M4 5H20V19H4ZM4 15L9 11L13 15L16 12.500L20 16M15.500 8.900V9.100'],
    ['eget',tt('Dit eget tema','Your own theme'),tt('Vælg farve, snor og baggrund.','Choose colour, rope and background.'),'M12 3a9 9 0 1 0 0 18C14 21 13 18 14.500 16.500S21 16 21 12A9 9 0 0 0 12 3ZM7.500 12.100V11.900M10 7.600V7.400M15 7.600V7.400']]]];
  function mere(){
    return side(tt('Mere','More'),`<h1>${tt('Mere på siden','More on the site')}</h1><p class="under">${tt('Hjælp til at pushe, dyster i klubben og ting for sjov.','Help with pushing, contests in the club and things for fun.')}</p>
    ${FLISER.map(([o,L])=>`<section class="blok"><header><h2>${o}</h2></header><div class="fliser">${L.map(([h,n,t,d])=>`<a href="#/${h}" data-flise="${h}"${h==='nyt'?' class="kunmobil"':''}>${ik(d)}<span><b>${n}</b><small>${t}</small></span></a>`).join('')}</div></section>`).join('')}`);
  }

  /* ---------- dagens plan ---------- */
  const stopadvarsel=()=>{
    const K=(H.MIG?.k||[]).filter(k=>k.d!=null);if(!K.length||Date.now()-Date.parse(K[0].tid)>12*36e5)return '';
    let n=0;while(K[n]&&K[n].b===K[0].b&&K[n].r<0)n++;
    return n>=2?`<div class="advarsel" role="note">${foto(K[0].b)}<p><b>${tt(`Tag en pause fra ${esc(K[0].b.name)}`,`Take a break from ${esc(K[0].b.name)}`)}</b>${tt(`Du har tabt ${n} i træk. Skift brawler, eller vent til et map, der passer bedre.`,`You have lost ${n} in a row. Switch brawler, or wait for a map that suits you better.`)}</p></div>`:'';
  };
  function plan(){
    if(!H.MIG?.b.length)return side(tt('Dagens plan','Today’s plan'),top(tt('Dagens plan','Today’s plan'),tt('Siden skal kende dine brawlers for at lave en plan.','The site needs to know your brawlers to make a plan.'))+skalProfil(tt('Lav en profil først. Det tager et øjeblik.','Make a profile first. It takes a moment.')));
    const min=+(hent('min')||60);
    return side(tt('Dagens plan','Today’s plan'),`${top(tt('Dagens plan','Today’s plan'),tt('Træk i skyderen, og spil fra toppen. Maps, der lukker først, kommer først.','Drag the slider and play from the top. Maps that close first come first.'))}
    ${stopadvarsel()}<form id="pl" class="smal"><label class="skyder"><span>${tt('Så lang tid har du','You have this much time')} <output id="plo"></output></span><input id="plm" type="range" min="20" max="180" step="20" value="${min}"></label></form><div id="plu" aria-live="polite"></div>`,()=>{
      const r=$('#plm'),vis=()=>{
        const m=+r.value,n=Math.max(1,Math.round(m/20));gem('min',m);r.style.setProperty('--f',(m-20)/160*100+'%');$('#plo').textContent=m<60?`${m} min.`:tt(`${tal(m/60,m%60?1:0)} ${m===60?'time':'timer'}`,`${tal(m/60,m%60?1:0)} ${m===60?'hour':'hours'}`);
        const F=forslag(H.MIG,H.aabneMaps(),n).sort((a,b)=>a.slut.localeCompare(b.slut));let sum=0;
        $('#plu').innerHTML=F.length?`<ol class="planliste">${F.map((f,i)=>{const p=Math.max(.4,Math.min(.7,f.sd?.55:f.w/100)),g=f.sd?(f.x.t<2000?4.5:2):gevinst(f.x.t,p,true),d=Math.round(g*7);sum+=d;return `<li style="--m:${f.m.farve}"><span class="nr">${i+1}</span>${foto(f.x.b)}<div><b>${esc(f.x.b.name)}</b><span class="numode">${f.m.ikon}${esc(f.k.n)}</span><small>${tt('7 kampe, 20 minutter','7 matches, 20 minutes')}. ${lukker(f.slut)}</small></div><strong>${plus(d)}</strong></li>`}).join('')}</ol><p class="facitlinje">${tt(`I alt cirka <b>${plus(sum)} trofæer</b>, hvis det går, som det plejer på de maps.`,`About <b>${plus(sum)} trophies</b> in total, if it goes the way it usually does on those maps.`)}</p><p class="kilde">${tt('Taber du to i træk, så gå videre til den næste på listen.','If you lose two in a row, move on to the next on the list.')}</p>`:`<p class="tom">${tt('Ingen åbne maps passer til dine brawlers lige nu.','No open maps suit your brawlers right now.')}</p>`;
      };r.addEventListener('input',vis);$('#pl').addEventListener('submit',e=>e.preventDefault());vis();
    });
  }

  /* ---------- Ranked-hjælper ---------- */
  const RK={kort:0,hvad:'ban',ban:new Set,hold:new Set};
  function ranked(){
    const K=Object.values(H.D.kort).filter(k=>MODES.some(m=>m.id===k.m&&m.id!=='showdown')&&k.l.length>=20).sort((a,b)=>a.m.localeCompare(b.m)||a.n.localeCompare(b.n));
    if(!K.length)return side('Ranked',top(tt('Ranked-hjælper','Ranked helper'),tt('Vi mangler stadig kampe til at kunne hjælpe her.','We still need more matches to help here.')));
    RK.kort=K.some(k=>k.id===RK.kort)?RK.kort:K[0].id;
    const alle=[...H.D.brawlers].sort((a,b)=>a.name.localeCompare(b.name,'da'));
    return side(tt('Ranked-hjælper','Ranked helper'),`${top(tt('Ranked-hjælper','Ranked helper'),tt('Vælg map. Tryk på dem, der er bannet eller valgt, og se, hvem du bør tage.','Choose a map. Tap the ones that are banned or picked, and see who you should take.'))}
    <div class="rkvalg"><label class="valg vf"><span>Map</span><select id="rkk">${MODES.filter(m=>K.some(k=>k.m===m.id)).map(m=>`<optgroup label="${m.navn}">${K.filter(k=>k.m===m.id).map(k=>`<option value="${k.id}"${k.id===RK.kort?' selected':''}>${esc(k.n)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <div class="valgrk" role="radiogroup" aria-label="${tt('Hvad markerer du?','What are you marking?')}">${[['ban',tt('Bannet eller taget','Banned or taken')],['hold',tt('Mit hold','My team')]].map(([v,t])=>`<label><input type="radio" name="rkh" value="${v}"${RK.hvad===v?' checked':''}><span>${t}</span></label>`).join('')}</div><button type="button" class="knap" id="rkr">${tt('Start forfra','Start over')}</button></div>
    <section class="rkbedst"><h2>${tt('Tag en af dem','Take one of these')}</h2><div id="rkb" class="rk fri" aria-live="polite"></div></section>
    <label class="soeg rks"><span class="usynlig">${tt('Søg','Search')}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13ZM15.5 15.500L20.5 20.500"/></svg><input type="search" id="rkq" placeholder="${tt('Find en brawler','Find a brawler')}" autocomplete="off"></label>
    <div class="rkgitter">${alle.map(b=>`<button type="button" data-b="${esc(b.name)}">${foto(b)}<span>${esc(b.name)}</span></button>`).join('')}</div>`,()=>{
      const vis=()=>{
        const k=H.D.kort[RK.kort],nr=new Set([...RK.ban,...RK.hold]);
        const L=k.l.filter(y=>!nr.has(y.n)&&y.g>=15).map(y=>{let s=y.w;for(const h of RK.hold){const d=k.d.find(d=>d.h.includes(h)&&d.h.includes(y.n));if(d)s+=Math.max(0,d.w-50)*.22}const x=H.MIG?.b.find(x=>x.b.name===y.n);if(H.MIG&&!H.MIG.selv)s-=x?(11-(x.pw??11))*1.5:12;return{...y,s,x}}).sort((a,b)=>b.s-a.s).slice(0,8);
        $('#rkb').innerHTML=L.map(y=>brik(H.navn[y.n],pct(y.w),false)).join('')||`<p class="tom">${tt('Alle er taget.','Everyone is taken.')}</p>`;
        $$('.rkgitter button').forEach(b=>{b.classList.toggle('ban',RK.ban.has(b.dataset.b));b.classList.toggle('hold',RK.hold.has(b.dataset.b));b.setAttribute('aria-pressed',nr.has(b.dataset.b))});
      };
      $('#rkk').addEventListener('change',e=>{RK.kort=+e.target.value;vis()});$$('[name=rkh]').forEach(x=>x.addEventListener('change',()=>RK.hvad=x.value));
      $('#rkr').addEventListener('click',()=>{RK.ban.clear();RK.hold.clear();vis()});
      $('#rkq').addEventListener('input',e=>{const q=H.soegbar(e.target.value);$$('.rkgitter button').forEach(b=>b.hidden=!!q&&!H.soegbar(b.dataset.b).includes(q))});
      $('.rkgitter').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;const n=b.dataset.b;if(RK.ban.delete(n)||RK.hold.delete(n));else if(RK.hvad==='hold'){if(RK.hold.size<2)RK.hold.add(n)}else RK.ban.add(n);vis()});vis();
    });
  }

  /* ---------- mål ---------- */
  function maal(){
    if(!H.MIG)return side(tt('Mål','Goals'),top(tt('Mål','Goals'),tt('Sæt et mål for en brawler eller for alle dine trofæer.','Set a goal for a brawler or for all your trophies.'))+skalProfil(tt('Lav en profil først, så siden kan følge med i dine trofæer.','Make a profile first, so the site can follow your trophies.')));
    const G=json('maal',[]).filter(x=>x.g===H.MIG.g),nu=x=>x.b?H.MIG.b.find(y=>y.b.id===+x.b)?.t??0:H.MIG.t??H.MIG.b.reduce((a,y)=>a+y.t,0);
    return side(tt('Mål','Goals'),`${top(tt('Mål','Goals'),tt('Bjælken følger dine rigtige trofæer.','The bar follows your real trophies.'))}
    <form id="mf" class="malform"><label class="valg vf"><span>${tt('Hvad?','What?')}</span><select id="mb"><option value="">${tt('Alle mine trofæer','All my trophies')}</option>${[...H.MIG.b].map(x=>`<option value="${x.b.id}">${esc(x.b.name)} (${tal(x.t)})</option>`).join('')}</select></label><label class="antalfelt vf"><span>${tt('Mål','Goal')}</span><input id="mt" type="number" inputmode="numeric" min="1" max="999999" required></label><button class="knap fuld">${tt('Sæt mål','Set goal')}</button></form><p id="ms" role="alert"></p>
    ${G.length?`<ul class="maalliste">${G.map(x=>{const n=nu(x),f=Math.max(0,Math.min(100,(n-x.fra)/Math.max(1,x.til-x.fra)*100)),b=x.b&&H.D.brawlers.find(b=>b.id===+x.b),dg=(Date.now()-x.tid)/DAG,fart=(n-x.fra)/Math.max(.5,dg);return `<li class="${n>=x.til?'naaet':''}">${b?foto(b):'<span class="sik">'+ik('M7 4H17V9A5 5 0 0 1 7 9ZM12 14V17M8 20H16')+'</span>'}<div><b>${b?esc(b.name):tt('Alle trofæer','All trophies')}: ${tal(x.til)}</b><small>${n>=x.til?tt('Du nåede det!','You made it!'):`${tt(`Mangler ${tal(x.til-n)}`,`${tal(x.til-n)} to go`)}${fart>0&&dg>.5?tt(`, cirka ${Math.ceil((x.til-n)/fart)} dage i dit tempo`,`, about ${Math.ceil((x.til-n)/fart)} days at your pace`):''}`}</small><i class="bjaelke" style="--f:${f.toFixed(1)}%"></i></div><button type="button" class="slet" data-id="${x.tid}" aria-label="${tt('Slet målet','Delete the goal')}">${ik('M6 6L18 18M18 6L6 18')}</button></li>`}).join('')}</ul>`:`<p class="tom">${tt('Du har ingen mål endnu.','You have no goals yet.')}</p>`}`,()=>{
      const fo=()=>{const v=nu({b:$('#mb').value});$('#mt').value=$('#mb').value?(Math.floor(v/1000)+1)*1000:Math.ceil((v+1000)/5000)*5000};fo();$('#mb').addEventListener('change',fo);
      $('#mf').addEventListener('submit',e=>{e.preventDefault();const b=$('#mb').value,t=+$('#mt').value,n=nu({b});if(!(t>n)){$('#ms').textContent=tt(`Målet skal være højere end ${tal(n)}.`,`The goal must be higher than ${tal(n)}.`);return}gemJson('maal',[{g:H.MIG.g,b,fra:n,til:t,tid:Date.now()},...json('maal',[])]);H.rute(true)});
      $('.maalliste')?.addEventListener('click',e=>{const k=e.target.closest('.slet');if(k){gemJson('maal',json('maal',[]).filter(x=>x.tid!==+k.dataset.id));H.rute(true)}});
    });
  }

  /* ---------- map-kalender ---------- */
  function mapkalender(){
    const start=H.MIG?.b[0]?.b||H.D.brawlers[0];
    return side(tt('Map-kalender','Map calendar'),`${top(tt('Map-kalender','Map calendar'),tt('Vælg en brawler, og se, hvor den er stærkest, og hvornår mappet plejer at være åbent.','Choose a brawler and see where it is strongest and when the map is usually open.'))}
    <label class="valg vf smal"><span>Brawler</span><select id="mkb">${[...H.D.brawlers].sort((a,b)=>a.name.localeCompare(b.name,'da')).map(b=>`<option${b===start?' selected':''}>${esc(b.name)}</option>`).join('')}</select></label><div id="mku" aria-live="polite"><p class="tom">${tt('Henter …','Loading …')}</p></div>`,async()=>{
      const M=await hentL('maphist');if(!$('#mkb'))return;
      const vis=()=>{
        const n=$('#mkb').value,L=Object.values(H.D.kort).map(k=>({k,y:k.l.length>=5&&k.l.find(y=>y.n===n&&y.g>=20)})).filter(x=>x.y).map(x=>({...x,d:x.y.w-(x.k.sd&&!x.k.a?x.k.s:50)})).filter(x=>x.d>0).sort((a,b)=>b.d-a.d).slice(0,12);
        $('#mku').innerHTML=L.length?`<ul class="kalliste">${L.map(({k,y})=>{const h=M?.maps?.[k.id]?.s||[],nu=H.aaben(k.id),snart=H.D.rot.find(x=>x.id===k.id&&Date.parse(x.start)>Date.now()),sidst=h.at(-1),kl=[...new Set(h.map(x=>new Date(x[0]).getHours()))],m=modeAf(k.m);return `<li style="--m:${m.farve}"><a href="#/map/${k.id}"><b>${esc(k.n)}</b><span class="numode">${m.ikon}${m.navn}</span></a><strong>${pct(y.w)}</strong><span>${nu?`<em>${tt('Åbent nu','Open now')}.</em> ${lukker(nu.slut)}`:snart?`<em>${tt('Åbner','Opens')} ${new Date(snart.start).toLocaleString(EN?'en-GB':'da-DK',{weekday:'long',hour:'2-digit',minute:'2-digit'})}</em>`:sidst?`${tt('Sidst åbent','Last open')} ${dato(sidst[0],false)}`:tt('Ikke set endnu','Not seen yet')}${h.length>1?`. ${tt(`Set ${h.length} gange, og det starter oftest kl. ${kl.slice(0,3).join(', ')}`,`Seen ${h.length} times, usually starting at ${kl.slice(0,3).join(', ')}`)}`:''}</span></li>`}).join('')}</ul><p class="kilde">${tt(`Siden husker maps siden ${dato(M?.fra||new Date().toISOString())}. Jo længere tid der går, jo bedre bliver kalenderen.`,`The site remembers maps since ${dato(M?.fra||new Date().toISOString())}. The calendar gets better over time.`)}</p>`:`<p class="tom">${tt('Vi har ikke kampe nok med den brawler endnu.','We don’t have enough matches with that brawler yet.')}</p>`;
      };$('#mkb').addEventListener('change',vis);vis();
    });
  }

  /* ---------- tilt-tjek ---------- */
  function tilt(){
    const T=H.MIG?.s?.t||{},B=[[tt('Nat, 0-6','Night, 0-6'),0,6],[tt('Formiddag, 6-12','Morning, 6-12'),6,12],[tt('Eftermiddag, 12-18','Afternoon, 12-18'),12,18],[tt('Aften, 18-24','Evening, 18-24'),18,24]].map(([n,a,b])=>{const r=Object.entries(T).filter(([h])=>+h>=a&&+h<b).reduce((s,[,x])=>[s[0]+x[0],s[1]+x[1]],[0,0]);return{n,r}}),sum=B.reduce((a,x)=>a+x.r[0],0),klar=B.filter(x=>x.r[0]>=15).map(x=>({...x,p:x.r[1]/x.r[0]*100})).sort((a,b)=>b.p-a.p);
    const intro=top(tt('Tilt-tjek','Tilt check'),tt('Vinder du mindre på bestemte tider af dagen?','Do you win less at certain times of the day?'));
    if(!mig())return side(tt('Tilt-tjek','Tilt check'),intro+skalProfil(tt('Det her virker for klubbens medlemmer, fordi siden tæller deres kampe.','This works for club members, because the site counts their matches.')));
    return side(tt('Tilt-tjek','Tilt check'),`${intro}<div class="tomkort"><p class="stortekst">${klar.length>1&&klar[0].p-klar.at(-1).p>=5?tt(`Du spiller bedst <b>${klar[0].n.toLowerCase()}</b> (${pct(klar[0].p)}) og dårligst <b>${klar.at(-1).n.toLowerCase()}</b> (${pct(klar.at(-1).p)}).`,`You play best in the <b>${klar[0].n.toLowerCase()}</b> (${pct(klar[0].p)}) and worst in the <b>${klar.at(-1).n.toLowerCase()}</b> (${pct(klar.at(-1).p)}).`):klar.length>1?tt('Du spiller lige godt hele dagen. Ingen tegn på tilt.','You play equally well all day. No sign of tilt.'):tt(`Siden har set ${sum} af dine kampe. Der skal mindst 15 til i to forskellige tidsrum, før den tør sige noget.`,`The site has seen ${sum} of your matches. It needs at least 15 in two different time slots before it dares to say anything.`)}</p></div>${sum?`<div class="statgitter en"><div><h3>${tt('Gode kampe','Good matches')}</h3>${soejler(B.map(x=>[x.n,x.r[0]?x.r[1]/x.r[0]*100:0,x.r[0]?tt(`${x.r[1]} af ${x.r[0]}`,`${x.r[1]} of ${x.r[0]}`):'0']),tt('Gode kampe efter tid','Good matches by time'))}</div></div>`:''}`);
  }

  /* ---------- hold-finder ---------- */
  function holdfinder(){
    const M=H.D.klub.medlemmer,g=mig()||M[0].g,A=M.filter(m=>m.g!==g),K=Object.values(H.D.kort).filter(k=>k.l.length>=20&&!k.sd).sort((a,b)=>!!H.aaben(b.id)-!!H.aaben(a.id)||a.n.localeCompare(b.n));
    return side(tt('Hold-finder','Team finder'),`${top(tt('Hold-finder','Team finder'),tt('Vælg tre medlemmer og et map. Siden finder tre brawlers, som I ejer, og som passer sammen.','Choose three members and a map. The site finds three brawlers that you own and that work together.'))}
    <form id="hf" class="trevalg">${vaelger('h0',g,tt('Spiller 1','Player 1'))}${vaelger('h1',A[0].g,tt('Spiller 2','Player 2'))}${vaelger('h2',A[1].g,tt('Spiller 3','Player 3'))}<label class="valg vf"><span>Map</span><select id="hk">${K.map(k=>`<option value="${k.id}">${esc(k.n)}, ${modeAf(k.m).navn}${H.aaben(k.id)?tt(' (åbent nu)',' (open now)'):''}</option>`).join('')}</select></label></form><div id="hu" aria-live="polite"></div>`,()=>{
      let nr=0;const vis=async()=>{
        const n=++nr,G=[0,1,2].map(i=>$('#h'+i).value),k=H.D.kort[$('#hk').value],u=$('#hu');if(new Set(G).size<3){u.innerHTML=`<p class="tom">${tt('Vælg tre forskellige spillere.','Choose three different players.')}</p>`;return}
        const P=await Promise.all(G.map(H.hentSpiller));if(n!==nr||!u.isConnected)return;if(P.some(p=>!p)){u.innerHTML=`<p class="tom">${tt('En af spillernes tal er ikke hentet endnu.','One of the players’ numbers haven’t been fetched yet.')}</p>`;return}
        const C=P.map(p=>k.l.filter(y=>y.g>=15).map(y=>{const x=p.b.find(x=>x.b.name===y.n);return x&&{y,x,s:y.w-(11-x.pw)*1.5+Math.min(2,x.t/1000)}}).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,12)),duo=(a,b)=>{const d=k.d.find(d=>d.h.includes(a)&&d.h.includes(b));return d?Math.max(0,d.w-52)*.35:0};let B=[-1];
        for(const a of C[0])for(const b of C[1])if(b.y.n!==a.y.n)for(const c of C[2])if(c.y.n!==a.y.n&&c.y.n!==b.y.n){const cls=new Set([a,b,c].map(q=>q.x.b.cls)).size,s=a.s+b.s+c.s+duo(a.y.n,b.y.n)+duo(a.y.n,c.y.n)+duo(b.y.n,c.y.n)+cls*.8;if(s>B[0])B=[s,a,b,c]}
        u.innerHTML=B.length>1?`<div class="holdresultat">${B.slice(1).map((q,i)=>`<a href="${til(q.x.b)}" class="r${q.x.b.rar}">${foto(q.x.b)}<b>${esc(q.x.b.name)}</b><small>${esc(P[i].n)}</small><small>${tt('Vinder','Wins')} ${pct(q.y.w)}, Power ${q.x.pw}</small></a>`).join('')}</div><p class="kilde">${tt(`Valgt ud fra, hvor tit de vinder på ${esc(k.n)}, jeres power, jeres trofæer og hvor godt de passer sammen.`,`Chosen from how often they win on ${esc(k.n)}, your power, your trophies and how well they work together.`)}</p>`:`<p class="tom">${tt('Vi fandt ikke et hold til det map.','We didn’t find a team for that map.')}</p>`;
      };$('#hf').addEventListener('change',vis);$('#hf').addEventListener('submit',e=>e.preventDefault());vis();
    });
  }

  /* ---------- klubduel ---------- */
  const tidkode=s=>Math.round(Date.parse(s)/6e4).toString(36),kodetid=k=>parseInt(k,36)*6e4;
  function duel(a,b,k,t){
    if(a&&b&&k){
      const A=medlem(a),B=medlem(b),timer=Math.min(168,Math.max(1,+t||24)),start=kodetid(k),slut=start+timer*36e5;
      if(!A||!B||!(start>0))return fejl(tt('Den duel findes ikke','That duel doesn’t exist'),tt('En af spillerne er måske ikke i klubben længere.','One of the players may not be in the club any more.'),'#/duel',tt('Lav en ny duel','Make a new duel'));
      return side(`${A.n} ${tt('mod','against')} ${B.n}`,`<a class="tilbage" href="#/duel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5L8 12L15 19"/></svg>${tt('Alle dueller','All duels')}</a><div id="du" aria-live="polite"><p class="tom">${tt('Henter …','Loading …')}</p></div>`,async()=>{
        const h=await hentL('historik'),u=$('#du');if(!u)return;
        const T=h?.tim||[],ved=t=>T.reduce((r,x)=>!r||Math.abs(Date.parse(x[0])-t)<Math.abs(Date.parse(r[0])-t)?x:r,null),s=ved(start),faerdig=Date.now()>=slut,e=faerdig?ved(slut):T.at(-1);
        if(!s||Math.abs(Date.parse(s[0])-start)>5*36e5){u.innerHTML=`<p class="tom">${tt('Duellen er for gammel. Siden husker målinger i ni dage.','The duel is too old. The site remembers measurements for nine days.')}</p>`;return}
        const d=g=>(e[1][g]??0)-(s[1][g]??e[1][g]??0),da=d(a),db=d(b),mx=Math.max(1,da,db),foer=da===db?null:da>db?A:B,rk=(M,v,o)=>`<li class="${v>=o?'p1 fart1':'p2 fart2'}"><span class="nr">${v>=o?1:2}</span><span class="lob"><span class="abe-l${M.i?' pic':''}" style="--x:${(Math.max(0,v)/mx).toFixed(4)};--n:0">${abe('',v>o?'f0':'f1')}${M.i?`<img src="${CDN}profile-icons/regular/${M.i}.png" alt="" width="40" height="40">`:''}<span class="navn${v/mx>.5?' bag':''}"><span>${esc(M.n)}</span></span></span></span><span class="tal">${plus(v)}</span></li>`;
        u.innerHTML=`<h1>${esc(A.n)} ${tt('mod','against')} ${esc(B.n)}</h1><p class="under">${foer?faerdig?tt(`${esc(foer.n)} vandt med ${plus(Math.abs(da-db))} trofæer.`,`${esc(foer.n)} won by ${plus(Math.abs(da-db))} trophies.`):tt(`${esc(foer.n)} fører med ${tal(Math.abs(da-db))} trofæer.`,`${esc(foer.n)} leads by ${tal(Math.abs(da-db))} trophies.`):faerdig?tt('Det blev uafgjort.','It was a draw.'):tt('Det står lige.','It is a tie.')} ${faerdig?'':`${tt('Slutter','Ends')} ${new Date(slut).toLocaleString(EN?'en-GB':'da-DK',{weekday:'long',hour:'2-digit',minute:'2-digit'})}.`}</p><ol class="loeb duelloeb">${[[A,da,db],[B,db,da]].sort((x,y)=>y[1]-x[1]).map(x=>rk(...x)).join('')}</ol><div class="efter"><button type="button" class="knap fuld" id="dk">${tt('Kopiér link til duellen','Copy link to the duel')}</button><span id="ds" role="status"></span></div><p class="kilde">${tt(`Tallene er målt ${siden(e[0])}, og der kommer nye cirka hver tredje time.`,`The numbers were measured ${siden(e[0])}, and new ones arrive about every three hours.`)}</p>`;
        $('#dk').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);$('#ds').textContent=tt('Kopieret. Send det til din modstander.','Copied. Send it to your opponent.')}catch{$('#ds').textContent=location.href}});
      });
    }
    const D_=json('dueller',[]),g=mig();
    return side(tt('Klubduel','Club duel'),`${top(tt('Klubduel','Club duel'),tt('Vælg to medlemmer. Den, der henter flest trofæer, før tiden går, vinder.','Choose two members. Whoever gains the most trophies before time runs out wins.'))}
    <form id="df" class="trevalg">${vaelger('d0',g,tt('Den ene','One'),tt('Vælg','Choose'))}${vaelger('d1','',tt('Den anden','The other'),tt('Vælg','Choose'))}<label class="valg vf"><span>${tt('Hvor længe?','How long?')}</span><select id="dt"><option value="24">${tt('24 timer','24 hours')}</option><option value="48">${tt('2 dage','2 days')}</option><option value="168">${tt('En uge','One week')}</option></select></label><button class="knap fuld">${tt('Start duellen','Start the duel')}</button></form><p id="dm" role="alert"></p>
    ${D_.length?`<section class="blok"><header><h2>${tt('Dine dueller','Your duels')}</h2></header><ul class="enkel">${D_.map(x=>`<li><a href="#/duel/${x}">${x.split('/').slice(0,2).map(g=>esc(medlem(g)?.n||g)).join(tt(' mod ',' against '))}</a></li>`).join('')}</ul></section>`:''}`,()=>{
      $('#df').addEventListener('submit',e=>{e.preventDefault();const a=$('#d0').value,b=$('#d1').value;if(!a||!b||a===b){$('#dm').textContent=tt('Vælg to forskellige medlemmer.','Choose two different members.');return}const x=`${a}/${b}/${tidkode(H.D.klub.opdateret)}/${$('#dt').value}`;gemJson('dueller',[x,...json('dueller',[]).filter(y=>y!==x)].slice(0,8));location.hash='#/duel/'+x});
    });
  }

  /* ---------- hold mod hold ---------- */
  const HOLD=[[tt('Team Banan','Team Banana'),'#ffd23d'],[tt('Team Kokos','Team Coconut'),'#4fd8c4']];
  const delHold=(t,uge)=>{const L=Object.entries(t).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])),r=terning(tone('hold'+uge)),A=[[],[]];for(let i=0;i<L.length;i+=2){const o=r()<.5?0:1;A[o].push(L[i][0]);if(L[i+1])A[1-o].push(L[i+1][0])}return A};
  function hold(){
    const k=H.D.klub,U=k.uge;if(!U)return side(tt('Hold mod hold','Team against team'),top(tt('Hold mod hold','Team against team'),tt('Holdene bliver lavet, når den nye uge er gået i gang.','The teams are made once the new week has started.')));
    const G=delHold(U.t,U.start),R=G.map(L=>L.map(g=>medlem(g)).filter(Boolean).map(m=>({...m,d:m.t-U.t[m.g]})).sort((a,b)=>b.d-a.d)),S=R.map(L=>L.reduce((a,m)=>a+m.d,0)),sum=Math.max(1,S[0]+S[1]),f=S[0]===S[1]?-1:S[0]>S[1]?0:1;
    return side(tt('Hold mod hold','Team against team'),`${top(tt('Hold mod hold','Team against team'),tt('Hver mandag bliver klubben delt i to lige stærke hold. Alle trofæer tæller med.','Every Monday the club is split into two equally strong teams. Every trophy counts.'))}
    <div class="tovtraek" style="--f:${(S[0]/sum*100).toFixed(1)}%;--a:${HOLD[0][1]};--b:${HOLD[1][1]}" role="img" aria-label="${HOLD[0][0]} ${S[0]}, ${HOLD[1][0]} ${S[1]}"><b>${plus(S[0])}</b><i></i><b>${plus(S[1])}</b></div><p class="under midt">${f<0?tt('Det står helt lige.','It is a complete tie.'):tt(`${HOLD[f][0]} fører med ${tal(Math.abs(S[0]-S[1]))}.`,`${HOLD[f][0]} leads by ${tal(Math.abs(S[0]-S[1]))}.`)}</p>
    <div class="toside">${R.map((L,i)=>`<div class="holdliste" style="--c:${HOLD[i][1]}"><h2>${HOLD[i][0]}</h2><ol>${L.map(m=>`<li${m.g===mig()?' class="mig"':''}>${ikonbillede(m.i,m.n)}<a href="#/profil/${m.g}">${esc(m.n)}</a><strong>${plus(m.d)}</strong></li>`).join('')}</ol></div>`).join('')}</div><div id="gl"></div>`,async()=>{
      const h=await hentL('historik');if(!h||!$('#gl'))return;const D=h.dage,ud=[];
      for(let t=Date.parse(U.start)-7*DAG,n=0;n<12;n++,t-=7*DAG){const a=new Date(t).toISOString().slice(0,10),b=new Date(t+7*DAG).toISOString().slice(0,10);if(!D[a]||!D[b])continue;const X=delHold(D[a].t,a).map(L=>L.reduce((s,g)=>s+((D[b].t[g]??D[a].t[g])-D[a].t[g]),0));ud.push([a,X])}
      if(ud.length)$('#gl').innerHTML=`<section class="blok"><header><h2>${tt('Tidligere uger','Earlier weeks')}</h2></header><ul class="enkel">${ud.map(([a,X])=>`<li>${tt('Ugen fra','The week from')} ${dato(a,false)}: <b>${HOLD[X[0]>=X[1]?0:1][0]}</b> ${tt('vandt','won')} ${plus(Math.max(...X))} ${tt('mod','to')} ${plus(Math.min(...X))}</li>`).join('')}</ul></section>`;
    });
  }

  /* ---------- Hall of Fame ---------- */
  const maaned=s=>new Date(s+'-15').toLocaleDateString(EN?'en-GB':'da-DK',{month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase());
  function hal(){
    const k=H.D.klub,V=k.vindere||[],Mv=k.mvindere||[],A=k.maaned,L=A?k.medlemmer.map(m=>({...m,d:m.t-(A.t[m.g]??m.t)})).sort((a,b)=>b.d-a.d).slice(0,10):[],T={};[...V,...Mv.map(x=>({...x,stor:1}))].forEach(v=>{const x=T[v.g]??={n:v.n,g:v.g,u:0,m:0};v.stor?x.m++:x.u++});const R=Object.values(T).sort((a,b)=>b.m*3+b.u-a.m*3-a.u);
    return side('Hall of Fame',`${top('Hall of Fame',tt('Klubbens mestre gennem tiden.','The club’s champions through time.'))}
    ${R.length?`<div class="helte">${R.map(x=>`<a href="#/profil/${x.g}">${ikonbillede(medlem(x.g)?.i,x.n)}<b>${esc(x.n)}</b><span>${x.m?`${x.m} × ${tt('Månedens abe','Monkey of the Month')}<br>`:''}${x.u?`${x.u} × ${tt('Ugens abe','Monkey of the Week')}`:''}</span></a>`).join('')}</div>`:''}
    <section class="blok"><header><h2>${tt('Månedens abe','Monkey of the Month')}</h2><p>${A?tt(`${maaned(A.start)}${A.hel?'':'. I denne måned tæller vi kun fra den dag, siden begyndte, så den første krone bliver givet næste måned'}. Den store krone går til den, der henter flest trofæer på en hel måned.`,`${maaned(A.start)}${A.hel?'':'. This month we only count from the day the site started, so the first crown is given next month'}. The big crown goes to whoever gains the most trophies in a whole month.`):tt('Den store krone går til den, der henter flest trofæer på en hel måned. Den går i gang, når de næste tal er hentet.','The big crown goes to whoever gains the most trophies in a whole month. It starts when the next numbers are in.')}</p></header>${L[0]?.d>0?`<ol class="medlemmer">${L.map((m,i)=>`<li><span class="nr">${i+1}</span><span><a href="#/profil/${m.g}">${esc(m.n)}</a></span><span class="spor" aria-hidden="true"><i style="width:${Math.max(0,m.d)/Math.max(1,L[0].d)*100}%"></i></span><span class="tal">${plus(m.d)}</span></li>`).join('')}</ol>`:''}</section>
    ${V.length?`<section class="blok"><header><h2>${tt('Alle ugens aber','All monkeys of the week')}</h2></header><ul class="enkel">${V.map(v=>`<li><b><a href="#/profil/${v.g}">${esc(v.n)}</a></b>, ${tt('ugen fra','the week from')} ${dato(v.start)}${v.d?`, ${plus(v.d)}`:''}</li>`).join('')}</ul></section>`:''}`);
  }

  /* ---------- kurver, rekorder og aktivitet ---------- */
  function klubtal(){
    return side(tt('Kurver og rekorder','Curves and records'),`${top(tt('Kurver og rekorder','Curves and records'),tt('Alt, siden har målt om klubben.','Everything the site has measured about the club.'))}<div id="kt"><p class="tom">${tt('Henter …','Loading …')}</p></div>`,async()=>{
      const[h,a]=await Promise.all([hentL('historik'),hentL('aktiv')]),u=$('#kt');if(!u)return;
      const dg=Object.keys(h?.dage||{}).sort(),c=dg.map(d=>[d,h.dage[d].s]);let dag=null;for(let i=1;i<dg.length;i++)if(Date.parse(dg[i])-Date.parse(dg[i-1])<2*DAG)for(const[g,t]of Object.entries(h.dage[dg[i]].t)){const f=h.dage[dg[i-1]].t[g];if(f!=null&&(!dag||t-f>dag.d))dag={g,d:t-f,dato:dg[i]}}
      const n=g=>medlem(g)?.n||h?.n?.[g]||g,bedst=i=>Object.entries(a||{}).sort((x,y)=>y[1][i]-x[1][i])[0],uge=[...(H.D.klub.vindere||[])].filter(v=>v.d).sort((x,y)=>y.d-x.d)[0],ld=H.ugensLoeb().L[0],s=a&&bedst(2),st=a&&bedst(3),ak=a&&bedst(1);
      u.innerHTML=`<section class="blok"><header><h2>${tt('Klubbens trofæer','The club’s trophies')}</h2></header>${c.length>1?kurve(c):`<p class="under">${tt('Kurven begynder i morgen, når der er to dage at sammenligne.','The curve starts tomorrow, when there are two days to compare.')}</p>`}</section>
      <section class="blok"><header><h2>${tt('Rekorder','Records')}</h2></header>${felterne([dag&&[plus(dag.d),tt(`på én dag, ${esc(n(dag.g))} den ${dato(dag.dato,false)}`,`in one day, ${esc(n(dag.g))} on ${dato(dag.dato,false)}`)],uge&&[plus(uge.d),tt(`på én uge, ${esc(uge.n)}`,`in one week, ${esc(uge.n)}`)],ld?.d>0&&[plus(ld.d),tt(`i denne uge indtil nu, ${esc(ld.n)}`,`this week so far, ${esc(ld.n)}`)],s&&[tal(s[1][2]),tt(`gode kampe i træk, ${esc(n(s[0]))}`,`good matches in a row, ${esc(n(s[0]))}`)],st?.[1][3]>0&&[tal(st[1][3]),tt(`gange Star Player, ${esc(n(st[0]))}`,`times Star Player, ${esc(n(st[0]))}`)],ak?.[1][1]>0&&[tal(ak[1][1]),tt(`kampe på syv dage, ${esc(n(ak[0]))}`,`matches in seven days, ${esc(n(ak[0]))}`)]])}<p class="kilde">${tt('Rekorderne tæller fra den dag, siden begyndte at måle.','Records count from the day the site started measuring.')}</p></section>
      ${a?`<section class="blok"><header><h2>${tt('Hvem har spillet?','Who has played?')}</h2><p>${tt('Kampe, siden har set de sidste syv dage.','Matches the site has seen in the last seven days.')}</p></header><ol class="medlemmer aktiv">${Object.entries(a).filter(([g])=>medlem(g)).sort((x,y)=>(y[1][0]||'').localeCompare(x[1][0]||'')).map(([g,x])=>{const t=x[0]?Date.now()-Date.parse(x[0]):1e12;return `<li><span class="prik ${t<DAG?'g':t<3*DAG?'m':'r'}" aria-hidden="true"></span><span><a href="#/profil/${g}">${esc(n(g))}</a><small>${x[0]?tt(`Sidst set i en kamp ${siden(x[0])}`,`Last seen in a match ${siden(x[0])}`):tt('Ingen kampe endnu','No matches yet')}</small></span><span class="tal">${x[1]?`${x[1]} ${tt('kampe','matches')}`:''}</span></li>`}).join('')}</ol></section>`:''}`;
    });
  }

  /* ---------- sammenlign ---------- */
  function sammenlign(a,b){
    const M=H.D.klub.medlemmer;a=medlem(a)?a:mig()||M[0].g;b=medlem(b)&&b!==a?b:M.find(m=>m.g!==a).g;
    return side(tt('Sammenlign','Compare'),`${top(tt('Sammenlign to spillere','Compare two players'),tt('Den bedste i hver række lyser.','The best in each row lights up.'))}<form id="sf" class="trevalg">${vaelger('s0',a,tt('Den ene','One'))}${vaelger('s1',b,tt('Den anden','The other'))}</form><div id="su" aria-live="polite"><p class="tom">${tt('Henter …','Loading …')}</p></div>`,async()=>{
      $('#sf').addEventListener('change',()=>location.hash=`#/sammenlign/${$('#s0').value}/${$('#s1').value}`);
      const[A,B]=await Promise.all([a,b].map(H.hentSpiller)),u=$('#su');if(!u)return;if(!A||!B){u.innerHTML=`<p class="tom">${tt('Tallene er ikke hentet endnu.','The numbers haven’t been fetched yet.')}</p>`;return}
      const pr=p=>p.b.reduce((s,x)=>s+Math.floor(x.t/1000),0),p11=p=>p.b.filter(x=>x.pw===11).length,wr=p=>p.s?.a?.[0]>=10?p.s.a[1]/p.s.a[0]*100:null,R=[[tt('Trofæer','Trophies'),A.t,B.t],[tt('Rekord','Record'),A.top,B.top],['Prestige',pr(A),pr(B)],[tt('Power 11','Power 11'),p11(A),p11(B)],[tt('Brawlers','Brawlers'),A.b.length,B.b.length],[tt('Sejre i 3v3','Wins in 3v3'),A.v3,B.v3],[tt('Sejre i Showdown','Wins in Showdown'),A.vs+A.vd,B.vs+B.vd],[tt('Level','Level'),A.lv,B.lv],...(wr(A)!=null&&wr(B)!=null?[[tt('Gode kampe','Good matches'),wr(A),wr(B),1]]:[])],v=[0,0];R.forEach(r=>r[1]>r[2]?v[0]++:r[2]>r[1]&&v[1]++);
      const F=A.b.map(x=>({x,y:B.b.find(y=>y.b===x.b)})).filter(q=>q.y).map(q=>({...q,d:q.x.t-q.y.t})),f1=[...F].sort((p,q)=>q.d-p.d).slice(0,5),f2=[...F].sort((p,q)=>p.d-q.d).slice(0,5),li=(L,k)=>`<ul class="forskel">${L.filter(q=>k*q.d>0).map(q=>`<li>${foto(q.x.b)}<b>${esc(q.x.b.name)}</b><span>${tal(q.x.t)} ${tt('mod','to')} ${tal(q.y.t)}</span></li>`).join('')}</ul>`;
      u.innerHTML=`<div class="modhoved">${[A,B].map((p,i)=>`<div class="${v[i]>v[1-i]?'vinder':''}">${ikonbillede(p.i,p.n)}<b>${esc(p.n)}</b><span>${tt(`Bedst i ${v[i]}`,`Best in ${v[i]}`)}</span></div>`).join('')}</div><table class="mod"><tbody>${R.map(([n,x,y,p])=>`<tr><td class="${x>y?'b':''}">${p?pct(x):tal(x)}</td><th scope="row">${n}</th><td class="${y>x?'b':''}">${p?pct(y):tal(y)}</td></tr>`).join('')}</tbody></table><div class="toside"><div><h3>${tt(`Her er ${esc(A.n)} længst foran`,`${esc(A.n)} is furthest ahead here`)}</h3>${li(f1,1)}</div><div><h3>${tt(`Her er ${esc(B.n)} længst foran`,`${esc(B.n)} is furthest ahead here`)}</h3>${li(f2,-1)}</div></div>`;
    });
  }

  /* ---------- gæt en brawler ---------- */
  function gaet(){
    const B=H.D.brawlers,d=dagen(),nr=Math.round((Date.parse(d)-Date.parse('2026-12-01'))/DAG),r=bland(B.map(b=>b.id).sort((a,b)=>a-b),terning(tone('gaade'+Math.floor(nr/B.length)))),F=B.find(b=>b.id===r[nr%B.length]),G=json('gaet',{}),nu=G.dag===d?G:{dag:d,L:[],serie:G.serie||0,sidst:G.sidst},skjul=t=>esc(t).replace(new RegExp(F.name.split(/[ &.]+/).filter(x=>x.length>1).map(x=>x.replace(/[^\w-]/g,'.')).join('|')+(F.name.length<3?'|'+F.name:''),'gi'),'•••');
    const vundet=nu.L.includes(F.id),slut=vundet||nu.L.length>=6,ledetraade=[[tt('Klasse','Class'),F.cls],[tt('Sjældenhed','Rarity'),['','Common','Rare','Super Rare','Epic','Mythic','Legendary','Ultra Legendary'][F.rar]],['Super',skjul(F.s)],[tt('Angreb','Attack'),skjul(F.a)],[tt('Første bogstav','First letter'),F.name[0]]];
    const raek=id=>{const b=B.find(b=>b.id===id);return `<li class="${id===F.id?'ja':''}">${foto(b)}<b>${esc(b.name)}</b><span class="${b.cls===F.cls?'ja':'nej'}">${esc(b.cls)}</span><span class="${b.rar===F.rar?'ja':'nej'}">${['','Common','Rare','Super Rare','Epic','Mythic','Legendary','Ultra Legendary'][b.rar]}</span><span class="${id===F.id?'ja':'nej'}">${id===F.id?tt('Rigtig','Correct'):b.id<F.id?tt('Den er nyere','It is newer'):tt('Den er ældre','It is older')}</span></li>`};
    return side(tt('Gæt en brawler','Guess the brawler'),`${top(tt('Gæt dagens brawler','Guess today’s brawler'),tt('Du har seks forsøg. For hvert forkert gæt får du en ny ledetråd.','You have six tries. Every wrong guess gives you a new clue.'))}
    <div class="gaade"><dl>${ledetraade.slice(0,slut?5:1+nu.L.length).map(([n,t])=>`<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl>${slut?`<div class="svar r${F.rar}">${foto(F)}<div><h2>${vundet?tt('Rigtigt!','Correct!'):tt('Øv, ikke i dag','Too bad, not today')}</h2><p>${tt('Det var','It was')} <a class="link" href="${til(F)}">${esc(F.name)}</a>. ${vundet?tt(`Du brugte ${nu.L.length} ${nu.L.length===1?'forsøg':'forsøg'}, og du har løst ${nu.serie} i træk.`,`You used ${nu.L.length} ${nu.L.length===1?'try':'tries'}, and you have solved ${nu.serie} in a row.`):''} ${tt('Kom igen i morgen.','Come back tomorrow.')}</p></div></div>`:`<form id="gf" class="gaetform"><input id="gi" list="gl_" autocomplete="off" placeholder="${tt('Skriv en brawler','Type a brawler')}" aria-label="Brawler"><datalist id="gl_">${B.filter(b=>!nu.L.includes(b.id)).map(b=>`<option value="${esc(b.name)}">`).join('')}</datalist><button class="knap fuld">${tt(`Gæt ${nu.L.length+1} af 6`,`Guess ${nu.L.length+1} of 6`)}</button></form><p id="gm" role="alert"></p>`}</div>${nu.L.length?`<ul class="gaetliste">${[...nu.L].reverse().map(raek).join('')}</ul>`:''}`,()=>{
      $('#gf')?.addEventListener('submit',e=>{e.preventDefault();const q=H.soegbar($('#gi').value),b=B.find(b=>H.soegbar(b.name)===q)||(q.length>2&&B.filter(b=>H.soegbar(b.name).startsWith(q)).length===1&&B.find(b=>H.soegbar(b.name).startsWith(q)));if(!b||nu.L.includes(b.id)){$('#gm').textContent=b?tt('Den har du gættet på.','You already guessed that one.'):tt('Den brawler kender vi ikke.','We don’t know that brawler.');return}
        nu.L.push(b.id);if(b.id===F.id){const i=new Date(Date.parse(d)-DAG).toISOString().slice(0,10);nu.serie=nu.sidst===i?nu.serie+1:1;nu.sidst=d;H.fest?.()}else if(nu.L.length>=6)nu.serie=0;gemJson('gaet',nu);H.rute(true);$('#gi')?.focus()});
    });
  }

  /* ---------- lykkehjul ---------- */
  function hjul(){
    const kan=H.MIG?.b.length>=8;
    return side(tt('Lykkehjul','Lucky wheel'),`${top(tt('Lykkehjulet','The lucky wheel'),tt('Kan du ikke vælge? Så lad hjulet gøre det.','Can’t choose? Let the wheel do it.'))}
    <div class="valgrk hjulvalg" role="radiogroup" aria-label="${tt('Hvem er med?','Who is in?')}">${[...(kan?[['mine',tt('Mine brawlers','My brawlers')]]:[]),['alle',tt('Alle brawlers','All brawlers')],['staerke',tt('De stærkeste','The strongest')]].map(([v,t],i)=>`<label><input type="radio" name="hj" value="${v}"${i?'':' checked'}><span>${t}</span></label>`).join('')}</div>
    <div class="hjulplads"><div class="hjul" id="hj"></div><i class="viser" aria-hidden="true"></i><button type="button" class="knap fuld" id="hd">${tt('Drej','Spin')}</button></div><div id="hs" aria-live="polite"></div>`,()=>{
      let V=0,L=[],i=0;const ny=()=>{const v=$('[name=hj]:checked').value,P=v==='mine'?H.MIG.b.map(x=>x.b):v==='staerke'?[...H.D.brawlers].filter(b=>b.snit).sort((a,b)=>b.snit-a.snit).slice(0,20):H.D.brawlers;L=bland(P,Math.random).slice(0,8);$('#hj').innerHTML=L.map((b,n)=>`<span style="--v:${n*45}deg">${foto(b)}</span>`).join('');$('#hs').innerHTML=''};
      $$('[name=hj]').forEach(x=>x.addEventListener('change',ny));ny();
      $('#hd').addEventListener('click',()=>{const k=$('#hd');if(i)ny();i=1;k.disabled=true;const n=Math.random()*8|0,m=((360-n*45)-V%360+360)%360;V+=1800+m+(Math.random()*24-12);const h=$('#hj'),T=H.roligt.matches?50:4200;h.style.transition=`transform ${T}ms cubic-bezier(.12,.7,.08,1)`;h.style.transform=`rotate(${V}deg)`;h.style.setProperty('--mod',-V+'deg');
        setTimeout(()=>{if(!k.isConnected)return;k.disabled=false;const b=L[n],m=H.aabneMaps().filter(x=>x.liste.some(y=>y.n===b.name)).map(x=>({x,y:x.liste.find(y=>y.n===b.name)})).sort((p,q)=>(q.y.w-q.x.midt)-(p.y.w-p.x.midt))[0];$('#hs').innerHTML=`<div class="svar r${b.rar}">${foto(b)}<div><h2>${esc(b.name)}</h2><p>${m?tt(`Spil den på <a class="link" href="#/map/${m.x.id}">${esc(m.x.k.n)}</a> i ${m.x.m.navn}.`,`Play it on <a class="link" href="#/map/${m.x.id}">${esc(m.x.k.n)}</a> in ${m.x.m.navn}.`):''} <a class="link" href="${til(b)}">${tt('Se tips','See tips')}</a></p></div></div>`;H.fest?.()},T+100)});
    });
  }

  /* ---------- klæd aben på ---------- */
  const fundne=()=>new Set(json('bananer',[])),harBananer=()=>fundne().size>=BANANER.length;
  const aabenT=k=>k==='bananer'?harBananer():prestige()>=k;
  const NAVNE={brun:tt('Brun','Brown'),sort:tt('Sort','Black'),guld:tt('Gylden','Golden'),graa:tt('Grå','Grey'),roed:tt('Rød','Red'),kanin:tt('Kanin','Bunny'),sand:'Sand',hav:tt('Hav','Sea'),zombie:'Zombie',yeti:'Yeti',raev:tt('Ræv','Fox'),storm:tt('Lyn','Lightning'),nat:tt('Stjernenat','Starry night'),cyber:'Cyber',rum:tt('Rumvæsen','Alien'),krystal:tt('Krystal','Crystal'),ild:tt('Ild','Fire'),statue:tt('Guldstatue','Golden statue'),banan:tt('Banan','Banana'),'':tt('Ingen','None'),krone:tt('Krone','Crown'),straa:tt('Stråhat','Straw hat'),nisse:tt('Nissehue','Santa hat'),baand:tt('Ninjabånd','Ninja band'),pirat:tt('Pirat','Pirate'),snorkel:'Snorkel',oerer:tt('Kaninører','Bunny ears'),turban:'Turban',heks:tt('Heksehat','Witch hat'),hjelm:tt('Rumhjelm','Space helmet')};
  function klaed(){
    const T=json('toej',null),nu=T||{p:'',h:'',b:1},P=prestige(),felt=(L,k,v)=>`<div class="toejgitter">${L.map(([n,kr])=>{const o=aabenT(kr);return `<button type="button" data-${k}="${n}" aria-pressed="${!!T&&v===n}"${o?'':' disabled'}>${n?`<img src="img/toej/${n}-lille.webp" alt="" width="96" height="123" loading="lazy">`:'<img src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="" width="96" height="123">'}<b>${NAVNE[n]}</b><small>${o?'&nbsp;':kr==='bananer'?tt('Find alle bananer','Find all bananas'):tt(`${kr} Prestige`,`${kr} Prestige`)}</small></button>`}).join('')}</div>`;
    return side(tt('Klæd aben på','Dress the monkey'),`${top(tt('Klæd aben på','Dress the monkey'),H.MIG?tt(`Du har ${P} Prestige i alt på dine brawlers. Jo flere du får, jo mere låser du op.`,`You have ${P} Prestige in total on your brawlers. The more you get, the more you unlock.`):tt('Lav en profil for at låse mere op. Hver 1.000 trofæer på en brawler giver ét Prestige.','Make a profile to unlock more. Every 1,000 trophies on a brawler gives one Prestige.'))}
    <div class="garderobe"><div class="spejl"><img id="spejl" alt="${tt('Din abe','Your monkey')}" width="480" height="788"></div><div><div class="efter"><button type="button" class="knap${T?'':' fuld'}" id="foelg">${tt('Følg temaet','Follow the theme')}</button><label class="taend-knap"><input type="checkbox" id="bri"${nu.b?' checked':''}><span>${tt('Solbriller','Sunglasses')}</span></label></div><h2>${tt('Hat','Hat')}</h2>${felt(HATTE,'hat',nu.h)}<h2>${tt('Pels','Fur')}</h2>${felt(PELS,'pels',nu.p)}</div></div>`,()=>{
      const spejl=async()=>{const u=await H.abebillede();if($('#spejl'))$('#spejl').src=u};spejl();
      const saet=f=>{const t=json('toej',null)||{...H.temaabe()};f(t);gemJson('toej',t);H.klaedAbe();const y=scrollY;H.rute(true);scrollTo(0,y)};
      $('.garderobe').addEventListener('click',e=>{const k=e.target.closest('button');if(!k)return;if(k.id==='foelg'){gem('toej','');H.klaedAbe();H.rute(true)}else if('hat' in k.dataset)saet(t=>t.h=k.dataset.hat);else if('pels' in k.dataset)saet(t=>t.p=k.dataset.pels)});$('#bri').addEventListener('change',e=>saet(t=>t.b=e.target.checked?1:0));
    });
  }

  /* ---------- skjulte bananer ---------- */
  function bananer(){
    const F=fundne(),HINT={forside:tt('Tæt på et skilt','Close to a sign'),meta:tt('Hvor de stærkeste bor','Where the strongest live'),brawlers:tt('Blandt alle ansigterne','Among all the faces'),push:tt('Der, hvor man regner','Where you calculate'),nyt:tt('Der, hvor det sker','Where it happens'),loeb:tt('Ved målstregen','At the finish line'),klub:tt('Hjemme hos os','At our place'),profil:tt('Dit eget sted','Your own place'),mere:tt('Der er altid mere','There is always more'),klaed:tt('I klædeskabet','In the wardrobe')};
    return side(tt('Skjulte bananer','Hidden bananas'),`${top(tt('Skjulte bananer','Hidden bananas'),harBananer()?tt('Du fandt dem alle! Temaet Banan og bananpelsen er låst op.','You found them all! The Banana theme and the banana fur are unlocked.'):tt(`Du har fundet ${F.size} af ${BANANER.length}. Find alle, og få et hemmeligt tema.`,`You have found ${F.size} of ${BANANER.length}. Find them all and get a secret theme.`))}<ul class="bananliste">${BANANER.map(([,k])=>`<li class="${F.has(k)?'fundet':''}"><img src="img/banan.webp" alt="" width="64" height="64"><span>${F.has(k)?tt('Fundet','Found'):HINT[k]}</span></li>`).join('')}</ul>${harBananer()?`<button type="button" class="knap fuld" id="bt">${tt('Slå temaet Banan til','Turn on the Banana theme')}</button>`:''}`,()=>$('#bt')?.addEventListener('click',()=>H.saetTema('banan')));
  }
  // lægger en banan et fast sted på siden, hvis den ikke er fundet endnu
  function laegBanan(s){
    const x=BANANER.find(b=>b[0]===s);if(!x||fundne().has(x[1]))return;const r=terning(tone(x[1])),V=$$('section,.toside>div,.statgitter>div,.loeb li,h2',indhold),e=V[Math.floor(V.length*(.35+r()*.55))]||indhold;if(getComputedStyle(e).position==='static')e.style.position='relative';
    const b=document.createElement('button');b.type='button';b.className='banan';b.setAttribute('aria-label',tt('En skjult banan','A hidden banana'));b.innerHTML='<img src="img/banan.webp" alt="" width="44" height="44">';b.style.cssText=`right:${(2+r()*30).toFixed(0)}%;top:${(-6+r()*20).toFixed(0)}px;--v:${(r()*80-40).toFixed(0)}deg`;e.append(b);
    b.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();const F=[...fundne(),x[1]];gemJson('bananer',F);b.classList.add('taget');setTimeout(()=>b.remove(),600);H.besked(F.length>=BANANER.length?tt('Alle bananer er fundet! Temaet Banan er låst op i indstillingerne.','All bananas found! The Banana theme is unlocked in the settings.'):tt(`Banan ${F.length} af ${BANANER.length}!`,`Banana ${F.length} of ${BANANER.length}!`));if(F.length>=BANANER.length)H.fest?.()});
  }

  /* ---------- badges ---------- */
  const badges=p=>{
    const pr=p.b.reduce((a,x)=>a+Math.floor(x.t/1000),0),V=(H.D.klub.vindere||[]).filter(v=>v.g===p.g).length,p11=p.b.filter(x=>x.pw===11).length,ved=p.b.filter(x=>x.t>=1000).length,S=p.s||{},M=p.b.reduce((a,x)=>Math.max(a,x.t),0);
    return [[tt('Første Prestige','First Prestige'),pr,1],[tt('Prestige-samler','Prestige collector'),pr,50],[tt('Prestige-konge','Prestige king'),pr,100],[tt('Prestige-legende','Prestige legend'),pr,150],[tt('Topbrawler','Top brawler'),M,2000],[tt('Himmelstormer','Sky climber'),M,3000],[tt('Hele holdet','The whole team'),p.b.length,H.D.brawlers.length],[tt('Fuld kraft','Full power'),p11,50],[tt('Alt på 11','Everything at 11'),p11,H.D.brawlers.length],[tt('Bred','All-round'),ved,60],...(p.selv?[]:[[tt('100K-klubben','The 100K club'),p.t,1e5],[tt('150K-klubben','The 150K club'),p.t,15e4],[tt('Holdspiller','Team player'),p.v3,1e4],[tt('Veteran','Veteran'),p.v3,25e3],[tt('Sidste mand','Last one standing'),p.vs+p.vd,5000],[tt('I flow','In the zone'),S.bedst||0,5],[tt('Ustoppelig','Unstoppable'),S.bedst||0,10],[tt('Stjernen','The star'),S.stjerne||0,10],[tt('Ugens abe','Monkey of the Week'),V,1],[tt('Tredobbelt abe','Triple monkey'),V,3]])].map(([n,v,k])=>({n,v:v||0,k,ok:(v||0)>=k}));
  };
  const badgeblok=p=>{const L=badges(p),h=L.filter(x=>x.ok).length;return p.b.length?`<section class="blok"><header><h2>Badges</h2><p>${tt(`${h} af ${L.length} er låst op.`,`${h} of ${L.length} unlocked.`)}</p></header><ul class="badges">${L.sort((a,b)=>b.ok-a.ok||b.v/b.k-a.v/a.k).map(x=>`<li class="${x.ok?'ok':''}"><svg viewBox="0 0 48 52" aria-hidden="true"><path d="M24 2L44 13V37L24 50L4 37V13Z"/><path d="M24 14L27.500 21.500L35.500 22.500L29.500 28L31.200 36L24 32L16.800 36L18.500 28L12.500 22.500L20.500 21.500Z"/></svg><b>${x.n}</b><small>${x.ok?tal(x.k):`${tal(Math.min(x.v,x.k))} ${tt('af','of')} ${tal(x.k)}`}</small>${x.ok?'':`<i class="bjaelke" style="--f:${Math.min(100,x.v/x.k*100).toFixed(0)}%"></i>`}</li>`).join('')}</ul></section>`:''};

  /* ---------- billeder: kort til Discord og tilbageblik ---------- */
  const hentBillede=u=>new Promise(r=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u.startsWith('http')?u+'?kort':u});
  async function tegnKort(p){
    await document.fonts.ready;const c=document.createElement('canvas'),W=c.width=1200,Hh=c.height=630,x=c.getContext('2d'),css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim(),ak=v('--aksent')||'#ffc93c',nat='#07090d';x.fillStyle=nat;x.fillRect(0,0,W,Hh);
    const T=document.documentElement.dataset,bg=await hentBillede(`img/verden/${T.verden||T.tema||'jungle'}.webp`);if(bg){const s=Math.max(W/bg.width,Hh/bg.height);x.drawImage(bg,(W-bg.width*s)/2,Hh-bg.height*s,bg.width*s,bg.height*s)}
    let g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'#05070be8');g.addColorStop(.62,'#05070bb0');g.addColorStop(1,'#05070b30');x.fillStyle=g;x.fillRect(0,0,W,Hh);
    const tk=(t,X,Y,s,f='#fff',fo='"Tilt Neon"',a='left',mw)=>{x.font=`${s}px ${fo}, sans-serif`;x.textAlign=a;x.fillStyle=f;x.fillText(t,X,Y,mw)};
    const m=medlem(p.g),ib=m?.i&&await hentBillede(`${CDN}profile-icons/regular/${m.i}.png`);x.save();x.beginPath();x.roundRect(60,58,150,150,34);x.fillStyle='#ffffff22';x.fill();x.clip();if(ib)x.drawImage(ib,60,58,150,150);else tk((p.n||'?')[0],135,158,90,'#fff','"Tilt Neon"','center');x.restore();x.lineWidth=5;x.strokeStyle=ak;x.beginPath();x.roundRect(60,58,150,150,34);x.stroke();
    x.shadowColor=ak;x.shadowBlur=24;tk(p.n,240,136,66,'#fff','"Tilt Neon"','left',560);x.shadowBlur=0;tk(m?`Monkey Mind  #${p.g}`:`#${p.g}`,242,184,28,'#ffffffcc','Rubik');
    const pr=p.b.reduce((a,b)=>a+Math.floor(b.t/1000),0),F=[[tal(p.t??p.b.reduce((a,b)=>a+b.t,0)),tt('trofæer','trophies')],[tal(pr),'Prestige'],...(p.selv?[]:[[tal(p.v3),tt('sejre i 3v3','wins in 3v3')],[tal(p.vs+p.vd),tt('sejre i Showdown','wins in Showdown')]])];
    F.forEach(([a,b],i)=>{const X=60+(i%2)*330,Y=250+(i/2|0)*118;x.fillStyle='#ffffff1c';x.beginPath();x.roundRect(X,Y,310,102,22);x.fill();tk(a,X+22,Y+52,44,'#fff','"Tilt Neon"','left',270);tk(b,X+22,Y+84,23,'#ffffffc8','Rubik')});
    const top3=[...p.b].sort((a,b)=>b.t-a.t).slice(0,5);for(let i=0;i<top3.length;i++){const X=60+i*132,b=top3[i],im=await hentBillede(`${CDN}brawlers/borderless/${b.b.id}.png`);x.save();x.beginPath();x.roundRect(X,494,84,84,18);x.fillStyle=ak+'55';x.fill();x.clip();if(im)x.drawImage(im,X,494,84,84);else tk(b.b.name[0],X+42,552,44,'#fff','"Tilt Neon"','center');x.restore();tk(tal(b.t),X+42,608,21,'#fff','Rubik','center')}
    const ab=await hentBillede(await H.abebillede());if(ab){const h=600;x.shadowColor='#000b';x.shadowBlur=34;x.drawImage(ab,770,-20,h*ab.width/ab.height,h);x.shadowBlur=0}
    tk('vanjzz.github.io/Monkey-Mind-website',1150,606,20,'#ffffffb0','Rubik','right');return c;
  }
  const del=(c,navn,svar)=>new Promise(r=>c.toBlob(async b=>{const f=new File([b],navn,{type:'image/png'});try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return r()}}catch(e){if(e.name==='AbortError')return r()}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=navn;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);svar.textContent=tt('Billedet er hentet. Træk det ind i Discord.','The picture is downloaded. Drag it into Discord.');r()},'image/png'));
  function kort(){
    if(!H.MIG?.b.length)return side(tt('Kort til Discord','Card for Discord'),top(tt('Kort til Discord','Card for Discord'),tt('Din profil som et billede.','Your profile as a picture.'))+skalProfil(tt('Lav en profil først.','Make a profile first.')));
    return side(tt('Kort til Discord','Card for Discord'),`${top(tt('Kort til Discord','Card for Discord'),tt('Kortet bruger det tema og den abe, du har valgt. Skift dem, og kom tilbage for et nyt kort.','The card uses the theme and monkey you have chosen. Change them and come back for a new card.'))}<div class="kortvisning" id="kv"><p class="tom">${tt('Tegner …','Drawing …')}</p></div><div class="efter"><button type="button" class="knap fuld" id="kd" disabled>${tt('Del eller hent billedet','Share or download the picture')}</button><span id="ks" role="status"></span></div>`,async()=>{const c=await tegnKort(H.MIG),v=$('#kv');if(!v)return;c.setAttribute('role','img');c.setAttribute('aria-label',tt('Dit profilkort','Your profile card'));v.replaceChildren(c);$('#kd').disabled=false;$('#kd').addEventListener('click',()=>del(c,'monkey-mind.png',$('#ks')).catch(()=>$('#ks').textContent=tt('Billedet kunne ikke gemmes. Tag et skærmbillede i stedet.','The picture couldn’t be saved. Take a screenshot instead.')))});
  }
  function aar(){
    const p=H.MIG;if(!p?.b.length)return side(tt('Tilbageblik','Look back'),top(tt('Dit tilbageblik','Your look back'),tt('Dine tal som en lille film.','Your numbers as a little film.'))+skalProfil(tt('Lav en profil først.','Make a profile first.')));
    const S=p.s,B=[...p.b].sort((a,b)=>b.t-a.t),nr=Object.fromEntries(H.D.brawlers.map(b=>[b.id,b])),mest=S&&Object.entries(S.b).filter(([i])=>nr[i]).sort((a,b)=>b[1][0]-a[1][0])[0],h=p.h||[],pr=p.b.reduce((a,x)=>a+Math.floor(x.t/1000),0),D_=[
      [tt(`Hej ${esc(p.n)}`,`Hi ${esc(p.n)}`),tal(p.t??p.b.reduce((a,x)=>a+x.t,0)),tt('trofæer er det blevet til indtil nu','trophies so far')],[tt('Din stærkeste','Your strongest'),foto(B[0].b)+esc(B[0].b.name),tt(`med ${tal(B[0].t)} trofæer`,`with ${tal(B[0].t)} trophies`)],[tt('Så meget Prestige','This much Prestige'),tal(pr),tt('samlet på alle dine brawlers','collected on all your brawlers')],
      ...(p.selv?[]:[[tt('Sammen med holdet','Together with the team'),tal(p.v3),tt('sejre i 3v3','wins in 3v3')],[tt('Helt alene eller to og to','All alone or in pairs'),tal(p.vs+p.vd),tt('sejre i Showdown','wins in Showdown')]]),...(mest?[[tt('Den, du altid vælger','The one you always pick'),foto(nr[mest[0]])+esc(nr[mest[0]].name),tt(`${mest[1][0]} kampe, siden vi begyndte at tælle ${dato(S.fra,false)}`,`${mest[1][0]} matches since we started counting on ${dato(S.fra,false)}`)],[tt('Din bedste stime','Your best streak'),tal(S.bedst),tt('gode kampe i træk','good matches in a row')]]:[]),...(h.length>1?[[tt('Siden vi mødtes','Since we met'),plus(h.at(-1)[1]-h[0][1]),tt(`trofæer fra ${dato(h[0][0],false)} til nu`,`trophies from ${dato(h[0][0],false)} until now`)]]:[]),[tt('Tak for kampene','Thanks for the matches'),'GG',tt('Del dit kort med klubben','Share your card with the club')]];
    return side(tt('Tilbageblik','Look back'),`${top(tt('Dit tilbageblik','Your look back'),tt('Tryk på filmen for at gå videre.','Tap the film to continue.'))}<div class="film"><div class="filmstreger">${D_.map(()=>'<i></i>').join('')}</div><button type="button" id="fi" aria-live="polite"></button></div><div class="efter"><a class="knap" href="#/kort">${tt('Lav et kort, du kan dele','Make a card to share')}</a></div>`,()=>{let i=0;const f=$('#fi'),vis=()=>{const[a,b,c]=D_[i];f.innerHTML=`<span class="fa">${a}</span><span class="fb">${b}</span><span class="fc">${c}</span>`;f.classList.remove('ny');void f.offsetWidth;f.classList.add('ny');f.style.setProperty('--h',i*47+'deg');$$('.filmstreger i').forEach((x,n)=>x.classList.toggle('paa',n<=i))};f.addEventListener('click',()=>{i=(i+1)%D_.length;vis();if(i===D_.length-1)H.fest?.()});vis()});
  }

  /* ---------- dit eget tema ---------- */
  function eget(){
    const E=json('eget',{f:'#ff5fa2',v:'jungle',s:'jungle',l:40}),V=['','jungle','lava','sne','jul','halloween','oerken','rummet','neonby','dybhav','is_','tokyo','tempel','storm','sort'],S=['jungle','lava','sne','jul','halloween','paaske','oerken','rummet','neonby','dybhav','dag','sort','guld','rubin','safir','is_','tokyo','tempel','storm'];
    const n=id=>H.TEMAER.find(t=>t[0]===id)?.[1]||id;
    return side(tt('Dit eget tema','Your own theme'),`${top(tt('Dit eget tema','Your own theme'),tt('Siden skifter, mens du vælger.','The site changes while you choose.'))}<form id="ef" class="egetform"><label class="vf"><span>${tt('Farve','Colour')}</span><input type="color" id="ec" value="${E.f}"></label><div class="farveprik">${['#ff5fa2','#ff3b3b','#ff8a1f','#ffd23d','#5cf27a','#2fe0c8','#38a8ff','#8f6bff','#f4f4f4'].map(f=>`<button type="button" data-f="${f}" style="background:${f}" aria-label="${f}"></button>`).join('')}</div>
    <fieldset><legend>${tt('Baggrund','Background')}</legend><div class="smaabilleder">${V.map(v=>`<label><input type="radio" name="ev" value="${v}"${v===E.v?' checked':''}><span style="${v?`background-image:url(img/verden/${v}-lille.webp)`:'background:#000'}">${v?n(v):tt('Ingen','None')}</span></label>`).join('')}</div></fieldset><fieldset><legend>${tt('Snor','Rope')}</legend><div class="smaabilleder snore">${S.map(v=>`<label><input type="radio" name="es" value="${v}"${v===E.s?' checked':''}><span style="background-image:url(img/snor/${v}.webp)">${n(v)}</span></label>`).join('')}</div></fieldset><label class="skyder"><span>${tt('Hvor mørk skal baggrunden være?','How dark should the background be?')}</span><input type="range" id="el" min="0" max="85" value="${E.l}"></label></form>`,()=>{
      const brug=()=>{const x={f:$('#ec').value,v:$('[name=ev]:checked').value,s:$('[name=es]:checked').value,l:+$('#el').value};$('#el').style.setProperty('--f',x.l/85*100+'%');gemJson('eget',x);H.saetTema('eget')};
      $('#ef').addEventListener('input',brug);$('#ef').addEventListener('submit',e=>e.preventDefault());$('.farveprik').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){$('#ec').value=b.dataset.f;brug()}});brug();
    });
  }
  return {SIDER:{mere,plan,ranked,maal,mapkalender,tilt,holdfinder,duel,hold,hal,klubtal,sammenlign,gaet,hjul,klaed,bananer,aar,kort,eget},laegBanan,badgeblok,stopadvarsel,harBananer,FLISER};
}
