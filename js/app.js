import {SKILT,BLAD,ABE,MEDALJE,MENU,MODES} from './tegn.js?v=16';
import {startTema,temaSkift,saetAbe,linjeHoejde} from './tema.js?v=16';
import {rens,gyldigt,pak,forslag,naerPrestige,opgrader} from './profil.js?v=16';
import {effekt,fest} from './effekt.js?v=16';
import {spil,sluk} from './lyd.js?v=16';
import {lavGuide} from './guide.js?v=16';
import lavEkstra,{TEMAABE,BANANER} from './ekstra.js?v=16';
import {TABEL,TRIN,trin,gevinst,kampe,nulpunkt,loft} from './push.js?v=16';

/* ---------- valg, der huskes ---------- */
const gem=(k,v)=>{try{localStorage.setItem('mm_'+k,v)}catch{}};
const hent=k=>{try{return localStorage.getItem('mm_'+k)}catch{return null}};
// Hver tekst står på begge sprog: tt(dansk, engelsk). Skifter man sprog, hentes siden igen.
const EN=hent('sprog')==='en',tt=(da,en)=>EN?en:da;
const E=EN?await import('./en.js?v=16'):null;

/* ---------- små hjælpere ---------- */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tal=(n,d=0)=>Number(n).toLocaleString(EN?'en-GB':'da-DK',{minimumFractionDigits:d,maximumFractionDigits:d});
const PC=EN?'%':' %',pct=n=>tal(n,1)+PC;
const MD=EN?['January','February','March','April','May','June','July','August','September','October','November','December']:['januar','februar','marts','april','maj','juni','juli','august','september','oktober','november','december'];
const dato=(s,aar=true)=>{const[y,m,d]=s.slice(0,10).split('-').map(Number);return `${d}${EN?'':'.'} ${MD[m-1]}${aar?' '+y:''}`};
const DAG=864e5;
const idag=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())};
const omDage=s=>Math.round((Date.parse(s.slice(0,10)+'T00:00:00Z')-idag())/DAG);
const dageTekst=n=>n===0?tt('i dag','today'):n===1?tt('i morgen','tomorrow'):tt(`om ${n} dage`,`in ${n} days`);
const mindre=matchMedia('(prefers-reduced-motion:reduce)');
const roligt={get matches(){return mindre.matches||hent('ro')==='1'}};

const CDN='https://cdn.brawlify.com/';
const KLASSER={
 'Tank':[tt('Masser af liv og stærk tæt på.','Lots of health and strong up close.'),tt('Assassins og alle, der må kæmpe tæt på.','Assassins and anyone who has to fight up close.'),tt('Damage Dealers og Controllers, der holder afstand og sænker dem.','Damage Dealers and Controllers that keep their distance and slow them.')],
 'Assassin':[tt('Kommer hurtigt ind og slår én ud.','Gets in fast and takes one out.'),tt('Marksmen og Artillery, der står alene bagved.','Marksmen and Artillery standing alone at the back.'),tt('Tanks og alle, der kan stunne eller skubbe.','Tanks and anyone who can stun or push.')],
 'Damage Dealer':[tt('Gør meget skade på mellemlang afstand.','Deals a lot of damage at medium range.'),tt('Tanks, der går lige imod dem.','Tanks walking straight at them.'),tt('Marksmen, der når længere, og Artillery bag vægge.','Marksmen with longer range, and Artillery behind walls.')],
 'Marksman':[tt('Skyder langt og hårdt.','Shoots far and hits hard.'),tt('Alle, der skal over åbent land.','Anyone who has to cross open ground.'),tt('Assassins, der kommer helt tæt på, og Artillery bag vægge.','Assassins that get right up close, and Artillery behind walls.')],
 'Artillery':[tt('Kaster over vægge.','Throws over walls.'),tt('Marksmen og andre, der står stille.','Marksmen and others who stand still.'),tt('Assassins og Tanks, der hopper over muren.','Assassins and Tanks that jump over the wall.')],
 'Controller':[tt('Styrer, hvor fjenden kan stå.','Controls where the enemy can stand.'),tt('Tanks og Assassins, der skal helt hen til dem.','Tanks and Assassins that have to get right up to them.'),tt('Marksmen, der når længere.','Marksmen with longer range.')],
 'Support':[tt('Healer og gør holdet bedre.','Heals and makes the team better.'),tt('Lange kampe, hvor holdet bliver samlet.','Long fights where the team stays together.'),tt('Assassins, der fanger dem alene.','Assassins that catch them alone.')],
};
const SJAELDEN=['','Common','Rare','Super Rare','Epic','Mythic','Legendary','Ultra Legendary'];
const RFARVE=['','#b9eaff','#68fd58','#5ab3ff','#d850ff','#fe5e72','#fff11e','#ff9d2e'];
const TIER={S:tt('Bedst','Best'),A:tt('Stærk','Strong'),B:tt('God','Good'),C:tt('Svag','Weak'),D:tt('Undgå','Avoid')};
const TYPE={buff:'Buff',nerf:'Nerf',mix:tt('Ændret','Changed')};

/* ---------- data ---------- */
let D={}, navn={}, slug={};
const hentJson=n=>fetch(`data/${n}.json`).then(r=>{if(!r.ok)throw Error(n+' '+r.status);return r.json()});
const live=n=>fetch(`data/live/${n}.json`,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
async function data(){
  const[brawlers,meta,pro,nyt,klub,lKlub,lRot,lMeta,lNyt,lMaps]=await Promise.all([...['brawlers','meta','pro','nyt','klub'].map(hentJson),...['klub','rotation','meta','nyt','maps'].map(live)]);
  D={brawlers,meta,pro,nyt,klub,rot:lRot?.baner||[]};
  for(const b of brawlers){navn[b.name]=b;slug[b.slug]=b}
  // Friske tal fra Brawl Stars vinder over dem, siden blev født med
  if(lKlub?.medlemmer?.length&&lKlub.opdateret>=klub.opdateret)D.klub={...klub,...lKlub};
  const nr=Object.fromEntries(brawlers.map(b=>[b.id,b.name])),liste=L=>L.filter(x=>nr[x.i]).map(x=>({n:nr[x.i],w:x.w,g:x.g,t:x.t}));
  meta.dato={r:meta.opdateret,sd:meta.opdateret};
  if(lMeta?.klar){
    const wf=Object.fromEntries(Object.values(meta.maps).flat().map(x=>[x[0],x[5]]));
    for(const[m,L]of Object.entries(lMeta.modes))if(L.length)meta.modes[m]=liste(L);
    for(const[m,L]of Object.entries(lMeta.maps)){const K=L.filter(x=>nr[x.b]&&nr[x.p]).map(x=>[x.n,nr[x.b],x.w,nr[x.p],x.id,wf[x.n]||null]);if(K.length)meta.maps[m]=K}
    meta.egne=lMeta;meta.dato.r=lMeta.opdateret;
  }
  if(lMeta?.showdown?.liste?.length>60){meta.modes.showdown=liste(lMeta.showdown.liste);meta.egneSd=lMeta.showdown;meta.dato.sd=lMeta.opdateret}
  // De bedste brawlers og combos på hvert map. Tallene i filen er brawler-id minus 16000000
  const nv=i=>nr[16000000+i],omsaet=x=>({...x,sd:/Showdown/.test(x.m),l:x.l.filter(y=>nv(y[0])).map(([i,w,g])=>({n:nv(i),w,g,t:trinFor(w,x)})),d:x.d.filter(y=>nv(y[0])&&nv(y[1])).map(([a,b,w,g])=>({h:[nv(a),nv(b)],w,g})),h:x.h.filter(y=>y.slice(0,3).every(nv)).map(([a,b,c,w])=>({h:[nv(a),nv(b),nv(c)],w}))});
  D.mapInfo=lMaps;D.modeCombo={};D.kort={};
  for(const[m,x]of Object.entries(lMaps?.modes||{}))D.modeCombo[m]=omsaet({...x,m});
  for(const[id,x]of Object.entries(lMaps?.maps||{}))D.kort[id]={id:+id,...omsaet(x)};
  for(const[m,L]of Object.entries(meta.maps))for(const x of L)(D.kort[x[4]]??={id:x[4],n:x[0],m,l:[],d:[],h:[],k:0}).pro=x[5];
  for(const x of D.rot)D.kort[x.id]??={id:x.id,n:x.kort,m:x.mode,sd:/Showdown/.test(x.mode),l:[],d:[],h:[],k:0};
  // plads i hver gamemode og samlet styrke i Ranked
  for(const m of MODES)meta.modes[m.id].forEach((x,i)=>{const b=navn[x.n];(b.m??={})[m.id]={...x,plads:i+1}});
  for(const b of brawlers){const v=MODES.filter(m=>m.id!=='showdown'&&b.m?.[m.id]).map(m=>b.m[m.id].w);b.snit=v.length>=3?v.reduce((a,c)=>a+c,0)/v.length:null}
  D.sdSnit=meta.modes.showdown.reduce((a,x)=>a+x.w,0)/meta.modes.showdown.length;
  // Nyheder og balance changes, som robotten selv har fundet hos Supercell
  if(lNyt?.nyheder){
    const nyeste=nyt.balance[0].dato;
    nyt.balance=[...(lNyt.balance||[]).filter(p=>p.dato>nyeste).map(p=>({...p,liste:p.liste.filter(x=>navn[x.b])})).filter(p=>p.liste.length),...nyt.balance];
    nyt.nyheder=[...nyt.nyheder,...lNyt.nyheder.filter(x=>x.dato>=nyt.nyheder.at(-1).dato).slice(0,8)].sort((a,b)=>b.dato.localeCompare(a.dato));
    if(lNyt.opdateret>nyt.opdateret)nyt.opdateret=lNyt.opdateret;
  }
  if(EN){
    for(const b of brawlers)b.tip=E.EN_TIPS[b.name]||b.tip;
    for(const m of MODES)Object.assign(m,E.EN_MODES[m.id]);
    for(const p of nyt.balance){p.titel=E.nytEn(p.titel);p.tekst=E.nytEn(p.tekst);for(const x of p.liste)for(const l of x.l){l[0]=E.nytEn(l[0]);if(l[3])l[3]=E.enhedEn(l[3])}}
    for(const x of [...nyt.nyheder,...nyt.kalender]){x.titel=E.nytEn(x.titel);if(x.tekst)x.tekst=E.nytEn(x.tekst)}
  }else if(hent('beskriv')==='da'){
    // Man kan vælge danske beskrivelser i indstillingerne
    D.da=await hentJson('beskrivelser-da').catch(()=>null);
    for(const b of brawlers)Object.assign(b,D.da?.[b.id]?.b);
  }
  await hentMig();
  D.aendr=nyt.balance.flatMap(p=>p.liste.map(x=>({...x,dato:p.dato})));
}
/* ---------- min profil ---------- */
let MIG=null;
const medlem=g=>D.klub.medlemmer.find(m=>m.g===g);
const nrAf=()=>Object.fromEntries(D.brawlers.map(b=>[b.id,b]));
const hentSpiller=async g=>{const p=await live('spillere/'+g);return p?.b?pak(p,nrAf()):null};
const gemtProfil=()=>{try{return JSON.parse(hent('profil'))}catch{return null}};
// Medlemmer af klubben får deres rigtige tal. Alle andre skriver selv trofæerne på de brawlers, de spiller.
async function hentMig(){
  const G=gemtProfil();MIG=null;if(!G?.g)return;
  if(medlem(G.g))MIG=await hentSpiller(G.g);
  const nr=nrAf();
  MIG??={g:G.g,n:G.n||medlem(G.g)?.n||tt('Min profil','My profile'),i:medlem(G.g)?.i,selv:true,b:Object.entries(G.egne||{}).filter(([i])=>nr[i]).map(([i,t])=>({b:nr[i],t})).sort((a,b)=>b.t-a.t),k:[]};
}
const min=b=>MIG?.b.find(x=>x.b===b);
const ikonbillede=(i,n)=>`<span class="spbillede"><span aria-hidden="true">${esc([...n.replace(/^#/,'')][0]||'?')}</span>${i?`<img src="${CDN}profile-icons/regular/${i}.png" alt="" width="120" height="120" onerror="this.remove()">`:''}</span>`;
const aabneMaps=()=>D.rot.filter((x,i,A)=>aaben(x.id)===x&&A.findIndex(y=>y.id===x.id)===i).map(x=>{const k=D.kort[x.id],m=modeAf(k.m),egne=k.l.length>=5;return{id:k.id,k,m,sd:k.sd,slut:x.slut,liste:egne?k.l:D.meta.modes[m.id]||[],midt:!k.sd?50:egne?(k.a?50:k.s):D.sdSnit}});
const forslagKort=f=>`<a class="forslag" style="--m:${f.m.farve}" href="#/map/${f.id}">${foto(f.x.b)}<span class="ftekst"><b>${esc(f.x.b.name)}</b><span class="numode">${f.m.ikon}${esc(f.k.n)}</span><small>${f.sd?tt(`${pct(f.w)} gode placeringer`,`${pct(f.w)} good finishes`):tt(`Vinder ${pct(f.w)}`,`Wins ${pct(f.w)}`)}</small><small>${tal(f.x.t)} ${tt('trofæer','trophies')}. ${lukker(f.slut)}</small></span></a>`;
const tilDig=n=>{
  if(!MIG?.b.length)return '';
  const F=forslag(MIG,aabneMaps(),n);
  return F.length?`<div class="forslagsgitter">${F.map(forslagKort).join('')}</div>`:`<p class="under">${tt('Ingen af de åbne maps passer til dine brawlers lige nu.','None of the open maps suit your brawlers right now.')}</p>`;
};

const mode=id=>MODES.find(m=>m.id===id);
const trinFor=(w,x)=>{const d=/Showdown/.test(x.m)&&!x.a?[w-x.s,6.6,3.1,.1,-3.4]:[w,52.4,50.4,48.6,46.4],i=d.slice(1).findIndex(g=>d[0]>=g);return i<0?'D':'SABC'[i]};
// de gamemodes, der ikke har deres egen side
const EKSTRA={duoShowdown:['Duo Showdown','#9df03c'],trioShowdown:['Trio Showdown','#9df03c'],airHockey:['Brawl Hockey','#5fd0ff'],brawlArena:['Brawl Arena','#ffb13d'],brawlBall5V5:['Brawl Ball 5v5','#5e9bff'],deathmatch:['Deathmatch','#ff6a4d'],wipeout:['Wipeout','#ff6a4d'],wipeout5V5:['Wipeout 5v5','#ff6a4d'],gemGrab5V5:['Gem Grab 5v5','#c86bff'],knockout5V5:['Knockout 5v5','#ff9838'],presentPlunder:['Present Plunder','#ff5c6c'],tagTeam:['Tag Team','#ff7bdc'],duels:['Duels','#ff5c6c'],siege:['Siege','#ff9838'],searchAndDestroy:['Search and Destroy','#ff6a4d']};
const modeAf=m=>mode(m==='soloShowdown'?'showdown':m)||(e=>({id:m,navn:e?.[0]||m.replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/^./,c=>c.toUpperCase()),farve:e?.[1]||'#ffc93c',ikon:mode(/Showdown/.test(m)?'showdown':m.replace(/5V5$/,''))?.ikon||mode('knockout').ikon,ekstra:true}))(EKSTRA[m]);
const modeSlug=s=>MODES.find(m=>m.slug===s);

/* ---------- byggeklodser ---------- */
const billede=(sti,ekstra='')=>`<img src="${CDN}${sti}" alt="" loading="lazy" decoding="async" ${ekstra} onload="this.previousElementSibling&&(this.previousElementSibling.hidden=true)" onerror="this.remove()">`;
const foto=b=>`<span class="foto r${b.rar}"><span aria-hidden="true">${esc(b.name[0])}</span>${billede(`brawlers/borderless/${b.id}.png`,'width="170" height="170"')}</span>`;
const portraet=b=>`<span class="pfoto"><span class="pfald" aria-hidden="true">${esc(b.name[0])}</span>${billede(`brawlers/portraits/${b.id}.png`)}</span>`;
const til=b=>`#/brawlers/${b.slug}`;
const link=n=>navn[n]?`<a href="${til(navn[n])}">${esc(n)}</a>`:esc(n);
const brik=(b,lille='',pro=false)=>`<a class="brik r${b.rar}" href="${til(b)}">${pro?'<span class="pro">PRO</span>':''}${foto(b)}<b>${esc(b.name)}</b>${lille?`<small>${lille}</small>`:''}</a>`;
const kontakter=valgt=>`<div class="kontakter" role="group" aria-label="${tt(`Vælg gamemode`,`Choose a game mode`)}">${MODES.map(m=>`<button type="button" style="--m:${m.farve}" data-mode="${m.id}" aria-pressed="${m.id===valgt}">${billede(`brawlers/portraits/${navn[D.meta.modes[m.id][0].n].id}.png`)}${m.ikon}<span>${m.navn}</span></button>`).join('')}</div>`;
const faner=(liste,valgt,navngiv)=>`<div class="faner" role="tablist" aria-label="${navngiv}">${liste.map(([id,t])=>`<button type="button" role="tab" id="fane-${id}" data-fane="${id}" aria-controls="panel" aria-selected="${id===valgt}" tabindex="${id===valgt?0:-1}">${t}</button>`).join('')}</div>`;
const maerke=t=>`<span class="${t==='buff'?'op':t==='nerf'?'ned':'mid'}">${t==='buff'?'▲':t==='nerf'?'▼':'◆'} ${TYPE[t]}</span>`;
const vaerdi=l=>{
  if(l.length===1)return `<li><span>${esc(l[0])}</span></li>`;
  const e=l[3]||'',f=x=>(typeof x==='number'?tal(x,Number.isInteger(x)?0:1):x);
  return `<li><span>${esc(l[0])}</span><span class="foer"><s>${f(l[1])}</s> <span class="usynlig">${tt(`til`,`to`)}</span> <b>${f(l[2])}${esc(e)}</b></span></li>`;
};
const siden=s=>{const m=Math.max(0,Math.round((Date.now()-Date.parse(s))/6e4));return m<2?tt('lige nu','just now'):m<60?tt(`for ${m} minutter siden`,`${m} minutes ago`):m<120?tt('for en time siden','an hour ago'):m<1440?tt(`for ${Math.floor(m/60)} timer siden`,`${Math.floor(m/60)} hours ago`):m<2880?tt('i går','yesterday'):dato(s)};
const datoLinje=(k='r')=>{const d=D.meta.dato[k];return `${tt(`Tallene er fra ${dato(d)}.`,`The numbers are from ${dato(d)}.`)}${omDage(d)<-30?tt(' Der kan være sket ændringer siden.',' Things may have changed since.'):''}`};
const kildeRanked=()=>D.meta.egne?tt(`Vi regner dem selv ud fra ${tal(D.meta.egne.kampe)} Ranked-kampe siden ${dato(D.meta.egne.fra,false)}, hvor alle seks spillere var Legendary eller højere.`,`We work them out ourselves from ${tal(D.meta.egne.kampe)} Ranked matches since ${dato(D.meta.egne.fra,false)}, where all six players were Legendary or higher.`):tt(`Kilde: Brawl Lab, ${tal(D.meta.kampe)} Ranked-kampe mellem topspillere fra hele verden over 20 dage.`,`Source: Brawl Lab, ${tal(D.meta.kampe)} Ranked matches between top players from all over the world over 20 days.`);
const kildeSd=()=>D.meta.egneSd?tt(`Vi regner dem selv ud fra ${tal(D.meta.egneSd.kampe)} Solo Showdown-kampe med nogle af verdens og Danmarks bedste spillere.`,`We work them out ourselves from ${tal(D.meta.egneSd.kampe)} Solo Showdown matches with some of the best players in the world and in Denmark.`):tt(`Kilde: BrawlMetrics, ${tal(D.meta.showdownKampe)} Solo Showdown-kampe på alle niveauer.`,`Source: BrawlMetrics, ${tal(D.meta.showdownKampe)} Solo Showdown matches at all levels.`);

/* ---------- forside ---------- */
let valgtMode=mode(hent('mode'))?.id||'gemGrab';
const ninjaLink=k=>D.mapInfo?.link?`<a href="${esc(k?.u||D.mapInfo.link.url)}" rel="noopener">${esc(D.mapInfo.link.text)}</a>`:'';
const holdKort=(c,x)=>`<li><span class="hfoto">${c.h.map(n=>`<a href="${til(navn[n])}" title="${esc(n)}">${foto(navn[n])}</a>`).join('')}</span><span class="hnavn">${c.h.map(link).join(' + ')}${c.g?`<small>${tt(`${tal(c.g)} kampe sammen`,`${tal(c.g)} matches together`)}</small>`:''}</span><b>${pct(c.w)}</b></li>`;
const combos=(x,n=12,hold=true)=>`${hold&&x.h.length?`<h3>${tt(`Hele hold</h3>`,`Full teams</h3>`)}<ul class="combo">${x.h.slice(0,n).map(c=>holdKort(c,x)).join('')}</ul>`:''}${x.d.length?`${hold&&x.h.length?tt('<h3>To, der passer sammen</h3>','<h3>Pairs that work together</h3>'):''}<ul class="combo">${x.d.slice(0,n).map(c=>holdKort(c,x)).join('')}</ul>`:''}`;
// Showdown alene har ingen makker, så der viser vi combos fra Duo Showdown på det samme map
const comboFra=k=>k.d.length||k.m!=='soloShowdown'?k:Object.values(D.kort).find(x=>x.m==='duoShowdown'&&x.n===k.n&&x.d.length)||k;
const aaben=id=>D.rot.find(x=>x.id===id&&Date.parse(x.start)<=Date.now()&&Date.parse(x.slut)>Date.now());
const kortI=m=>Object.values(D.kort).filter(k=>modeAf(k.m).id===m).sort((a,b)=>a.n.localeCompare(b.n,'da'));
const mapPanel=(k,m,top)=>{
  const egne=k?.l.length>=5,L=(egne?k.l:D.meta.modes[m.id]).slice(0,5),c=k&&comboFra(k),C=c?.d.length?c:D.modeCombo[m.id==='showdown'?'duoShowdown':m.id];
  return `<article class="mapnu" style="--m:${m.farve}">${top}
    <div class="mapkrop">${k?`<a class="bane" href="#/map/${k.id}"><span aria-hidden="true"></span>${billede(`maps/regular/${k.id}.png`)}<span class="usynlig">${tt(`Se hele meta for ${esc(k.n)}`,`See the full meta for ${esc(k.n)}`)}</span></a>`:''}
    <div><h3>${egne?tt('Stærkest på mappet','Strongest on this map'):tt(`Stærkest i ${m.navn}`,`Strongest in ${m.navn}`)}</h3><ol class="staerk">${L.map(x=>`<li><a href="${til(navn[x.n])}">${foto(navn[x.n])}<span>${esc(x.n)}</span><b>${pct(x.w)}</b></a></li>`).join('')}</ol></div></div>
    ${C?.d.length?`<h3>${C===c?tt('Combos på mappet','Combos on this map'):m.id==='showdown'?tt('Combos i Duo Showdown','Combos in Duo Showdown'):tt(`Combos i ${m.navn}`,`Combos in ${m.navn}`)}</h3><ul class="combo">${C.d.slice(0,3).map(y=>holdKort(y,C)).join('')}</ul>`:''}
    ${k&&!egne?`<p class="kilde">${tt(`Vi har ikke kampe nok fra ${esc(k.n)} endnu, så her er tallene for hele ${m.navn}.`,`We don’t have enough matches from ${esc(k.n)} yet, so these are the numbers for all of ${m.navn}.`)}</p>`:''}
    ${(egne&&k.a)||C?.a?`<p class="kilde">${ninjaLink(egne&&k.a?k:C)}</p>`:''}
    ${k?`<a class="knap" href="#/map/${k.id}">${tt(`Se hele mappet`,`See the whole map`)}</a>`:`<a class="knap" href="#/meta/${m.slug}">${tt(`Se hele ${m.navn}</a>`,`See all of ${m.navn}</a>`)}`}</article>`;
};
const mapPar=id=>{
  const m=mode(id),nu=kortI(id).map(k=>[k,aaben(k.id)]).find(x=>x[1]&&modeAf(x[0].m).id===id),A=kortI(id).filter(k=>k!==nu?.[0]),gemt=+hent('naeste_'+id),n=A.find(k=>k.id===gemt)||[...A].sort((a,b)=>b.k-a.k)[0];
  return `<div class="mappar">${mapPanel(nu?.[0],m,nu?`<header><p>${tt(`Lige nu`,`Right now`)}</p><h2>${esc(nu[0].n)}</h2><p class="lukker">${lukker(nu[1].slut)}</p></header>`:`<header><p>${tt(`Lige nu`,`Right now`)}</p><h2>${tt(`${m.navn} er ikke åben`,`${m.navn} is not open`)}</h2><p class="lukker">${tt(`Her er det, der virker bedst i ${m.navn}.`,`Here is what works best in ${m.navn}.`)}</p></header>`)}
  ${n?mapPanel(n,m,`<header><p>${tt(`Næste map`,`Next map`)}</p><label class="valg"><span class="usynlig">${tt(`Vælg det næste map i ${m.navn}`,`Choose the next map in ${m.navn}`)}</span><select data-naeste="${id}">${A.map(k=>`<option value="${k.id}"${k===n?' selected':''}>${esc(k.n)}</option>`).join('')}</select></label><p class="lukker">${tt(`Vælg det map, spillet viser som det næste.`,`Choose the map the game shows as next.`)}</p></header>`):''}</div>`;
};
const kalenderPunkter=()=>D.nyt.kalender.map(k=>{
  const a=omDage(k.fra),s=omDage(k.til);
  if(s<0)return null;
  return a>0?{...k,n:a,nu:false,naar:tt(`Starter ${dageTekst(a)}`,`Starts ${dageTekst(a)}`),d:k.fra}:{...k,n:s,nu:true,naar:tt(`Slutter ${dageTekst(s)}`,`Ends ${dageTekst(s)}`),d:k.til};
}).filter(Boolean).sort((a,b)=>a.n-b.n);
const tidslinje=()=>{
  const p=kalenderPunkter();
  if(!p.length)return `<p class="tom">${tt(`Der er ingen datoer i kalenderen lige nu. Se <a class="link" href="#/nyt/nyheder">de seneste nyheder</a>.`,`There are no dates in the calendar right now. See <a class="link" href="#/nyt/nyheder">the latest news</a>.`)}</p>`;
  return `<ol class="tidslinje">${p.map(k=>`<li class="${k.nu?'nu':''}"><b>${esc(k.titel)}</b><span><em>${k.naar}</em>, ${k.sikker?'':tt('cirka ','around ')}${dato(k.d,false)}</span><span>${esc(k.tekst)}</span></li>`).join('')}</ol>`;
};
const aendrRaekke=x=>{const b=navn[x.b],l=x.l[0],f=v=>typeof v==='number'?tal(v,Number.isInteger(v)?0:1):v;
  return `<a class="aendr" href="${til(b)}">${foto(b)}<span><b>${esc(b.name)}</b><span>${esc(l[0])}${l.length>1?`${tt(`: ${f(l[1])} til ${f(l[2])}${esc(l[3]||'')}`,`: ${f(l[1])} to ${f(l[2])}${esc(l[3]||'')}`)}`:''}${x.l.length>1?`${tt(`, og ${x.l.length-1} mere`,`, and ${x.l.length-1} more`)}`:''}</span></span></a>`};

const lukker=s=>{const t=(Date.parse(s)-Date.now())/36e5;return t<1?tt(`Lukker om ${Math.max(1,Math.round(t*60))} minutter`,`Closes in ${Math.max(1,Math.round(t*60))} minutes`):t<1.5?tt('Lukker om en time','Closes in an hour'):t<48?tt(`Lukker om ${Math.round(t)} timer`,`Closes in ${Math.round(t)} hours`):tt(`Lukker om ${Math.round(t/24)} dage`,`Closes in ${Math.round(t/24)} days`)};
const mapBrik=(k,linje='')=>{
  const m=modeAf(k.m),T=(k.l.length>=3?k.l:D.meta.modes[m.id]||[]).slice(0,3).map(y=>navn[y.n]);
  return `<a style="--m:${m.farve}" href="#/map/${k.id}"><span class="bane"><span aria-hidden="true"></span>${billede(`maps/regular/${k.id}.png`)}</span><span class="nutekst"><b>${esc(k.n)}</b><span class="numode">${m.ikon}${m.navn}</span>${linje?`<span>${linje}</span>`:''}${T.length?`<span class="nutrio">${T.map(foto).join('')}<span class="usynlig">${tt('Stærkest','Strongest')}: ${T.map(b=>esc(b.name)).join(', ')}</span></span>`:`<span>${tt(`For få kampe endnu`,`Too few matches yet`)}</span>`}</span></a>`;
};
const baner=()=>{
  const plads=m=>(MODES.indexOf(modeAf(m))+20)%20,L=D.rot.filter((x,i,A)=>aaben(x.id)===x&&A.findIndex(y=>y.id===x.id)===i).sort((a,b)=>plads(a.mode)-plads(b.mode));
  return L.length?`<section class="blok"><header><h2>${tt(`Alle maps lige nu`,`All maps right now`)}</h2><p>${tt(`Tryk på et map, og se dets tier list og combos.`,`Tap a map to see its tier list and combos.`)}</p></header><div class="nubaner">${L.map(x=>mapBrik(D.kort[x.id],lukker(x.slut))).join('')}</div><p class="kilde">${ninjaLink()}</p></section>`:'';
};
/* ---------- ét map ---------- */
const hylder=(L,extra=()=>false)=>'SABCD'.split('').map(t=>{const R=L.filter(x=>x.t===t);return R.length?`<section class="hylde ${t}" aria-label="${t}: ${TIER[t]}"><div class="bogstav"><h3>${t}</h3><p>${TIER[t]}</p></div><div class="rk">${R.map(x=>brik(navn[x.n],pct(x.w),extra(x.n))).join('')}</div></section>`:''}).join('');
const kildeMap=k=>k.a?tt(`Cirka ${tal(k.k)} kampe siden ${dato(D.mapInfo.ninjaFra,false)}, fra Mythic og op i Ranked og fra 700 trofæer og op. ${ninjaLink(k)}`,`About ${tal(k.k)} matches since ${dato(D.mapInfo.ninjaFra,false)}, from Mythic and up in Ranked and from 700 trophies and up. ${ninjaLink(k)}`):`${tal(k.k)} ${tt('kampe siden','matches since')} ${dato(D.mapInfo.fra,false)}${k.r&&k.r<k.k?`${tt(`, og ${tal(k.r)} af dem er Ranked`,`, and ${tal(k.r)} of them are Ranked`)}`:k.r?tt(', alle fra Ranked',', all from Ranked'):''}. ${tt(`Kampene er hentet fra nogle af verdens og Danmarks bedste spillere.`,`The matches come from some of the best players in the world and in Denmark.`)}`;
const kildeCombo=tt('Procenten for to er, hvor tit de vinder på samme hold. Et helt hold er vores beregning ud fra, hvor godt de tre passer sammen to og to. Få kampe er trukket lidt ned mod midten.','The percentage for two is how often they win on the same team. A full team is our own estimate from how well the three work together in pairs. Small numbers of matches are pulled slightly towards the middle.');
function kortside(id){
  const k=D.kort[id];
  if(!k)return fejl(tt('Det map kender vi ikke','We don’t know that map'),tt('Vi har ikke mødt mappet i nogen kampe endnu.','We haven’t seen this map in any matches yet.'),'#/meta',tt('Se meta','See the meta'));
  const m=modeAf(k.m),nu=aaben(k.id),c=comboFra(k);
  return {titel:k.n,lys:m.farve,side:'meta',html:`
  <a class="tilbage" href="${m.ekstra?'#/':`#/meta/${m.slug}/baner`}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5L8 12L15 19"/></svg>${m.ekstra?tt('Forsiden','Home'):tt(`Alle maps i ${m.navn}`,`All maps in ${m.navn}`)}</a>
  <section class="maptop" style="--m:${m.farve}"><div class="bane"><span aria-hidden="true"></span>${billede(`maps/regular/${k.id}.png`)}</div><div><h1>${esc(k.n)}</h1><p class="numode">${m.ikon}${m.navn}</p><p class="under">${nu?tt(`Åbent lige nu. ${lukker(nu.slut)}.`,`Open right now. ${lukker(nu.slut)}.`):tt('Ikke åbent lige nu.','Not open right now.')}</p>
    ${c.d.length?`<h2>${tt(`Bedste combos`,`Best combos`)}</h2><ul class="combo">${c.d.slice(0,4).map(y=>holdKort(y,c)).join('')}</ul>`:''}
    ${k.pro?.[0].length?`<p class="under">${tt('Proerne valgte','The pros picked')} ${k.pro[0].map(link).join(', ')}${k.pro[1].length?`${tt(' og bannede',' and banned')} ${k.pro[1].map(link).join(', ')}`:''} ${tt('her til World Finals','here at World Finals')}.</p>`:''}</div></section>
  <section class="blok"><header><h2>${tt(`Tier list for ${esc(k.n)}`,`Tier list for ${esc(k.n)}`)}</h2></header>${k.l.length?`${hylder(k.l)}<p class="kilde">${tt('Procenten er, hvor tit brawleren','The percentage is how often the brawler')} ${!k.sd?tt('vinder','wins'):k.a?tt('ender foran de andre. 50 % er midten','finishes ahead of the others. 50% is the middle'):tt(`ender i top ${/^solo/.test(k.m)?4:2}. Gennemsnittet er ${tal(k.s)} %`,`finishes in the top ${/^solo/.test(k.m)?4:2}. The average is ${tal(k.s)}%`)}. ${kildeMap(k)}</p>`:`<p class="under">${tt(`Vi har ikke kampe nok fra mappet endnu. Der kommer nye tal flere gange om dagen.`,`We don’t have enough matches from this map yet. New numbers arrive several times a day.`)}${m.ekstra?'':`${tt(` Indtil da kan du bruge <a class="link" href="#/meta/${m.slug}">tier listen for hele ${m.navn}</a>.`,` Until then you can use <a class="link" href="#/meta/${m.slug}">the tier list for all of ${m.navn}</a>.`)}`}</p>`}</section>
  ${c.d.length?`<section class="blok"><header><h2>${tt(`Alle combos</h2>`,`All combos</h2>`)}${c!==k?tt('<p>Fra Duo Showdown på det samme map.</p>','<p>From Duo Showdown on the same map.</p>'):''}</header><div class="combovalg">${combos(c)}</div><p class="kilde">${kildeCombo}</p></section>`:''}`};
}
const STORABE='<img class="storabe" src="img/abe-stor.webp" alt="" width="600" height="960">';
function hjem(){
  const m=mode(valgtMode),k=D.klub,P=D.pro.all,ban=[...P].sort((a,b)=>b.b-a.b)[0],pick=[...P].sort((a,b)=>b.p-a.p)[0],alt=[...P].filter(x=>x.p>=5&&x.w===x.p).sort((a,b)=>b.p-a.p)[0];
  const buff=D.aendr.filter(x=>x.t==='buff').slice(0,4),nerf=D.aendr.filter(x=>x.t==='nerf').slice(0,4);
  return {titel:'Monkey Mind',lys:m.farve,html:`
  <section class="scene">
    <div>
      <h1 id="hh">${tt(`Hvad pusher du i dag?`,`What are you pushing today?`)}</h1>
      <p class="under">${tt(`Vælg en gamemode, og se, hvem der er stærkest på mappet lige nu og på det næste.`,`Choose a game mode and see who is strongest on the current map and on the next one.`)}</p>
      <div class="efter"><a class="knap fuld" href="#/profil">${MIG?tt('Min profil','My profile'):tt('Lav din profil','Make your profile')}</a><a class="knap" href="#/ugens-abe">${tt('Se Ugens abe','See Monkey of the Week')}</a></div>
    </div>
    <div class="skiltplads">${SKILT}${STORABE}</div>
  </section>
  ${MIG?.b.length?`<section class="tildig"><header><h2>${tt(`Det passer til dig lige nu`,`Right for you right now`)}</h2><a class="link" href="#/profil">${tt('Se flere på din profil','See more on your profile')}</a></header>${tilDig(3)}</section>`:''}
  ${X.stopadvarsel()}
  ${kontakter(valgtMode)}
  <div id="mapnu" aria-live="polite">${mapPar(valgtMode)}</div>
  ${loebTeaser()}
  ${baner()}
  <section class="blok"><header><h2>${D.rot.length?tt('Det sker i Brawl Stars','What’s on in Brawl Stars'):tt('Lige nu i Brawl Stars','Right now in Brawl Stars')}</h2><a class="link" href="#/nyt/kalender">${tt(`Se kalenderen`,`See the calendar`)}</a></header>${tidslinje()}</section>
  <section class="blok"><header><h2>${tt(`De seneste ændringer`,`The latest changes`)}</h2><a class="link" href="#/nyt">${tt(`Se alle balance changes`,`See all balance changes`)}</a></header>
    <div class="toside"><div class="tavle"><h3>▲ ${tt(`Blev bedre`,`Got better`)}</h3>${buff.map(aendrRaekke).join('')}</div><div class="tavle n"><h3>▼ ${tt(`Blev dårligere`,`Got worse`)}</h3>${nerf.map(aendrRaekke).join('')}</div></div>
  </section>
  <section class="blok"><header><h2>${tt(`Det valgte proerne til World Finals`,`What the pros picked at World Finals`)}</h2><a class="link" href="#/meta/${m.id==='showdown'?'gem-grab':m.slug}/proer">${tt(`Se alle picks og bans`,`See all picks and bans`)}</a></header>
    <div class="fakta">
      <a class="r${navn[ban.n].rar}" href="${til(navn[ban.n])}">${portraet(navn[ban.n])}<span><strong>${ban.b} bans</strong>${tt(`${esc(ban.n)} blev bannet i ${ban.b} af ${D.pro.total} sæt. Ingen turde lade ham være åben.`,`${esc(ban.n)} was banned in ${ban.b} of ${D.pro.total} sets. Nobody dared to leave him open.`)}</span></a>
      <a class="r${navn[pick.n].rar}" href="${til(navn[pick.n])}">${portraet(navn[pick.n])}<span><strong>${pick.p} picks</strong>${tt(`${esc(pick.n)} var mest valgt af alle, selv om han også blev bannet ${pick.b} gange.`,`${esc(pick.n)} was picked more than anyone, even though he was also banned ${pick.b} times.`)}</span></a>
      <a class="r${navn[alt.n].rar}" href="${til(navn[alt.n])}">${portraet(navn[alt.n])}<span><strong>${tt(`${alt.w} af ${alt.p} vundet`,`${alt.w} of ${alt.p} won`)}</strong>${tt(`${esc(alt.n)} vandt hver eneste gang, et hold valgte ham.`,`${esc(alt.n)} won every single time a team picked him.`)}</span></a>
    </div>
  </section>
  <section class="blok"><div class="klubfelt"><img src="img/logo.svg" alt="" width="220" height="220" loading="lazy"><div><h2>${tt(`Kom med i Monkey Mind`,`Join Monkey Mind`)}</h2><p>${tt(`${tal(k.trofaeer)} trofæer og ${k.medlemmer.length} af 30 medlemmer. Klubben er åben for alle med mindst ${tal(k.krav)} trofæer, og Mega Pig bliver fyldt hver gang.`,`${tal(k.trofaeer)} trophies and ${k.medlemmer.length} of 30 members. The club is open to everyone with at least ${tal(k.krav)} trophies, and the Mega Pig is filled every time.`)}</p><div class="efter"><a class="knap" href="#/klub">${tt(`Se klubben`,`See the club`)}</a>${k.discord?`<a class="link" href="https://discord.gg/${k.discord}" rel="noopener">${tt(`Åbn vores Discord`,`Open our Discord`)}</a>`:`<a class="link" href="#/push">${tt(`Lær at pushe først`,`Learn to push first`)}</a>`}</div></div></div></section>`,
  efter(){
    const h=$('#hh');
    if(matchMedia('(hover:hover)').matches&&!roligt.matches)$('.scene').addEventListener('pointermove',e=>h.style.setProperty('--tilt',((e.clientX/innerWidth-.5)*-26).toFixed(1)));
    try{if(!sessionStorage.getItem('mm_taendt')){sessionStorage.setItem('mm_taendt','1');$('.scene .skilt').classList.add('taend')}}catch{}
  },
  mode(id){valgtMode=id;gem('mode',id);lys(mode(id).farve);$('#mapnu').innerHTML=mapPar(id);$$('.kontakter button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===id))}};
}

/* ---------- meta ---------- */
const FORAN=['Tank','Assassin'],MIDT=['Controller','Support','Artillery'],BAG=['Marksman','Damage Dealer'];
function meta(s,f){
  const m=modeSlug(s)||mode(valgtMode),sd=m.id==='showdown',L=D.meta.modes[m.id];
  valgtMode=m.id;gem('mode',m.id);
  const liste=[['tier','Tier list'],['combos','Combos'],['baner','Maps'],...(sd?[]:[['proer','World Finals']]),['raad','Tips']];
  const fane=liste.some(x=>x[0]===f)?f:'tier';
  const pro=D.pro.modes[m.id]||[],top=new Set(pro.slice(0,6).map(x=>x.n));
  let panel='';
  if(fane==='tier'){
    const med=new Set(L.map(x=>x.n)),uden=D.brawlers.filter(b=>!med.has(b.name));
    panel=`${sd?'':`<p class="noegle"><span><span class="pro">PRO</span> ${tt(`en af de seks, proerne oftest valgte eller bannede til World Finals 2026. Står den lavt på listen, er den nok svær at bruge uden et fast hold.`,`one of the six the pros picked or banned the most at World Finals 2026. If it is low on the list, it is probably hard to use without a regular team.`)}</span></p>`}
    ${hylder(L,n=>top.has(n))}
    ${uden.length?`<details class="rest"><summary>${tt(`${uden.length} brawlers har for få kampe til en plads`,`${uden.length} brawlers have too few matches for a spot`)}</summary><p>${uden.map(b=>link(b.name)).join(', ')}.</p></details>`:''}
    <details class="rest"><summary>${tt(`Hvad betyder tallene?`,`What do the numbers mean?`)}</summary><p>${sd?tt(`Procenten er, hvor tit brawleren ender i top 4 i Solo Showdown. Gennemsnittet er ${tal(D.sdSnit)} %. S ligger mindst 6,6 point over gennemsnittet, A mindst 3,1, B er omkring det, C er lidt under, og resten er D.`,`The percentage is how often the brawler finishes in the top 4 in Solo Showdown. The average is ${tal(D.sdSnit)}%. S is at least 6.6 points above average, A at least 3.1, B is around it, C is slightly below, and the rest are D.`):tt(`Procenten er, hvor tit brawleren vinder i Ranked. 50 % er helt i midten. Brawlers med få kampe er trukket lidt tilbage mod 50 %, så en heldig dag ikke giver et S. S er 52,4 % og op, A er 50,4 %, B er 48,6 %, C er 46,4 %, og resten er D.`,`The percentage is how often the brawler wins in Ranked. 50% is right in the middle. Brawlers with few matches are pulled slightly towards 50%, so one lucky day doesn’t give an S. S is 52.4% and up, A is 50.4%, B is 48.6%, C is 46.4%, and the rest are D.`)}${tt(` En høj procent betyder ikke, at brawleren er let. Den siger kun, at de, der kan spille den, vinder.`,` A high percentage doesn’t mean the brawler is easy. It only says that the people who can play it win.`)}</p></details>
    <p class="kilde">${datoLinje(sd?'sd':'r')} ${sd?kildeSd():kildeRanked()}</p>`;
  }else if(fane==='proer'){
    const n=D.pro.sets[m.id],max=Math.max(...pro.map(x=>x.p+x.b));
    panel=`<p class="under">${tt(`I ${m.navn} blev der spillet ${n} sæt til World Finals i Tokyo i november 2026. Jo længere linje, jo mere respekt havde proerne for brawleren.`,`In ${m.navn}, ${n} sets were played at World Finals in Tokyo in November 2026. The longer the line, the more respect the pros had for the brawler.`)}</p>
    <p class="noegle"><span><i class="v">${tt(`</i>Valgt<`,`</i>Picked<`)}/span><span><i class="b">${tt(`</i>Bannet<`,`</i>Banned<`)}/span></p>
    <ol class="proliste">${pro.slice(0,16).map(x=>`<li>${foto(navn[x.n])}<span>${link(x.n)}</span><span class="stolpe" aria-hidden="true">${x.p?`<i class="v" style="width:${x.p/max*100}%"></i>`:''}${x.b?`<i class="b" style="width:${x.b/max*100}%"></i>`:''}</span><span class="tal">${x.p?`${tt(`<strong>${x.p}</strong> valgt, ${x.w} vundet`,`<strong>${x.p}</strong> picked, ${x.w} won`)}`:tt('aldrig valgt','never picked')}<br>${tt(`<strong>${x.b}</strong> bannet`,`<strong>${x.b}</strong> banned`)}</span></li>`).join('')}</ol>
    <p class="kilde">${tt(`Kilde: brawlstats.org, alle 24 kampe og ${D.pro.total} sæt fra 20. til 22. november 2026. Natus Vincere vandt 4-3 over FUT Esports.`,`Source: brawlstats.org, all 24 matches and ${D.pro.total} sets from 20 to 22 November 2026. Natus Vincere beat FUT Esports 4-3.`)}</p>`;
  }else if(fane==='combos'){
    const T=sd?['duoShowdown','trioShowdown']:[m.id],C=T.map(x=>D.modeCombo[x]).filter(x=>x?.d.length);
    panel=C.length?C.map(x=>`${sd?`<h2 class="comboh">${modeAf(x.m).navn}</h2>`:''}<div class="combovalg">${combos(x)}</div>`).join('')+`<p class="kilde">${kildeCombo} ${kildeMap(C[0])}</p><p class="under">${tt(`Vil du se combos til ét map? <a class="link" href="#/meta/${m.slug}/baner">Vælg det her</a>.`,`Want combos for one map? <a class="link" href="#/meta/${m.slug}/baner">Choose it here</a>.`)}</p>`:`<p class="tom">${tt(`Vi samler stadig kampe til combos i ${m.navn}. Kig forbi igen lidt senere.`,`We are still collecting matches for combos in ${m.navn}. Check back a bit later.`)}</p>`;
  }else if(fane==='baner'){
    const K=kortI(m.id).sort((x,y)=>!!aaben(y.id)-!!aaben(x.id)||x.n.localeCompare(y.n,'da'));
    panel=K.length?`<div class="nubaner">${K.map(k=>mapBrik(k,aaben(k.id)?tt('Åbent lige nu','Open right now'):k.k?tt(`${tal(k.k)} kampe`,`${tal(k.k)} matches`):'')).join('')}</div><p class="kilde">${tt(`Der kommer selv flere maps på listen, når de bliver spillet.`,`More maps show up on the list by themselves when they are played.`)} ${ninjaLink()}</p>`:`<p class="tom">${tt(`Vi har ikke mødt nogen maps i ${m.navn} endnu.`,`We haven’t seen any maps in ${m.navn} yet.`)}</p>`;
  }else{
    const find=k=>L.find(x=>k.includes(navn[x.n].cls)),H=[[tt('Forrest','In front'),find(FORAN)],[tt('I midten','In the middle'),find(MIDT)],[tt('Bagerst','At the back'),find(BAG)]];
    panel=`<ol class="trin tre">${m.raad.map(r=>`<li><p>${r}</p></li>`).join('')}</ol>
    ${sd?`<section class="blok"><header><h2>${tt(`Fire stærke valg`,`Four strong picks`)}</h2><p>${tt(`De fire, der oftest ender i top 4.`,`The four that finish in the top 4 most often.`)}</p></header><div class="rk fri">${L.slice(0,4).map(x=>brik(navn[x.n],pct(x.w))).join('')}</div></section>`
    :`<section class="blok"><header><h2>${tt(`Et hold, der passer sammen`,`A team that works together`)}</h2><p>${tt(`Vores forslag: den bedste i hver rolle lige nu. Skift ud efter, hvad fjenden vælger.`,`Our suggestion: the best in each role right now. Swap depending on what the enemy picks.`)}</p></header><div class="podie hold">${H.map(([r,x])=>{const b=navn[x.n];return `<a class="r${b.rar}" href="${til(b)}"><span class="ptekst"><b>${esc(b.name)}</b><span>${r}, ${esc(b.cls)}, ${tt('vinder','wins')} <strong>${pct(x.w)}</strong></span></span>${portraet(b)}</a>`}).join('')}</div></section>`}`;
  }
  return {titel:m.navn,lys:m.farve,side:'meta',html:`
  ${kontakter(m.id)}
  ${fane==='tier'?`<div id="mapnu">${mapPar(m.id)}</div>`:''}
  <header class="metatop"><h1>${tt(`Bedst i ${m.navn}</h1>`,`Best in ${m.navn}</h1>`)}<p class="under">${m.maal}</p></header>
  ${faner(liste,fane,m.navn)}
  <div id="panel" role="tabpanel" aria-labelledby="fane-${fane}">${panel}</div>`,
  mode(id){const nm=mode(id);location.hash=`#/meta/${nm.slug}${fane!=='tier'&&!(id==='showdown'&&fane==='proer')?'/'+fane:''}`},
  fane(id){location.hash=`#/meta/${m.slug}${id==='tier'?'':'/'+id}`}};
}

/* ---------- alle brawlers ---------- */
const F={q:'',cls:'',rar:'',sort:'navn'};
const soegbar=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
function brawlers(){
  const gitter=()=>{
    const q=soegbar(F.q);
    let L=D.brawlers.filter(b=>(!q||soegbar(b.name).includes(q))&&(!F.cls||b.cls===F.cls)&&(!F.rar||b.rar===+F.rar));
    L=[...L].sort(F.sort==='navn'?(a,b)=>a.name.localeCompare(b.name,'da'):F.sort==='ny'?(a,b)=>b.id-a.id:F.sort==='sjaelden'?(a,b)=>b.rar-a.rar||a.name.localeCompare(b.name,'da'):(a,b)=>(b.snit??0)-(a.snit??0));
    $('#antal').textContent=L.length===1?'1 brawler':`${L.length} brawlers`;
    $('#gitter').innerHTML=L.length?L.map(b=>brik(b,F.sort==='bedst'?(b.snit?pct(b.snit):tt('For få kampe','Too few matches')):b.cls)).join(''):'';
    $('#ingen').hidden=!!L.length;
  };
  const vaelg=(id,t,o)=>`<label class="valg"><span class="usynlig">${t}</span><select id="${id}">${o.map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select></label>`;
  return {titel:tt('Alle brawlers','All brawlers'),lys:'#ffc93c',side:'brawlers',html:`
  ${tt(`<h1>Alle brawlers</h1>`,`<h1>All brawlers</h1>`)}
  <p class="under">${tt(`Tryk på en brawler og læs, hvordan den virker, hvor den er god, og hvad der er ændret.`,`Tap a brawler to read how it works, where it is good and what has changed.`)}</p>
  <form class="filter" role="search">
    <label class="soeg"><span class="usynlig">${tt(`Søg efter en brawler`,`Search for a brawler`)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13ZM15.5 15.5L20.5 20.5"/></svg><input id="q" type="search" placeholder="${tt(`Søg, for eksempel Edgar`,`Search, for example Edgar`)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></label>
    <div class="valgpar">${vaelg('rar',tt('Sjældenhed','Rarity'),[['',tt('Alle sjældenheder','All rarities')],...SJAELDEN.slice(1).map((n,i)=>[i+1,n])])}${vaelg('sort',tt('Rækkefølge','Order'),[['navn',tt('A til Å','A to Z')],['bedst',tt('Stærkest i Ranked','Strongest in Ranked')],['ny',tt('Nyeste først','Newest first')],['sjaelden',tt('Mest sjældne først','Rarest first')]])}</div>
    <div class="chips" role="group" aria-label="${tt(`Klasse`,`Class`)}"><button type="button" data-cls="">${tt(`Alle klasser`,`All classes`)}</button>${Object.keys(KLASSER).map(k=>`<button type="button" data-cls="${k}">${k}</button>`).join('')}</div>
  </form>
  <p class="antal" id="antal" role="status"></p>
  <div class="gitter" id="gitter"></div>
  <div class="tom" id="ingen" hidden><p>${tt(`Ingen brawlers passer til det, du har valgt.`,`No brawlers match what you chose.`)}</p><button type="button" class="knap" id="ryd">${tt(`Vis alle brawlers`,`Show all brawlers`)}</button></div>`,
  efter(){
    const chips=()=>$$('[data-cls]').forEach(c=>c.setAttribute('aria-pressed',c.dataset.cls===F.cls));
    const saet=()=>{$('#q').value=F.q;$('#rar').value=F.rar;$('#sort').value=F.sort;chips();gitter()};
    $('.filter').addEventListener('submit',e=>{e.preventDefault();$('#q').blur()});
    $('#q').addEventListener('input',e=>{F.q=e.target.value;gitter()});
    $('#rar').addEventListener('change',e=>{F.rar=e.target.value;gitter()});
    $('#sort').addEventListener('change',e=>{F.sort=e.target.value;gitter()});
    $('.chips').addEventListener('click',e=>{const c=e.target.closest('[data-cls]');if(c){F.cls=c.dataset.cls;chips();gitter()}});
    $('#ryd').addEventListener('click',()=>{Object.assign(F,{q:'',cls:'',rar:''});saet();$('#q').focus()});
    saet();
  }};
}

/* ---------- én brawler ---------- */
let evner=null,skade=null;
const bedsteMaps=b=>{
  const L=Object.values(D.kort).map(k=>({k,y:k.l.length>=5&&k.l.find(y=>y.n===b.name&&y.g>=25)})).filter(x=>x.y).map(x=>({...x,d:x.y.w-(x.k.sd&&!x.k.a?x.k.s:50),nu:aaben(x.k.id)})).sort((a,c)=>c.d-a.d),aabne=L.filter(x=>x.nu&&x.d>0).slice(0,1),V=[...aabne,...L.filter(x=>!aabne.includes(x))].slice(0,4);
  return V.length>1?`<section class="blok"><header><h2>${tt(`Bedste maps til ${esc(b.name)}`,`Best maps for ${esc(b.name)}`)}</h2></header><div class="nubaner">${V.map(x=>mapBrik(x.k,`<strong>${pct(x.y.w)}</strong>${x.nu?tt(', åbent lige nu',', open right now'):''}`)).join('')}</div></section>`:'';
};
function brawler(s){
  const b=slug[s];
  if(!b)return fejl(tt('Den brawler findes ikke','That brawler doesn’t exist'),tt(`Vi kender ikke nogen, der hedder "${esc(s)}". Søg efter den på listen i stedet.`,`We don’t know anyone called "${esc(s)}". Search for it on the list instead.`),'#/brawlers',tt('Se alle brawlers','See all brawlers'));
  const n=esc(b.name),i=D.brawlers.indexOf(b),L=[...D.brawlers].sort((a,c)=>a.name.localeCompare(c.name,'da')),j=L.indexOf(b),foer=L[(j-1+L.length)%L.length],naest=L[(j+1)%L.length];
  const K=KLASSER[b.cls],P=D.pro.all.find(x=>x.n===b.name),Z=D.aendr.filter(x=>x.b===b.name);
  const maaler=MODES.map(m=>{
    const x=b.m?.[m.id],sd=m.id==='showdown';
    const nv=`${m.ikon}<a href="#/meta/${m.slug}">${m.navn}</a>`;
    if(!x)return `<li style="--m:${m.farve}">${nv}<span class="faa">${tt(`For få kampe til et tal`,`Too few matches for a number`)}</span></li>`;
    const a=(x.w-(sd?D.sdSnit:50))/15*50;
    return `<li style="--m:${m.farve}">${nv}<span class="spor" aria-hidden="true"><i class="${a>=0?'plus':'minus'}" style="width:${Math.min(50,Math.abs(a)).toFixed(1)}%"></i></span><span class="ptal">${pct(x.w)}<small>${tt(`nr. ${x.plads} af ${D.meta.modes[m.id].length}`,`no. ${x.plads} of ${D.meta.modes[m.id].length}`)}</small></span><span class="t" title="${TIER[x.t]}">${x.t}</span></li>`;
  }).join('');
  const bedst=MODES.filter(m=>b.m?.[m.id]).sort((x,y)=>b.m[x.id].plads/D.meta.modes[x.id].length-b.m[y.id].plads/D.meta.modes[y.id].length)[0];
  return {titel:b.name,lys:RFARVE[b.rar],side:'brawlers',html:`
  <a class="tilbage" href="#/brawlers"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5L8 12L15 19"/></svg>${tt(`Alle brawlers`,`All brawlers`)}</a>
  <section class="scenekort r${b.rar}">
    ${portraet(b)}
    <div class="stekst"><h1>${n}</h1><div class="maerker"><span class="rf">${SJAELDEN[b.rar]}</span><span>${esc(b.cls)}</span>${bedst?`<span>${tt(`Bedst i ${bedst.navn}`,`Best in ${bedst.navn}`)}</span>`:''}</div>${b.x?`<p class="kort-tekst">${esc(b.x)}</p>`:''}${min(b)?`<p class="din">${tt('Din','Yours')}: ${min(b).pw?`Power ${min(b).pw}, `:''}${tal(min(b).t)} ${tt('trofæer','trophies')}. <button type="button" class="link" data-regn="${min(b).t}">${tt('Regn dit push ud','Work out your push')}</button></p>`:''}
      <div class="power" role="group" aria-label="${tt(`Vælg power`,`Choose power`)}"><p>Power <output id="pw">11</output></p><div>${Array.from({length:11},(_,i)=>`<button type="button" data-pw="${i+1}" aria-pressed="${i===10}" aria-label="Power ${i+1}">${i+1}</button>`).join('')}</div></div></div>
  </section>
  <section class="kortbund r${b.rar}" aria-label="${tt(`Skade og evner`,`Damage and abilities`)}">
    <div class="liv"><h2 id="livt">${tt(`Liv`,`Health`)}</h2><div id="t-hp"></div></div>
    <div class="toside"><div><h2>${tt(`Angreb`,`Attack`)}</h2><p>${esc(b.a)}</p><div id="t-a"></div></div><div><h2>Super</h2><p>${esc(b.s)}</p><div id="t-s"></div></div></div>
    <div id="evner"><p class="under">${tt(`Henter evner …`,`Loading abilities …`)}</p></div>
    <p class="kilde" id="skadekilde"></p>
  </section>
  <section class="blok"><div class="toside"><div><h2>${tt(`Sådan bruger du ${n}`,`How to use ${n}`)}</h2><p class="tip">${esc(b.tip)}</p></div>
    <div><h2>${esc(b.cls)}</h2><p class="under">${K[0]}</p><dl class="mod"><div><dt class="op">${tt(`Ofte god mod`,`Often good against`)}</dt><dd>${K[1]}</dd></div><div><dt class="ned">${tt(`Pas på`,`Watch out for`)}</dt><dd>${K[2]}</dd></div></dl><p class="kilde">${tt(`Gælder for klassen som helhed. Der er altid undtagelser.`,`This goes for the class as a whole. There are always exceptions.`)}</p></div></div></section>
  ${bedsteMaps(b)}
  <section class="blok"><header><h2>${tt(`Så god er ${n} i hver gamemode`,`How good ${n} is in each game mode`)}</h2><p>${tt(`Stregen i midten er 50 % sejre. Til højre for den vinder ${n} mere end halvdelen. I Showdown er midten gennemsnittet, ${tal(D.sdSnit)} % i top 4.`,`The line in the middle is 50% wins. To the right of it, ${n} wins more than half. In Showdown the middle is the average, ${tal(D.sdSnit)}% in the top 4.`)}</p></header><ul class="maaler">${maaler}</ul><p class="kilde">${datoLinje()} ${D.meta.egne?kildeRanked():tt('Ranked fra Brawl Lab, Solo Showdown fra BrawlMetrics.','Ranked from Brawl Lab, Solo Showdown from BrawlMetrics.')}</p></section>
  <section class="blok"><header>${tt(`<h2>Til World Finals 2026`,`<h2>At World Finals 2026`)}</h2></header>${P?`<div class="traek tal3"><div><strong>${P.p}</strong><span>${P.p===1?tt('gang valgt','time picked'):tt('gange valgt','times picked')}</span></div><div><strong>${P.b}</strong><span>${P.b===1?tt('gang bannet','time banned'):tt('gange bannet','times banned')}</span></div><div><strong>${P.p?`${tt(`${P.w} af ${P.p}`,`${P.w} of ${P.p}`)}`:tt('Ingen','No')}</strong><span>${P.p?tt('sæt vundet med ','sets won with ')+n:tt('hold endte med at spille ','team ended up playing ')+n}</span></div></div>`:`<p class="under">${tt(`Ingen hold valgte eller bannede ${n} i de ${D.pro.total} sæt.`,`No team picked or banned ${n} in the ${D.pro.total} sets.`)}</p>`}</section>
  <section class="blok"><header>${tt(`<h2>Seneste ændringer`,`<h2>Latest changes`)}</h2></header>${Z.length?`<div class="zliste">${Z.map(x=>`<article><h3>${dato(x.dato)} ${maerke(x.t)}</h3><ul>${x.l.map(vaerdi).join('')}</ul></article>`).join('')}</div>`:`<p class="under">${tt(`${n} er ikke blevet ændret i en balance change siden ${dato(D.nyt.balance.at(-1).dato)}.`,`${n} hasn’t been changed in a balance change since ${dato(D.nyt.balance.at(-1).dato)}.`)}</p>`}</section>
  <nav class="videre" aria-label="${tt(`Flere brawlers`,`More brawlers`)}"><a href="${til(foer)}">${foto(foer)}<span>${tt(`Forrige`,`Previous`)}<b>${esc(foer.name)}</b></span></a><a href="${til(naest)}"><span>${tt(`Næste`,`Next`)}<b>${esc(naest.name)}</b></span>${foto(naest)}</a></nav>`,
  async efter(){
    // er billedet bredere end pladsen, bliver kanten tonet ud i stedet for skåret af
    const im=$('.scenekort img'),klip=()=>im.classList.toggle('klip',im.naturalWidth/im.naturalHeight*im.parentNode.clientHeight>im.parentNode.clientWidth+2);
    if(im)im.complete&&im.naturalWidth?klip():im.addEventListener('load',klip);
    const bund=$('.kortbund'),boks=$('#evner');
    try{[evner,skade]=await Promise.all([evner??hentJson('evner'),skade??live('skade')]);if(D.da)for(const[i,L]of Object.entries(evner))L.forEach((e,n)=>e.d=D.da[i]?.e[n]||e.d)}catch{if(boks.isConnected)boks.innerHTML=`<p class="under">${tt(`Evnerne kunne ikke hentes. Tjek din forbindelse, og åbn siden igen.`,`The abilities couldn’t be loaded. Check your connection and open the page again.`)}</p>`;return}
    if(!boks.isConnected)return;
    const T=skade?.[b.id],flad=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'');
    // tallene i filen er for Power 1, og hver power giver 10 % mere
    const v=x=>`<b data-v="${x}"></b>`,raekker=L=>L?.length?`<ul class="stal">${L.map(([t,x,n,e])=>`<li><span>${esc(EN?E.skadeEn(t):t)}${n?`<small>${n} ${esc(EN?E.EN_FLERTAL[e]||e:e)}${tt(`, ${v(x*n)} hvis alle rammer`,`, ${v(x*n)} if they all hit`)}</small>`:''}</span>${v(x)}</li>`).join('')}</ul>`:'';
    if(T){$('#t-hp').innerHTML=v(T.hp);if(T.hpt)$('#livt').textContent=EN?E.skadeEn(T.hpt):T.hpt;$('#t-a').innerHTML=raekker(T.a);$('#t-s').innerHTML=raekker(T.s);$('#skadekilde').innerHTML=`${tt('Skade, liv og healing er fra','Damage, health and healing are from')} <a href="https://brawlstars.fandom.com/wiki/${encodeURIComponent(b.name.replace(/ /g,'_'))}" rel="noopener">Brawl Stars Wiki</a>${tt(', uden gears og Hypercharge.',', without gears and Hypercharge.')}`}
    else $('.liv').hidden=true;
    const blok=(t,ov,sti,fra)=>{const L=evner[b.id].filter(e=>e.t===t);return `<div data-laas="${fra}"><h2>${ov}</h2><p class="laas">${tt(`Låses op ved Power ${fra}`,`Unlocks at Power ${fra}`)}</p><ul class="evner">${L.map((e,i)=>`<li class="${t}"><span class="ik"><span aria-hidden="true">${i+1}</span>${e.i?billede(`${sti}/${e.i}.png`):''}</span><div><b>${esc(e.n)}</b><p>${esc(e.d)}</p>${raekker(T?.[t==='g'?'g':'p'][flad(e.n)])}</div></li>`).join('')}</ul></div>`};
    boks.innerHTML=`<div class="toside">${blok('g','Gadgets','gadgets/regular',7)}${blok('s','Star powers','star-powers/regular',9)}</div>`;
    const vis=()=>{
      const p=+$('[data-pw][aria-pressed=true]').dataset.pw;$('#pw').textContent=p;
      $$('[data-v]',bund).forEach(x=>x.textContent=tal(Math.round(x.dataset.v*(1+(p-1)/10))));
      $$('[data-laas]',bund).forEach(x=>x.classList.toggle('laast',p<x.dataset.laas));
    };
    $('.power').addEventListener('click',e=>{const k=e.target.closest('[data-pw]');if(k){$$('[data-pw]').forEach(x=>x.setAttribute('aria-pressed',x===k));vis()}});
    vis();
  }};
}

/* ---------- push ---------- */
const tilTo=x=>EN?x.replace(' til ',' to '):x;
const T={t:+(hent('t')||740),p:+(hent('p')||58),s:hent('s')!=='0'};
function push(){
  if(!(T.t>=0&&T.t<=3400))T.t=740;if(!(T.p>=35&&T.p<=80))T.p=58;
  const bedste3=[...D.brawlers].filter(b=>b.snit).sort((a,b)=>b.snit-a.snit).slice(0,8),bedsteSd=D.meta.modes.showdown.slice(0,8);
  return {titel:'Push',lys:'#ff9838',side:'push',html:`
  <h1>${tt(`Push uden at spilde din tid`,`Push without wasting your time`)}</h1>
  <p class="under">${tt(`Stil de to skydere på din brawler. Så regner vi ud, hvor mange kampe der er til næste Prestige, og hvad du bør spille.`,`Set the two sliders for your brawler. We work out how many matches are left to the next Prestige, and what you should play.`)}</p>
  <section class="plan">
    <form id="plan">
      ${MIG?.b.length?`<label class="valg minb"><span>${tt('Vælg en af dine brawlers','Choose one of your brawlers')}</span><select id="sb"><option value="">${tt('Ingen valgt','None chosen')}</option>${MIG.b.map(x=>`<option value="${x.t}">${esc(x.b.name)}, ${tal(x.t)}</option>`).join('')}</select></label>`:''}
      <label class="skyder"><span>${tt(`Trofæer på brawleren `,`Trophies on the brawler `)}<output id="ot" for="st"></output></span><input id="st" type="range" min="0" max="3400" step="20" value="${T.t}"></label>
      <label class="skyder"><span>${tt(`Så tit vinder du `,`How often you win `)}<output id="op" for="sp"></output></span><input id="sp" type="range" min="35" max="80" step="1" value="${T.p}"><small>${tt(`Kender du den ikke, så sæt den på 50 %.`,`If you don’t know it, set it to 50%.`)}</small></label>
      <label class="taend-knap"><input id="ss" type="checkbox" ${T.s?'checked':''}><span>${tt(`Jeg bliver på samme brawler, så min win streak tæller med`,`I stay on the same brawler, so my win streak counts`)}</span></label>
    </form>
    <div class="facit" id="facit" aria-live="polite"></div>
  </section>
  <section class="blok"><header><h2>${tt(`Fire regler, der sparer trofæer`,`Four rules that save trophies`)}</h2></header>
    <ol class="regler">
      <li><h3>${tt(`Bliv på samme brawler, mens du vinder`,`Stay on the same brawler while you are winning`)}</h3><p>${tt(`Under 2.000 trofæer giver hver sejr i træk 1 trofæ mere, op til 10 ekstra. Skifter du brawler, starter du forfra.`,`Below 2,000 trophies, each win in a row gives 1 more trophy, up to 10 extra. If you switch brawler, you start over.`)}</p></li>
      <li><h3>${tt(`Stop efter to nederlag i træk over 2.000`,`Above 2,000, stop after two losses in a row`)}</h3><p>${tt(`Her mister du 10 for et nederlag og får højst 8 for en sejr. Fem nederlag koster mere end seks sejre.`,`Here you lose 10 for a loss and get 8 at most for a win. Five losses cost more than six wins give.`)}</p></li>
      <li><h3>${tt(`Vælg brawler efter banen`,`Choose your brawler for the map`)}</h3><p>${tt(`Åbne baner er til dem, der skyder langt. Baner med mange vægge er til Artillery og Assassins. Passer banen ikke, så vent på den næste.`,`Open maps are for those who shoot far. Maps with lots of walls are for Artillery and Assassins. If the map doesn’t suit you, wait for the next one.`)}</p></li>
      <li><h3>${tt(`Push med to faste venner`,`Push with two regular friends`)}</h3><p>${tt(`I 3v3 vinder et hold, der snakker sammen, mere end tre fremmede. Mangler du nogen, så find dem i <a class="link" href="#/klub">klubben</a>.`,`In 3v3, a team that talks wins more than three strangers. If you need someone, find them in <a class="link" href="#/klub">the club</a>.`)}</p></li>
    </ol>
  </section>
  <section class="blok"><header><h2>${tt(`Bedst at pushe med`,`Best to push with`)}</h2></header>
    <div class="toside"><div><h3>${tt(`Op til 2.500: 3v3 med dit hold`,`Up to 2,500: 3v3 with your team`)}</h3><p class="under lille">${tt(`Højeste gennemsnit på tværs af de seks 3v3-modes.`,`Highest average across the six 3v3 modes.`)}</p><div class="rk fire">${bedste3.map(b=>brik(b,pct(b.snit))).join('')}</div></div>
    <div><h3>${tt(`Over 2.500: Solo Showdown`,`Above 2,500: Solo Showdown`)}</h3><p class="under lille">${tt(`De brawlers, der oftest ender i top 4.`,`The brawlers that finish in the top 4 most often.`)}</p><div class="rk fire">${bedsteSd.map(x=>brik(navn[x.n],pct(x.w))).join('')}</div></div></div>
  </section>
  <section class="blok"><header><h2>${tt(`Hvad en kamp er værd`,`What a match is worth`)}</h2><p>${tt(`Trofæer du får og mister på én brawler. Rækken, du er i nu, er tændt. "Skal vinde" er, hvor tit du skal vinde for ikke at falde.`,`Trophies you gain and lose on one brawler. The row you are in now is lit up. “Must win” is how often you have to win to avoid dropping.`)}</p></header>
    <div class="rul" tabindex="0" role="region" aria-label="${tt(`Tabel over trofæer pr. kamp`,`Table of trophies per match`)}"><table class="tabel"><thead><tr><td></td><th scope="colgroup" colspan="3">3v3</th><th scope="colgroup" colspan="3">Solo Showdown</th></tr><tr><th scope="col">${tt(`Fra`,`From`)}</th><th scope="col">${tt(`Vundet`,`Won`)}</th><th scope="col">${tt(`Tabt`,`Lost`)}</th><th scope="col">${tt(`Skal vinde`,`Must win`)}</th><th scope="col">${tt(`Nr. 1`,`1st`)}</th><th scope="col">${tt(`Nr. 4`,`4th`)}</th><th scope="col">${tt(`Nr. 10`,`10th`)}</th></tr></thead><tbody>${TABEL.map(r=>`<tr data-fra="${r.fra}" data-til="${r.til}"><td>${tal(r.fra)}</td><td class="op">${r.v}</td><td class="ned">${tilTo(r.l)}</td><td>${r.fra<2000?(r.fra<1000?tt('0-29 %','0-29%'):tt('33-50 %','33-50%')):pct(nulpunkt(r.fra)*100)}</td>${r.s?r.s.map(x=>`<td>${tilTo(x)}</td>`).join(''):`<td colspan="3">${tt(`Vi har ingen sikre tal her`,`We have no reliable numbers here`)}</td>`}</tr>`).join('')}</tbody></table></div>
    <p class="kilde">${tt(`Hver 1.000 trofæer er et Prestige, og du kan ikke falde under det igen. Trofæer bliver ikke nulstillet ved sæsonskift. Kilde: Brawl Stars Wiki, tjekket i december 2026.`,`Every 1,000 trophies is a Prestige, and you can’t drop below it again. Trophies are not reset between seasons. Source: Brawl Stars Wiki, checked in December 2026.`)}</p>
  </section>
  <section class="blok"><header><h2>${tt(`Ranked kort fortalt`,`Ranked in short`)}</h2></header>
    <div class="traek"><div><strong>${tal(5000)}</strong><span>${tt(`trofæer i alt, før Ranked åbner`,`trophies in total before Ranked opens`)}</span></div><div><strong>Power 11</strong><span>${tt(`skal brawleren være, uanset hvilket rank du har`,`is what the brawler must be, whatever your rank`)}</span></div><div><strong>12</strong><span>${tt(`brawlers på Power 11 fra Diamond og op`,`brawlers at Power 11 from Diamond and up`)}</span></div><div><strong>6</strong><span>${tt(`gratis brawlers på højeste niveau hver sæson`,`free maxed brawlers every season`)}</span></div><div><strong>2 ranks</strong><span>${tt(`falder du, når en ny sæson starter`,`is how far you drop when a new season starts`)}</span></div></div>
    <p class="kilde">${tt(`En sejr på 2-0 giver ekstra point, og et nederlag på 1-2 koster mindre. Fra Masters kan du ikke spille på hold.`,`A 2-0 win gives extra points, and a 1-2 loss costs less. From Masters you can’t play as a team.`)}</p>
  </section>`,
  efter(){
    const st=$('#st'),sp=$('#sp'),ss=$('#ss');
    const vis=()=>{
      T.t=+st.value;T.p=+sp.value;T.s=ss.checked;gem('t',T.t);gem('p',T.p);gem('s',T.s?1:0);
      const{t,s}=T,p=T.p/100,maal=(Math.floor(t/1000)+1)*1000,n=kampe(t,maal,p,s),g=gevinst(t,p,s),tag=loft(p,s),nul=nulpunkt(t);
      $('#ot').textContent=tal(t);$('#op').textContent=T.p+PC;
      st.style.setProperty('--f',t/34+'%');sp.style.setProperty('--f',(T.p-35)/45*100+'%');
      const timer=n/20,tid=timer<1?tt(`${Math.max(5,Math.round(timer*12)*5)} minutter`,`${Math.max(5,Math.round(timer*12)*5)} minutes`):timer<10?tt(`${tal(Math.round(timer*2)/2,Math.round(timer*2)%2?1:0)} timer`,`${tal(Math.round(timer*2)/2,Math.round(timer*2)%2?1:0)} hours`):tt(`${tal(Math.round(timer))} timer`,`${tal(Math.round(timer))} hours`);
      const top=4000,pr=[0,1000,2000,3000];
      const hvad=t<2000?[tt('3v3 med to venner','3v3 with two friends'),s?tt('Du får 10 trofæer for en sejr, og din win streak lægger mere oveni.','You get 10 trophies for a win, and your win streak adds more on top.'):tt('Du får 10 trofæer for en sejr. Bliver du på samme brawler, lægger din win streak mere oveni.','You get 10 trophies for a win. If you stay on the same brawler, your win streak adds more on top.')]:t<2500?[tt('3v3 med et fast hold','3v3 with a regular team'),tt('En sejr giver nu 8, og et nederlag koster 10. Har du ikke et hold, er Solo Showdown bedre.','A win now gives 8, and a loss costs 10. If you don’t have a team, Solo Showdown is better.')]:['Solo Showdown',tt(`3v3 giver kun ${trin(t)[1]} for en sejr, men koster ${trin(t)[2]}. I Solo Showdown er en plads i top 4 nok til ikke at falde.`,`3v3 only gives ${trin(t)[1]} for a win, but a loss costs ${trin(t)[2]}. In Solo Showdown a top 4 finish is enough to avoid dropping.`)];
      if(t>=3100)hvad[1]=tt(`3v3 giver kun 1 trofæ for en sejr, men koster ${trin(t)[2]}. I Solo Showdown mister du kun 1 som nummer 4.`,`3v3 only gives 1 trophy for a win, but a loss costs ${trin(t)[2]}. In Solo Showdown you only lose 1 for finishing 4th.`);
      $('#facit').innerHTML=(n===Infinity
        ?`<div class="stort">${tt(`Du når det ikke i 3v3`,`You won’t get there in 3v3`)}</div><p>${tt(`Med ${T.p} % sejre`,`With ${T.p}% wins`)} ${tag>t?tt(`stopper du omkring <strong>${tal(tag)} trofæer</strong>, fordi et nederlag koster mere, end sejrene giver`,`you stop at around <strong>${tal(tag)} trophies</strong>, because a loss costs more than the wins give`):tt('taber du flere trofæer, end du vinder','you lose more trophies than you win')}. ${tag>t?tt('Derfra','From there'):tt('Her','Here')} ${tt('skal du vinde mere end','you have to win more than')} <strong>${pct((tag>t?nulpunkt(tag):nul)*100)}</strong> ${tt('af dine kampe for at stige','of your matches to climb')}.</p>`
        :`<div class="stort">${tt(`${tal(Math.ceil(n))} kampe</div><p>til <strong>Prestige ${maal/1000}</strong> ved ${tal(maal)} trofæer. Det er cirka ${tid}, hvis du når 20 kampe i timen. I snit får du <strong>${tal(g,1)} trofæer pr. kamp</strong> lige nu.`,`${tal(Math.ceil(n))} matches</div><p>to <strong>Prestige ${maal/1000}</strong> at ${tal(maal)} trophies. That is about ${tid} if you play 20 matches an hour. On average you gain <strong>${tal(g,1)} trophies per match</strong> right now.`)}</p>`)
        +`<div class="vej" style="--f:${t/top*100}%" aria-hidden="true"><div class="roer"></div>${[1,2,3].map(k=>`<span class="p ${t>=k*1000?'naaet':''}" style="left:${k*25}%">${tal(k*1000)}</span>`).join('')}</div>
        <p><strong>${tt(`Spil ${hvad[0]}.`,`Play ${hvad[0]}.`)}</strong> ${hvad[1]}</p>`;
      $$('.tabel tbody tr').forEach(r=>r.classList.toggle('her',t>=+r.dataset.fra&&t<=+r.dataset.til));
    };
    $('#sb')?.addEventListener('change',e=>{if(e.target.value){st.value=e.target.value;vis()}});
    $('#plan').addEventListener('input',vis);$('#plan').addEventListener('submit',e=>e.preventDefault());vis();
  }};
}

/* ---------- nyt ---------- */
let bf='';
function nyt(f){
  const liste=[['balance','Balance changes'],['nyheder',tt('Nyheder','News')],['kalender',tt('Kalender','Calendar')]],fane=liste.some(x=>x[0]===f)?f:'balance';
  let panel='';
  if(fane==='balance'){
    const alle=D.aendr,tael=t=>alle.filter(x=>x.t===t).length;
    panel=`<div class="chips" role="group" aria-label="${tt(`Vis`,`Show`)}"><button type="button" data-bf="" aria-pressed="${!bf}">${tt(`Alle (${alle.length})`,`All (${alle.length})`)}</button>${['buff','nerf','mix'].map(t=>`<button type="button" data-bf="${t}" aria-pressed="${bf===t}">${{buff:'Buffs',nerf:'Nerfs',mix:tt('Begge dele','Both')}[t]} (${tael(t)})</button>`).join('')}</div>
    ${D.nyt.balance.map(p=>{const L=p.liste.filter(x=>!bf||x.t===bf);return L.length?`<section class="patch"><header><h2>${esc(p.titel)}</h2><p><time datetime="${p.dato}">${dato(p.dato)}</time>. ${esc(p.tekst)}${p.auto?`${tt(' Oversat af vores robot, så noget kan stå på engelsk.',' Collected by our robot.')} <a class="link" href="${esc(p.kilde)}" rel="noopener">${tt(`Se Supercells egen tekst`,`See Supercell’s own text`)}</a>`:''}</p></header><ul class="pliste">${L.map(x=>{const b=navn[x.b];return `<li>${foto(b)}<div><h3>${link(x.b)} ${maerke(x.t)}</h3><ul>${x.l.map(vaerdi).join('')}</ul></div></li>`}).join('')}</ul></section>`:''}).join('')}
    <p class="kilde">${tt(`Kilde: Supercells egne <a class="link" href="${esc(D.nyt.balance[0].kilde)}" rel="noopener">release notes</a>. "Begge dele" er brawlers, der både blev bedre og dårligere.`,`Source: Supercell’s own <a class="link" href="${esc(D.nyt.balance[0].kilde)}" rel="noopener">release notes</a>. “Both” means brawlers that got both better and worse.`)}</p>`;
  }else if(fane==='nyheder'){
    panel=`<ol class="nyheder">${D.nyt.nyheder.map(x=>`<li><time datetime="${x.dato}">${dato(x.dato)}</time><div>${x.kilde?`<h3><a href="${esc(x.kilde)}" rel="noopener" lang="en">${esc(x.titel)}</a></h3><p>${x.type==='esport'?tt('Om esport. ','About esports. '):''}${tt(`Læs den hos Supercell, på engelsk.`,`Read it at Supercell.`)}</p>`:`<h3>${esc(x.titel)}</h3><p>${esc(x.tekst)}</p>`}</div></li>`).join('')}</ol>`;
  }else{
    const p=kalenderPunkter();
    panel=p.length?`<ol class="nyheder">${p.map(k=>`<li><time datetime="${k.d}">${k.naar}</time><div><h3>${esc(k.titel)}</h3><p>${k.fra===k.til?dato(k.fra):`${dato(k.fra,false)} ${tt('til','to')} ${k.sikker?'':tt('cirka ','around ')}${dato(k.til)}`}. ${esc(k.tekst)}</p></div></li>`).join('')}</ol><p class="kilde">${tt(`Datoer med "cirka" er ikke meldt ud af Supercell, men set i spillet eller i andre kalendere.`,`Dates marked “around” have not been announced by Supercell, but were seen in the game or in other calendars.`)}</p>`:`<p class="tom">${tt(`Der er ingen datoer i kalenderen lige nu.</p>`,`There are no dates in the calendar right now.</p>`)}`;
  }
  return {titel:tt('Nyt','News'),lys:'#2fe0ff',side:'nyt',html:`
  <h1>${tt(`Nyt i Brawl Stars`,`New in Brawl Stars`)}</h1><p class="under">${tt(`Hvem blev bedre, hvem blev dårligere, og hvad sker der nu? Sidst tjekket ${dato(D.nyt.opdateret)}.`,`Who got better, who got worse, and what is happening now? Last checked ${dato(D.nyt.opdateret)}.`)}</p>
  ${faner(liste,fane,tt('Nyt','News'))}<div id="panel" role="tabpanel" aria-labelledby="fane-${fane}">${panel}</div>`,
  fane(id){location.hash='#/nyt'+(id==='balance'?'':'/'+id)},
  efter(){$('#panel .chips')?.addEventListener('click',e=>{const c=e.target.closest('[data-bf]');if(c){bf=c.dataset.bf;rute(true);$(`[data-bf="${bf}"]`)?.focus()}})}};
}

/* ---------- klub ---------- */
// Ugens abe: hvem har hentet flest trofæer siden mandag?
const ugensLoeb=()=>{
  const k=D.klub,U=k.uge,start=U?Date.parse(U.start+'T00:00:00Z'):0,gang=!!U&&Date.now()<start+7.5*DAG;
  const L=k.medlemmer.map(m=>({...m,d:gang&&U.t[m.g]!=null?m.t-U.t[m.g]:0})).sort((a,b)=>b.d-a.d||b.t-a.t);
  return {L,gang,hentet:L.reduce((a,m)=>a+m.d,0),fra:U?.start,sent:U&&Date.parse(U.fra)-start>6*36e5?U.fra:'',slut:U&&new Date(start+6*DAG).toISOString(),top:Math.max(0,L[0].d)};
};
// midnat i Danmark den dag, både sommer og vinter
const midnatDK=t=>[2,1].map(h=>t-h*36e5).find(x=>new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Copenhagen',hour:'2-digit',hourCycle:'h23'}).format(x)==='00')??t;
const plus=n=>(n>0?'+':n<0?'−':'')+tal(Math.abs(n));
const medaljer=g=>{const n=(D.klub.vindere||[]).filter(v=>v.g===g).length;return n?`<span class="medalje" role="img" aria-label="${tt('Har været Ugens abe','Has been Monkey of the Week')} ${n===1?tt('én gang','once'):n+tt(' gange',' times')}" title="${tt(`Ugens abe`,`Monkey of the Week`)}">${MEDALJE}${n>1?`×${n}`:''}</span>`:''};
const spiller=(m,med=true)=>`<a href="#/profil/${m.g}">${esc(m.n)}</a>${med?medaljer(m.g):''}`;
const bane=(R,m,i)=>{
  const p=i<5&&m.d>0?i+1:0,f=m.d>0&&i<3?i+1:0,x=R.top?Math.max(0,m.d)/R.top:0;
  return `<li class="${p?`p${p} `:''}fart${f}"><span class="nr">${i+1}</span><span class="lob"><span class="abe-l${m.i?' pic':''}" style="--x:${x.toFixed(4)};--n:${i}"><i class="rad f${p===1?0:1+[...m.g].reduce((a,c)=>a+c.charCodeAt(0),0)%4}"></i>${m.i?`<img src="${CDN}profile-icons/regular/${m.i}.png" alt="" width="40" height="40" decoding="async" onerror="this.parentNode.classList.remove('pic');this.remove()">`:''}<span class="navn${x>.5?' bag':''}"><span>${spiller(m)}</span><small>${tt(`${tal(m.t)} i alt`,`${tal(m.t)} in total`)}</small></span></span></span><span class="tal ${m.d<0?'ned':''}">${plus(m.d)}</span></li>`;
};
const podie=R=>`<ol class="sejr">${R.L.slice(0,3).map((m,i)=>`<li class="p${i+1}"><span class="sfoto">${m.i?`<img src="${CDN}profile-icons/regular/${m.i}.png" alt="" width="120" height="120" onerror="this.remove()">`:''}</span><span class="snavn">${spiller(m)}</span><b>${plus(m.d)}</b><span class="skafte" aria-hidden="true">${i+1}</span></li>`).join('')}</ol>`;
const loebTeaser=()=>{
  const R=ugensLoeb();
  return `<section class="blok"><header><h2>${tt(`Ugens abe`,`Monkey of the Week`)}</h2><a class="link" href="#/ugens-abe">${tt(`Se hele løbet`,`See the whole race`)}</a><p>${R.top?`${tt(`${esc(R.L[0].n)} fører lige nu med ${plus(R.top)} trofæer.`,`${esc(R.L[0].n)} is in the lead with ${plus(R.top)} trophies.`)}`:tt('Hvem henter flest trofæer fra mandag til søndag? Alle står stadig på startlinjen.','Who gains the most trophies from Monday to Sunday? Everyone is still at the starting line.')}</p></header>${R.top?`<ol class="loeb">${R.L.slice(0,5).map((m,i)=>bane(R,m,i)).join('')}</ol>`:''}</section>`;
};
function ugensAbe(){
  const k=D.klub,R=ugensLoeb(),V=k.vindere||[];
  return {titel:tt('Ugens abe','Monkey of the Week'),lys:'#ffc93c',html:`
  ${tt(`<h1>Ugens abe</h1>`,`<h1>Monkey of the Week</h1>`)}<p class="under">${tt(`Hele klubben løber om kap. Den, der har hentet flest trofæer, når ugen slutter søndag ved midnat, er Ugens abe.`,`The whole club is racing. Whoever has gained the most trophies when the week ends on Sunday at midnight (Danish time) is Monkey of the Week.`)}</p>
  <section class="blok ugetop">${R.gang?`<div class="ur" role="timer" aria-label="${tt(`Løbet slutter søndag ved midnat`,`The race ends on Sunday at midnight`)}"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88"/><circle class="ring" cx="100" cy="100" r="88" pathLength="100"/></svg><p><strong id="ur-d"></strong><b id="ur-t"></b><span id="ur-s"></span></p></div>`:''}<div class="traek"><div><strong>${tal(k.trofaeer)}</strong><span>${tt(`trofæer har klubben i alt`,`trophies in total for the club`)}</span></div><div><strong>${plus(R.hentet)}</strong><span>${tt(`trofæer har klubben hentet i denne uge`,`trophies gained by the club this week`)}</span></div></div></section>
  ${R.top?podie(R):''}
  <section class="blok"><header><h2>${R.top?tt(`${esc(R.L[0].n)} fører`,`${esc(R.L[0].n)} is in the lead`):tt('Alle står på startlinjen','Everyone is at the starting line')}</h2><p>${R.gang?`${tt(`${dato(R.fra,false)} til ${dato(R.slut,false)}. Opdateret ${siden(k.opdateret)}, og der kommer nye tal cirka hver tredje time.`,`${dato(R.fra,false)} to ${dato(R.slut,false)}. Updated ${siden(k.opdateret)}, and new numbers arrive about every three hours.`)}${R.sent?`${tt(` I denne uge tæller vi først fra ${dato(R.sent,false)}, for der begyndte siden at måle.`,` This week we only count from ${dato(R.sent,false)}, because that is when the site started measuring.`)}`:''}`:tt('Løbet går i gang, så snart de nye tal er hentet.','The race starts as soon as the new numbers are in.')}</p></header>
    <ol class="loeb">${R.L.map((m,i)=>bane(R,m,i)).join('')}</ol>
    <p class="kilde">${tt(`Aberne står efter, hvor mange trofæer de har hentet i forhold til den forreste. Nummer 1 løber hurtigst, 2 lidt langsommere og 3 langsomst af dem. Resten lunter. Nye medlemmer starter fra det antal, de kom ind med.`,`The monkeys are placed by how many trophies they have gained compared to the one in front. Number 1 runs fastest, 2 a bit slower and 3 the slowest of them. The rest jog. New members start from the number they joined with.`)}</p></section>
${V.length?`<section class="blok"><header>${tt(`<h2>Medaljer</h2><p>Vinderen får en medalje ved sit navn, hver gang en uge slutter.`,`<h2>Medals</h2><p>The winner gets a medal next to their name every time a week ends.`)}</p></header><ol class="vindere">${V.map(v=>`<li>${MEDALJE}<span>${spiller(v,false)}${tt(`<small>Ugens abe, ${dato(v.start,false)} til ${dato(new Date(Date.parse(v.start)+6*DAG).toISOString())}`,`<small>Monkey of the Week, ${dato(v.start,false)} to ${dato(new Date(Date.parse(v.start)+6*DAG).toISOString())}`)}</small></span>${v.d?`<b>${plus(v.d)}</b>`:''}</li>`).join('')}</ol></section>`:''}`,
  efter(){
    const ring=$('.ring');if(!ring)return;
    const t0=Date.parse(R.fra+'T00:00:00Z'),fra=midnatDK(t0),til=midnatDK(t0+7*DAG),to=n=>String(n).padStart(2,'0');
    const tik=()=>{
      if(!ring.isConnected)return clearInterval(ur);
      const s=Math.max(0,Math.ceil((til-Date.now())/1000)),d=Math.floor(s/86400);
      ring.style.strokeDasharray=`${Math.min(100,Math.max(0,(Date.now()-fra)/(til-fra)*100)).toFixed(3)} 100`;
      $('#ur-d').textContent=!s?tt('Slut','Over'):d?`${d} ${d===1?tt('dag','day'):tt('dage','days')}`:tt('I dag','Today');
      $('#ur-t').textContent=s?[s/3600%24,s/60%60,s%60].map(x=>to(Math.floor(x))).join(':'):'';
      $('#ur-s').textContent=s?tt('til løbet slutter','until the race ends'):tt('Vinderen er på vej','The winner is on the way');
      if(!s)clearInterval(ur);
    };
    const ur=setInterval(tik,1000);tik();
  }};
}
function klub(){
  const k=D.klub,L=k.medlemmer,max=L[0].t,snit=k.trofaeer/L.length,ROLLE={president:'President',vicePresident:'Vice President'};
  return {titel:tt('Klubben','The club'),lys:'#ffc93c',side:'klub',html:`
  <section class="klubtop"><img src="img/logo.svg" alt="${tt(`Klubbens logo: en abe med krone, solbriller og pokal`,`The club’s logo: a monkey with a crown, sunglasses and a trophy`)}" width="360" height="360"><div>${tt(`<h1>Klubben Monkey Mind</h1>`,`<h1>The club Monkey Mind</h1>`)}<p class="under">${tt(`Dansk og engelsk klub med egen Discord-server. Top 2 i Danmark i 23/24, og Mega Pig bliver fyldt hver gang.`,`Danish and English club with its own Discord server. Top 2 in Denmark in 23/24, and the Mega Pig is filled every time.`)}</p>
    <div class="efter"><button type="button" class="knap fuld" id="kopi">${tt(`Kopiér #${k.tag}`,`Copy #${k.tag}`)}</button>${k.discord?`<a class="knap" href="https://discord.gg/${k.discord}" rel="noopener">${tt(`Åbn Discord`,`Open Discord`)}</a>`:''}</div><p class="kilde" id="kopisvar" role="status">${tt(`Søg på tagget under Social i spillet, og tryk på Join.`,`Search for the tag under Social in the game, and press Join.`)}</p></div></section>
  <section class="blok"><div class="traek">${k.plads?`<div><strong>${tt(`Nr. ${k.plads}</strong><span>af alle klubber i Danmark`,`No. ${k.plads}</strong><span>of all clubs in Denmark`)}</span></div>`:''}<div><strong>${tal(k.trofaeer)}</strong><span>${tt(`trofæer i alt</span></div><div><strong>${L.length} af 30</strong><span>medlemmer</span>`,`trophies in total</span></div><div><strong>${L.length} of 30</strong><span>members</span>`)}</div><div><strong>${tal(snit)}</strong><span>${tt(`trofæer pr. medlem i snit`,`trophies per member on average`)}</span></div><div><strong>${tal(k.krav)}</strong><span>${tt(`trofæer er kravet i spillet, men vi går efter 115.000 og op`,`trophies is the requirement in the game, but we aim for 115,000 and up`)}</span></div></div></section>
  ${loebTeaser()}
  <section class="blok"><header><h2>${tt(`Fylder vi Mega Pig?`,`Do we fill the Mega Pig?`)}</h2><p>${tt(`Den er fuld ved 80 sejre, og hvert medlem har 6 billetter. Prøv, hvad der sker, når flere spiller med.`,`It is full at 80 wins, and each member has 6 tickets. Try what happens when more people play.`)}</p></header>
    <div class="plan"><form id="gris"><label class="skyder"><span>${tt(`Medlemmer, der spiller `,`Members who play `)}<output id="om" for="gm"></output></span><input id="gm" type="range" min="1" max="30" value="${L.length}"></label><label class="skyder"><span>${tt(`Så tit vinder de `,`How often they win `)}<output id="ov" for="gv"></output></span><input id="gv" type="range" min="35" max="80" value="55"></label></form><div class="facit" id="gfacit" aria-live="polite"></div></div>
  </section>
  <section class="blok"><header>${tt(`<h2>Medlemmer</h2><p>Opdateret ${siden(k.opdateret)}. Tryk på et navn for at se spillerens profil.`,`<h2>Members</h2><p>Updated ${siden(k.opdateret)}. Tap a name to see the player’s profile.`)}</p></header>
    <ol class="medlemmer">${L.map((m,i)=>`<li><span class="nr">${i+1}</span><span>${spiller(m)}${ROLLE[m.r]?`<small>${ROLLE[m.r]}</small>`:''}</span><span class="spor" aria-hidden="true"><i style="width:${m.t/max*100}%"></i></span><span class="tal">${tal(m.t)}</span></li>`).join('')}</ol>
  </section>`,
  efter(){
    $('#kopi').addEventListener('click',async()=>{const s=$('#kopisvar');try{await navigator.clipboard.writeText('#'+k.tag);s.textContent=tt('Kopieret. Åbn Brawl Stars, gå til Social, og sæt tagget ind i søgefeltet.','Copied. Open Brawl Stars, go to Social, and paste the tag into the search field.')}catch{s.textContent=tt(`Det kunne ikke kopieres. Skriv #${k.tag} i søgefeltet under Social i spillet.`,`It couldn’t be copied. Type #${k.tag} into the search field under Social in the game.`)}});
    const vis=()=>{
      const n=+$('#gm').value,p=+$('#gv').value,w=n*6*p/100,tr=Math.min(5,Math.floor(w/16)),min=Math.ceil(80/(6*p/100));
      $('#om').textContent=n;$('#ov').textContent=p+PC;$('#gm').style.setProperty('--f',(n-1)/29*100+'%');$('#gv').style.setProperty('--f',(p-35)/45*100+'%');
      $('#gfacit').innerHTML=`<div class="stort">${tr===5?tt('Ja, den bliver fuld','Yes, it will be full'):tr?tt(`Nej, vi når trin ${tr} af 5`,`No, we reach step ${tr} of 5`):tt('Nej, vi når ikke første trin','No, we don’t reach the first step')}</div><div class="gris" aria-hidden="true">${[0,1,2,3,4].map(i=>`<i style="--f:${Math.max(0,Math.min(100,(w-i*16)/16*100)).toFixed(0)}%"></i>`).join('')}</div><p>${tt(`${n} ${n===1?'medlem':'medlemmer'} giver cirka <strong>${tal(w)} sejre</strong>.`,`${n} ${n===1?'member':'members'} give about <strong>${tal(w)} wins</strong>.`)} ${min<=30?tt(`Med ${p} % sejre skal mindst <strong>${min} medlemmer</strong> bruge alle deres billetter.`,`With ${p}% wins, at least <strong>${min} members</strong> have to use all their tickets.`):tt(`Med ${p} % sejre når selv 30 medlemmer ikke 80, så spil sammen på hold.`,`With ${p}% wins, even 30 members don’t reach 80, so play together as a team.`)}</p>`;
    };
    $('#gris').addEventListener('input',vis);$('#gris').addEventListener('submit',e=>e.preventDefault());vis();
  }};
}

/* ---------- profil ---------- */
const kurve=h=>{
  if(h.length<2)return '';
  const v=h.map(x=>x[1]),lo=Math.min(...v),hi=Math.max(...v),sp=Math.max(1,hi-lo),t0=Date.parse(h[0][0]),t1=Date.parse(h.at(-1)[0]),X=x=>20+(Date.parse(x)-t0)/(t1-t0)*760,Y=y=>170-(y-lo)/sp*130,p=h.map(x=>`${X(x[0]).toFixed(1)} ${Y(x[1]).toFixed(1)}`).join('L');
  return `<svg class="kurve" viewBox="0 0 800 200" role="img" aria-label="${tt(`Trofæer fra ${tal(v[0])} til ${tal(v.at(-1))}`,`Trophies from ${tal(v[0])} to ${tal(v.at(-1))}`)}"><path class="areal" d="M20 190L${p}L780 190Z"/><path class="linje" d="M${p}"/>${h.map(x=>`<circle cx="${X(x[0]).toFixed(1)}" cy="${Y(x[1]).toFixed(1)}" r="5"><title>${dato(x[0])}: ${tal(x[1])}</title></circle>`).join('')}</svg><p class="kurvetekst"><span>${dato(h[0][0],false)}<b>${tal(v[0])}</b></span><span>${dato(h.at(-1)[0],false)}<b>${tal(v.at(-1))}</b></span></p>`;
};
const gemProfil=o=>{gem('profil',JSON.stringify(o));visProfilknap()};
function profilstart(fejltekst=''){
  return {titel:tt('Lav din profil','Make your profile'),lys:'#ffc93c',side:'profil',html:`
  <section class="profilstart"><h1>${tt('Lav din profil','Make your profile')}</h1>
  <p class="under">${tt('Skriv dit Brawl Stars-tag. Så viser siden, hvad du selv bør pushe lige nu.','Type your Brawl Stars tag. The site then shows what you should push right now.')}</p>
  <form id="tagform" novalidate><label for="tag">${tt('Dit tag','Your tag')}</label><div class="tagfelt"><span aria-hidden="true">#</span><input id="tag" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" placeholder="2QVYJ8QRC" aria-describedby="tagsvar" enterkeyhint="go"><button class="knap fuld">${tt('Vis min profil','Show my profile')}</button></div><p id="tagsvar" role="alert">${fejltekst}</p></form>
  <p class="kilde">${tt('Du finder det i spillet under dit navn, når du trykker på dit profilbillede. Det bliver kun gemt på din egen enhed.','You find it in the game under your name when you tap your profile picture. It is only saved on your own device.')}</p></section>
  <section class="blok"><header><h2>${tt('Er du med i klubben?','Are you in the club?')}</h2><p>${tt('Så tryk bare på dit navn.','Then just tap your name.')}</p></header><div class="hvemer">${D.klub.medlemmer.map(m=>`<button type="button" data-hvem="${m.g}">${ikonbillede(m.i,m.n)}<span>${esc(m.n)}</span></button>`).join('')}</div></section>`,
  efter(){
    const vaelg=async(g,n)=>{const G=gemtProfil();gemProfil({...(G?.g===g?G:{}),g,...(n?{n}:{})});await hentMig();visProfilknap();if(location.hash==='#/profil')rute();else location.hash='#/profil'};
    $('.hvemer').addEventListener('click',e=>{const k=e.target.closest('[data-hvem]');if(k)vaelg(k.dataset.hvem,medlem(k.dataset.hvem).n)});
    $('#tagform').addEventListener('submit',e=>{e.preventDefault();const g=rens($('#tag').value);
      if(!gyldigt(g)){$('#tagsvar').textContent=g?tt('Det ligner ikke et tag. Et tag har kun tegnene 0289PYLQGRJCUV.','That doesn’t look like a tag. A tag only has the characters 0289PYLQGRJCUV.'):tt('Skriv dit tag først.','Type your tag first.');$('#tag').focus();return}
      vaelg(g,medlem(g)?.n)});
  }};
}
// Den, der ikke er i klubben, skriver selv sine trofæer
const selvform=()=>`<section class="blok"><header><h2>${tt('Dine brawlers','Your brawlers')}</h2><p>${tt('Siden kan kun hente tal af sig selv for klubbens medlemmer. Skriv derfor trofæerne på de brawlers, du spiller, så virker resten også for dig.','The site can only fetch numbers by itself for club members. So type the trophies for the brawlers you play, and the rest works for you too.')}</p></header>
  <form id="selv"><label class="valg"><span class="usynlig">Brawler</span><select id="selvb">${[...D.brawlers].sort((a,b)=>a.name.localeCompare(b.name,'da')).map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select></label><label class="antalfelt"><span class="usynlig">${tt('Trofæer','Trophies')}</span><input id="selvt" type="number" inputmode="numeric" min="0" max="9999" placeholder="${tt('Trofæer','Trophies')}" required></label><button class="knap">${tt('Tilføj','Add')}</button></form>
  ${MIG.b.length?`<div class="gitter mine">${MIG.b.map(x=>`<div class="minbrik">${brik(x.b,tal(x.t))}<button type="button" data-fjern="${x.b.id}" aria-label="${tt('Fjern','Remove')} ${esc(x.b.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18"/></svg></button></div>`).join('')}</div>`:''}</section>`;
const kampLinje=k=>{const m=modeAf(k.m),K=D.kort[k.kort];return `<li class="${k.r>0?'v':k.r<0?'t':'u'}">${foto(k.b)}<span><b>${k.plads?tt(`Nr. ${k.plads}`,`${k.plads}${['th','st','nd','rd'][k.plads<4?k.plads:0]}`):k.r>0?tt('Vundet','Won'):k.r<0?tt('Tabt','Lost'):tt('Uafgjort','Draw')}</b><small>${esc(m.navn)}${K?`, ${esc(K.n)}`:''}</small></span><strong>${k.d==null?'':plus(k.d)}</strong></li>`};
// En række felter med et tal og en tekst
const felterne=L=>`<div class="traek">${L.filter(Boolean).map(([a,b])=>`<div><strong>${a}</strong><span>${b}</span></div>`).join('')}</div>`;
const soejler=(L,navngiv)=>{const m=Math.max(1,...L.map(x=>x[1]));return `<ul class="soejler" aria-label="${navngiv}">${L.map(([n,v,u])=>`<li><span>${n}</span><i aria-hidden="true"><b style="--f:${(v/m*100).toFixed(1)}%"></b></i><strong>${u??tal(v)}</strong></li>`).join('')}</ul>`};
function flereTal(p){
  const B=p.b,n=B.length;if(p.selv||!n)return '';
  const sum=f=>B.reduce((a,x)=>a+(f(x)||0),0),P=sum(x=>Math.floor(x.t/1000)),bedst=[...B].sort((a,b)=>b.top-a.top)[0],tabt=[...B].map(x=>({...x,d:x.top-x.t})).sort((a,b)=>b.d-a.d)[0],M=medlem(p.g),plads=[...D.klub.medlemmer].sort((a,b)=>b.t-a.t).findIndex(x=>x.g===p.g)+1,snit=D.klub.trofaeer/D.klub.medlemmer.length;
  const trin=[[tt('Under 250','Below 250'),0,250],['250-499',250,500],['500-749',500,750],['750-999',750,1000],['Prestige 1',1000,2000],['Prestige 2',2000,3000],['Prestige 3+',3000,1e9]].map(([t,a,b])=>[t,B.filter(x=>x.t>=a&&x.t<b).length]);
  const klas=Object.keys(KLASSER).map(k=>{const L=B.filter(x=>x.b.cls===k);return[k,L.length?L.reduce((a,x)=>a+x.t,0)/L.length:0]}).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[k,v,tal(Math.round(v))]);
  const sj=SJAELDEN.slice(1).map((r,i)=>{const alle=D.brawlers.filter(b=>b.rar===i+1).length,har=B.filter(x=>x.b.rar===i+1).length;return[r,alle?har/alle*100:0,tt(`${har} af ${alle}`,`${har} of ${alle}`)]});
  const pw=[...new Set(B.map(x=>x.pw))].sort((a,b)=>b-a).map(x=>['Power '+x,B.filter(y=>y.pw===x).length]);
  return `<section class="blok"><header><h2>${tt('Samlingen i tal','The collection in numbers')}</h2></header>${felterne([
    [tal(P),tt('Prestige i alt på alle brawlers','Prestige in total on all brawlers')],[tal(Math.round(p.t/n)),tt('trofæer pr. brawler i snit','trophies per brawler on average')],[tal(bedst.top),tt(`er rekorden, sat med ${link(bedst.b.name)}`,`is the record, set with ${link(bedst.b.name)}`)],
    M&&[tt(`Nr. ${plads}`,`No. ${plads}`),tt(`i klubben, ${tal(Math.abs(Math.round(p.t-snit)))} ${p.t>=snit?'over':'under'} snittet`,`in the club, ${tal(Math.abs(Math.round(p.t-snit)))} ${p.t>=snit?'above':'below'} average`)],[tt(`${n} af ${D.brawlers.length}`,`${n} of ${D.brawlers.length}`),tt('brawlers er låst op','brawlers unlocked')],
    [tal(sum(x=>x.g)),'gadgets'],[tal(sum(x=>x.s)),'star powers'],[tal(sum(x=>x.ge)),'gears'],[tal(sum(x=>x.h)),'hypercharges'],tabt?.d>0&&['−'+tal(tabt.d),tt(`fra rekorden på ${link(tabt.b.name)}, længst af alle`,`from the record on ${link(tabt.b.name)}, the furthest of all`)]])}</section>
  <section class="blok statgitter"><div><h3>${tt('Trofæer på brawlers','Trophies on brawlers')}</h3>${soejler(trin,tt('Brawlers efter trofæer','Brawlers by trophies'))}</div><div><h3>${tt('Trofæer pr. klasse i snit','Average trophies per class')}</h3>${soejler(klas,tt('Trofæer pr. klasse','Trophies per class'))}</div><div><h3>${tt('Låst op','Unlocked')}</h3>${soejler(sj,tt('Låst op efter sjældenhed','Unlocked by rarity'))}</div>${pw.length>1?`<div><h3>Power</h3>${soejler(pw,tt('Brawlers efter power','Brawlers by power'))}</div>`:''}</section>`;
}
// Det, siden selv har talt sammen, siden den begyndte at følge spilleren
function overTid(p){
  const S=p.s;if(!S?.a?.[0])return '';
  const nr=nrAf(),wr=r=>pct(r[1]/r[0]*100),md=Object.entries(S.m).sort((a,b)=>b[1][0]-a[1][0]),br=Object.entries(S.b).filter(([i])=>nr[i]).sort((a,b)=>b[1][0]-a[1][0]),god=br.filter(x=>x[1][0]>=3).sort((a,b)=>b[1][1]/b[1][0]-a[1][1]/a[1][0]||b[1][0]-a[1][0])[0];
  return `<section class="blok"><header><h2>${tt('Kampe, vi har talt','Matches we have counted')}</h2><p>${tt(`Siden ${dato(S.fra)}. Tallene vokser, hver gang siden henter nye kampe.`,`Since ${dato(S.fra)}. The numbers grow every time the site fetches new matches.`)}</p></header>${felterne([
    [tal(S.a[0]),tt('kampe','matches')],[wr(S.a),tt('gik godt: sejr eller den bedste halvdel i Showdown','went well: a win or the top half in Showdown')],[plus(S.a[2]),tt('trofæer','trophies')],S.stjerne&&[tal(S.stjerne),tt('gange Star Player','times Star Player')],[tal(S.bedst),tt('er den længste række af gode kampe','is the longest run of good matches')],S.sek&&[tt(`${tal(S.sek/60,0)} min.`,`${tal(S.sek/60,0)} min`),tt('i kamp','in matches')],god&&[wr(god[1]),tt(`med ${link(nr[god[0]].name)}, den bedste med mindst 3 kampe`,`with ${link(nr[god[0]].name)}, the best with at least 3 matches`)]])}
  <div class="statgitter"><div><h3>${tt('Gode kampe pr. gamemode','Good matches per game mode')}</h3>${soejler(md.slice(0,8).map(([m,r])=>[esc(modeAf(m).navn),r[1]/r[0]*100,tt(`${r[1]} af ${r[0]}`,`${r[1]} of ${r[0]}`)]),'Gamemodes')}</div><div><h3>${tt('Mest spillede brawlers','Most played brawlers')}</h3>${soejler(br.slice(0,8).map(([i,r])=>[link(nr[i].name),r[0],tt(`${r[0]} ${r[0]===1?'kamp':'kampe'}`,`${r[0]} ${r[0]===1?'match':'matches'}`)]),'Brawlers')}</div></div></section>`;
}
const profilside=(p,mig)=>{
  const m=medlem(p.g),R=ugensLoeb(),pl=R.L.findIndex(x=>x.g===p.g),uge=R.L[pl],P11=p.b.filter(x=>x.pw===11).length;
  const F=p.b.length?forslag(p,aabneMaps(),6):[],N=naerPrestige(p),O=opgrader(p),K=p.k||[],vund=K.filter(k=>k.r>0).length,sum=K.reduce((a,k)=>a+(k.d||0),0);
  return `<section class="profiltop">${ikonbillede(p.i,p.n)}<div><h1>${esc(p.n)}</h1><p class="under">#${p.g}${m?`, ${tt('medlem af Monkey Mind','member of Monkey Mind')}`:''}${p.lv?`, ${tt('level','level')} ${p.lv}`:''}</p>
    <div class="efter">${mig?`<button type="button" class="knap" data-skift>${tt('Skift profil','Change profile')}</button>`:gemtProfil()?.g===p.g?'':`<button type="button" class="knap" data-mig="${p.g}">${tt('Det er mig','This is me')}</button>`}<a class="link" href="https://brawlify.com/player/${p.g}" rel="noopener">${tt('Se på Brawlify','See on Brawlify')}</a>${!mig&&MIG&&medlem(MIG.g)&&m?`<a class="link" href="#/sammenlign/${MIG.g}/${p.g}">${tt('Sammenlign med dig','Compare with you')}</a>`:''}</div></div></section>
  ${p.selv?'':`<section class="blok"><div class="traek"><div><strong>${tal(p.t)}</strong><span>${tt(`trofæer, og rekorden er ${tal(p.top)}`,`trophies, and the record is ${tal(p.top)}`)}</span></div>${uge?`<div><strong>${plus(uge.d)}</strong><span>${tt(`i denne uge, nummer ${pl+1} i Ugens abe`,`this week, number ${pl+1} in the weekly race`)}</span></div>`:''}<div><strong>${tal(p.v3)}</strong><span>${tt('sejre i 3v3','wins in 3v3')}</span></div><div><strong>${tal(p.vs+p.vd)}</strong><span>${tt('sejre i Showdown','wins in Showdown')}</span></div><div><strong>${P11} ${tt('af','of')} ${p.b.length}</strong><span>${tt('brawlers er på Power 11','brawlers are at Power 11')}</span></div></div></section>`}
  ${mig?X.stopadvarsel():''}
  ${p.selv&&mig?selvform():''}
  ${mig&&p.b.length?`<nav class="genveje" aria-label="${tt('Genveje','Shortcuts')}">${[['plan',tt('Dagens plan','Today’s plan')],['maal',tt('Mål','Goals')],['tilt',tt('Tilt-tjek','Tilt check')],['kort',tt('Kort til Discord','Card for Discord')],['aar',tt('Tilbageblik','Look back')]].map(([h,t])=>`<a class="knap" href="#/${h}">${t}</a>`).join('')}</nav>`:''}
  ${flereTal(p)}
  ${F.length?`<section class="blok"><header><h2>${mig?tt('Det skal du pushe nu','Push this now'):tt(`Det passer til ${esc(p.n)} lige nu`,`Right for ${esc(p.n)} right now`)}</h2></header><div class="forslagsgitter">${F.map(forslagKort).join('')}</div><p class="kilde">${tt('Valgt ud fra de åbne maps, hvor tit brawleren vinder der, dens power og dens trofæer.','Chosen from the open maps, how often the brawler wins there, its power and its trophies.')}</p></section>`:''}
  ${X.badgeblok(p)}
  ${N.length?`<section class="blok"><header><h2>${tt('Tættest på næste Prestige','Closest to the next Prestige')}</h2></header><ul class="naer">${N.map(x=>`<li><a href="${til(x.b)}">${foto(x.b)}<span><b>${esc(x.b.name)}</b><small>${tt(`Mangler ${tal(x.mangler)} til Prestige ${x.maal/1000}`,`${tal(x.mangler)} to go to Prestige ${x.maal/1000}`)}${x.kampe<999?tt(`, cirka ${Math.ceil(x.kampe)} ${Math.ceil(x.kampe)===1?'kamp':'kampe'}`,`, about ${Math.ceil(x.kampe)} ${Math.ceil(x.kampe)===1?'match':'matches'}`):''}</small><i style="--f:${(x.t%1000)/10}%"></i></span></a></li>`).join('')}</ul><p class="kilde">${tt('Kampene er regnet ud fra 58 % sejre på samme brawler. Prøv dine egne tal i <a class="link" href="#/push">push-beregneren</a>.','Matches are worked out from 58% wins on the same brawler. Try your own numbers in <a class="link" href="#/push">the push calculator</a>.')}</p></section>`:''}
  ${O.length?`<section class="blok"><header><h2>${tt('Værd at opgradere','Worth upgrading')}</h2><p>${tt('Stærke i Ranked, men endnu ikke på Power 11.','Strong in Ranked, but not at Power 11 yet.')}</p></header><div class="gitter">${O.map(x=>brik(x.b,`Power ${x.pw}`)).join('')}</div></section>`:''}
  ${overTid(p)}
  ${K.length?`<section class="blok"><header><h2>${tt(`De seneste ${K.length} kampe`,`The last ${K.length} matches`)}</h2><p>${tt(`${vund} af dem gik godt.`,`${vund} of them went well.`)}${K.some(k=>k.d!=null)?tt(` Trofækampene gav ${plus(sum)}.`,` The trophy matches gave ${plus(sum)}.`):tt(' Det var alt sammen Ranked.',' They were all Ranked.')}</p></header><ul class="kampe">${K.map(kampLinje).join('')}</ul></section>`:''}
  ${p.h?.length?`<section class="blok"><header><h2>${tt('Trofæer dag for dag','Trophies day by day')}</h2></header>${kurve(p.h)||`<p class="under">${tt('Kurven begynder i morgen, når der er to dage at sammenligne.','The curve starts tomorrow, when there are two days to compare.')}</p>`}</section>`:''}
  ${p.selv||!p.b.length?'':`<section class="blok"><header><h2>${tt(`Alle ${p.b.length} brawlers`,`All ${p.b.length} brawlers`)}</h2></header><div class="gitter">${p.b.slice(0,18).map(x=>brik(x.b,tal(x.t))).join('')}</div>${p.b.length>18?`<details class="rest"><summary>${tt(`Vis de sidste ${p.b.length-18}`,`Show the other ${p.b.length-18}`)}</summary><div class="gitter">${p.b.slice(18).map(x=>brik(x.b,tal(x.t))).join('')}</div></details>`:''}<p class="kilde">${tt(`Opdateret ${siden(p.opdateret)}. Der kommer nye tal cirka hver tredje time.`,`Updated ${siden(p.opdateret)}. New numbers arrive about every three hours.`)}</p></section>`}`;
};
function profil(g){
  if(!g&&!MIG)return profilstart();
  const mig=!g||g===MIG?.g&&!medlem(g);
  if(!mig&&!medlem(g))return fejl(tt('Den spiller kender vi ikke','We don’t know that player'),tt('Siden har kun tal for klubbens medlemmer.','The site only has numbers for club members.'),'#/klub',tt('Se klubben','See the club'));
  const egen=mig||g===MIG?.g,p=egen?MIG:null,navn=p?.n||medlem(g).n;
  return {titel:egen?tt('Min profil','My profile'):navn,lys:'#ffc93c',side:'profil',html:p?profilside(p,true):`<section class="profiltop">${ikonbillede(medlem(g).i,navn)}<div><h1>${esc(navn)}</h1><p class="under">${tt('Henter tallene …','Loading the numbers …')}</p></div></section>`,
  async efter(){
    if(!p){const x=await hentSpiller(g);if(!$('.profiltop')||!location.hash.endsWith('/'+g))return;indhold.innerHTML=x?profilside(x,false):`<section class="fejl"><h1>${esc(navn)}</h1><p class="under">${tt('Spillerens tal er ikke hentet endnu. Prøv igen om et par timer.','This player’s numbers haven’t been fetched yet. Try again in a couple of hours.')}</p><a class="knap" href="#/klub">${tt('Se klubben','See the club')}</a></section>`}
    $('[data-skift]')?.addEventListener('click',()=>{const S=profilstart();indhold.innerHTML=S.html;S.efter();$('#tag').focus()});
    $('[data-mig]')?.addEventListener('click',async e=>{gemProfil({g:e.target.dataset.mig,n:navn});await hentMig();visProfilknap();location.hash='#/profil'});
    const egne=async f=>{const G=gemtProfil();G.egne??={};f(G.egne);gemProfil(G);await hentMig();rute(true)};
    $('#selv')?.addEventListener('submit',async e=>{e.preventDefault();const t=Math.round(+$('#selvt').value),i=$('#selvb').value;if($('#selvt').value===''||!(t>=0&&t<=9999))return $('#selvt').focus();await egne(E=>E[i]=t);$('#selvb').focus()});
    $('.mine')?.addEventListener('click',e=>{const k=e.target.closest('[data-fjern]');if(k)egne(E=>delete E[k.dataset.fjern])});
  }};
}

const fejl=(h,p,til='#/',t=tt('Gå til forsiden','Go to the home page'))=>({titel:h,lys:'#ffc93c',html:`<section class="fejl"><h1>${h}</h1><p class="under">${p}</p><a class="knap" href="${til}">${t}</a></section>`});

/* ---------- menuen med aben ---------- */
// Klubbens guld følger temaet, mens hver gamemode beholder sin egen farve
const lys=f=>document.documentElement.style.setProperty('--lys',f==='#ffc93c'?'var(--aksent)':f);
const menu=$('#menu');
menu.innerHTML=`<canvas class="kabel" aria-hidden="true"></canvas><i class="plet" aria-hidden="true"></i><span class="abe">${ABE.replace('class="abe"','class="abetegn"')}<img src="img/abe.webp" alt="" width="150" height="240"></span>${MENU.map(([h,n,i])=>`<a href="#/${h}" data-side="${h}">${i}<span>${EN?E.EN_MENU[h]||n:n}</span></a>`).join('')}`;
const abe=$('.abe',menu),kabel=$('.kabel',menu),A={x:null,dyk:10,dv:0,fra:0,til:0,t0:0,fart:0,v:0,w:0,sidst:0,id:0};
// de tegnede og gamle udseender har den tegnede abe
const MAL=()=>!/klassisk|tegnet/.test(document.documentElement.className);
function haeng(x,v){
  const W=innerWidth,X=menu.getBoundingClientRect().left+x,dyk=A.dyk;
  kabel.style.left=x-X+'px';kabel.style.width=W+'px';
  saetAbe(X,dyk);
  abe.style.transform=`translate(${x}px,${linjeHoejde()+(MAL()?dyk+(innerWidth<761?4:3):dyk-5)}px) rotate(${v}rad)`;
}
// Aben er et pendul: når han rykker til en ny fane, svinger kroppen efter hånden.
function sving(nu){
  const dt=Math.min(.03,(nu-A.sidst)/1000),u=Math.min(1,(nu-A.t0)/620);A.sidst=nu;
  if(dt>0){
    const x=A.fra+(A.til-A.fra)*(u<.5?4*u**3:1-(2-2*u)**3/2),fart=(x-A.x)/dt,skub=Math.max(-60,Math.min(60,(fart-A.fart)/dt/150));
    A.x=x;A.fart=fart;
    A.w+=(-95*Math.sin(A.v)+skub*Math.cos(A.v)-3.2*A.w)*dt;
    A.v=Math.max(-1.1,Math.min(1.1,A.v+A.w*dt));
    // rebet giver efter: det slappes, når han springer, og fjedrer, når han lander
    const maal=MAL()?(u<.86?3:12):4;A.dv+=((maal-A.dyk)*210-A.dv*11)*dt;A.dyk=Math.max(0,Math.min(20,A.dyk+A.dv*dt));
    haeng(x,A.v);
  }
  if(u<1||Math.abs(A.dv)>1||Math.abs(A.v)>.006||Math.abs(A.w)>.05)A.id=requestAnimationFrame(sving);
  else{A.v=A.w=A.fart=A.dv=0;A.dyk=MAL()?12:4;A.id=0;haeng(A.til,0)}
}
function flytAbe(side,straks){
  // på telefonen er Nyt gemt under Mere
  let a=$(`[data-side="${side}"]`,menu);if(a&&!a.offsetWidth)a=$('[data-side=mere]',menu);menu.toggleAttribute('data-uden',!a);if(!a)return;
  const x=a.offsetLeft+a.offsetWidth/2;
  menu.style.setProperty('--plet',x+'px');
  if(A.x===null||straks||roligt.matches){cancelAnimationFrame(A.id);A.id=0;A.x=A.til=x;A.v=A.w=A.fart=A.dv=0;A.dyk=MAL()?12:4;haeng(x,0);return}
  if(Math.abs(x-A.til)<1)return;
  A.fra=A.x;A.til=x;A.t0=A.sidst=performance.now();
  if(!A.id)A.id=requestAnimationFrame(sving);
}

/* ---------- rute ---------- */
const indhold=$('#indhold');let nuv=null,sidste=null,aktuel='',klik=false;
const pos={};   // hvor langt nede man var på hver side, så tilbage-knappen lander samme sted
// Siderne under Mere får lov at bruge de samme byggeklodser som resten
const H={tt,EN,$,$$,esc,tal,pct,dato,foto,til,link,brik,medlem,modeAf,lukker,ikonbillede,felterne,soejler,plus,gem,hent,live,fejl,MODES,CDN,indhold,kurve,siden,DAG,aabneMaps,aaben,hentSpiller,ugensLoeb,roligt,soegbar,fest,navn,
  get D(){return D},get MIG(){return MIG},get TEMAER(){return TEMAER},rute:b=>rute(b),saetTema:id=>saetTema(id),abebillede:()=>abebillede(),temaabe:()=>temaabe(),klaedAbe:()=>klaedAbe(),besked:t=>besked(t)};
const X=lavEkstra(H);
const SIDER={'':hjem,meta,brawlers,push,nyt,klub,'ugens-abe':ugensAbe,map:kortside,profil,...X.SIDER};
function rute(behold){
  const dele=location.hash.replace(/^#\/?/,'').split('/').map(x=>{try{return decodeURIComponent(x)}catch{return x}}),[s='',a,b]=dele;
  const S=s==='brawlers'&&a?brawler(a):SIDER[s]?SIDER[s](...dele.slice(1)):fejl(tt('Siden findes ikke','Page not found'),tt('Linket er måske gammelt eller skrevet forkert.','The link may be old or misspelled.'));
  const omraade=s==='brawlers'&&a?s+a:s,samme=behold===true||omraade===sidste,fokus=samme&&document.activeElement?.closest('#indhold')?(document.activeElement.dataset.mode?`[data-mode="${document.activeElement.dataset.mode}"]`:document.activeElement.dataset.fane?`[data-fane="${document.activeElement.dataset.fane}"]`:''):'';
  sidste=omraade;nuv=S;document.body.dataset.side=s in SIDER?s:'x';
  aktuel=location.hash;
  lys(S.lys);
  indhold.innerHTML=S.html;
  if(!samme){indhold.classList.remove('ind');void indhold.offsetWidth;indhold.classList.add('ind')}
  document.title=S.titel==='Monkey Mind'?'Monkey Mind':`${S.titel}, Monkey Mind`;
  const side=s==='map'?'meta':s in X.SIDER?'mere':s in SIDER?s:'';
  $$('[data-side]',menu).forEach(x=>x.dataset.side===side?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
  flytAbe(side);
  $('#mig').toggleAttribute('data-valgt',s==='profil');
  S.efter?.();if(!a)X.laegBanan(s);
  if(fokus)$(fokus,indhold)?.focus({preventScroll:true});
  if(!samme){if(rute.klar)indhold.focus({preventScroll:true});scrollTo(0,klik?0:pos[aktuel]||0)}
  klik=false;rute.klar=true;
}
indhold.addEventListener('click',e=>{
  const m=e.target.closest('[data-mode]'),f=e.target.closest('[data-fane]');
  if(m)nuv.mode?.(m.dataset.mode);else if(f)nuv.fane?.(f.dataset.fane);
});
indhold.addEventListener('click',e=>{const r=e.target.closest('[data-regn]');if(r){gem('t',T.t=+r.dataset.regn);location.hash='#/push'}});
indhold.addEventListener('change',e=>{const v=e.target.closest('[data-naeste]');if(v){const id=v.dataset.naeste;gem('naeste_'+id,v.value);$('#mapnu').innerHTML=mapPar(id);$('[data-naeste]')?.focus()}});
if('scrollRestoration' in history)history.scrollRestoration='manual';
addEventListener('scroll',()=>{if(location.hash===aktuel)pos[aktuel]=scrollY},{passive:true});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#/"]');klik=!!a&&!a.classList.contains('tilbage')});
// piletaster i faner
indhold.addEventListener('keydown',e=>{
  const f=e.target.closest('[role=tab]');if(!f||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const L=$$('[role=tab]',f.parentNode),n=L[(L.indexOf(f)+(e.key==='ArrowRight'?1:-1)+L.length)%L.length];n.focus();n.click();e.preventDefault();
});

const klassisk=()=>document.documentElement.classList.contains('klassisk'),livet=document.createElement('canvas');
// De gamle udgaver har palmeblade og ildfluer, de nye har landskaber
const lavBaggrund=()=>{
  const J=$('#jungle');
  if(klassisk())J.innerHTML=BLAD.repeat(4)+Array.from({length:18},()=>`<i style="--x:${(Math.random()*100).toFixed(1)}%;--y:${(Math.random()*96).toFixed(1)}%;--s:${(2+Math.random()*3).toFixed(1)}px;--t:${(6+Math.random()*9).toFixed(1)}s;--d:${(-Math.random()*15).toFixed(1)}s"></i>`).join('');
  else{J.innerHTML='<i class="l1"></i><i class="ud"></i><i class="l2"></i><b></b>';$('.ud',J).after(livet)}
};
// i Sort og guld følger et svagt lys med musen
addEventListener('pointermove',e=>{if(/^(guld|rubin|safir)$/.test(document.documentElement.dataset.tema)&&!roligt.matches){const s=document.documentElement.style;s.setProperty('--mx',e.clientX+'px');s.setProperty('--my',e.clientY+'px')}},{passive:true});
lavBaggrund();startTema($('#kant'),livet,kabel);
const apiKilde=()=>{if(D.rot.length||D.meta.egne)$$('.apikilde').forEach(x=>x.textContent=tt('Brawl Stars’ officielle API, ','Brawl Stars’ official API, '))};
addEventListener('resize',()=>{const a=$('[aria-current]',menu);if(a)flytAbe(a.dataset.side,true)});
document.fonts?.ready.then(()=>{const a=$('[aria-current]',menu);if(a)flytAbe(a.dataset.side,true)});

/* ---------- sprog og indstillinger ---------- */
const rod=document.documentElement;
const TEMAER=[['jungle',tt('Jungle','Jungle')],['lava','Lava'],['sne',tt('Sne','Snow')],['jul',tt('Jul','Christmas')],['halloween','Halloween'],['paaske',tt('Påske','Easter')],['oerken',tt('Ørken','Desert')],['rummet',tt('Rummet','Space')],['neonby',tt('Neonby','Neon city')],['dybhav',tt('Dybhav','Deep sea')],['dag',tt('Strand','Beach')],['sort',tt('Stjernenat','Starry night')],['guld',tt('Sort og guld','Black and gold')],['rubin',tt('Sort og rød','Black and red')],['safir',tt('Sort og blå','Black and blue')],['is_',tt('Is og krystal','Ice and crystal')],['tokyo',tt('Tokyo om natten','Tokyo at night')],['tempel',tt('Guldtempel','Golden temple')],['storm','Storm'],['banan',tt('Banan','Banana')],['eget',tt('Dit eget','Your own')]];
const GAMLE=[['jungle','Jungle'],['neonby',tt('Neonby','Neon city')],['dybhav',tt('Dybhav','Deep sea')],['lava','Lava'],['sort',tt('Helt sort','Pure black')],['dag',tt('Dagslys','Daylight')]];
const flueben='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5L10 17.500L19 7"/></svg>';
// Hent siden igen på det samme sted, så alle tekster skifter
const igen=()=>{try{sessionStorage.setItem('mm_pos',scrollY)}catch{}location.reload()};
const temaNu=()=>rod.dataset.tema||'jungle';
const stilNu=()=>klassisk()?'klassisk':rod.classList.contains('tegnet')?'tegnet':'';
const saetTema=(id,stil='')=>{window.mmTema(id);gem('tema',id);gem('saeson','0');rod.style.setProperty('--ud',0);if(stil!==stilNu()){for(const k of['klassisk','tegnet']){rod.classList.toggle(k,k===stil);gem(k,k===stil?'1':'0')}lavBaggrund();A.dyk=stil?4:12}$('meta[name=theme-color]').content=getComputedStyle(rod).getPropertyValue('--nat').trim();temaSkift();haeng(A.x??0,0);klaedAbe();fxTekst();lydNu()};
const valgRaekke=(navn,liste,nu)=>`<div class="valgrk" role="radiogroup">${liste.map(([v,t,l])=>`<label><input type="radio" name="${navn}" value="${v}"${v===nu?' checked':''}><span${l?` lang="${l}"`:''}>${t}</span></label>`).join('')}</div>`;
const SPROG=[['da','Dansk','da'],['en','English','en']],sprogNu=EN?'en':'da';
rod.lang=sprogNu;
$('.spring').textContent=tt('Spring til indhold','Skip to content');
$('.hjemlink').setAttribute('aria-label',tt('Monkey Mind, til forsiden','Monkey Mind, home page'));
const gear=$('#gear'),panelet=$('#indstil'),lup=$('#lup'),soegbox=$('#soeg'),mig=$('#mig'),aabn=$('#aabning');
gear.setAttribute('aria-label',tt('Indstillinger','Settings'));
lup.setAttribute('aria-label',tt('Søg','Search'));
const skiftSprog=v=>{if(v!==sprogNu){gem('sprog',v);igen()}};
function visProfilknap(){
  const G=gemtProfil(),m=G&&D.klub&&medlem(G.g);
  mig.classList.toggle('har',!!G);mig.setAttribute('aria-label',G?tt('Min profil','My profile'):tt('Lav din profil','Make your profile'));
  mig.innerHTML=m?.i?ikonbillede(m.i,m.n):'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8ZM4 20C4.5 16 8 14.5 12 14.500S19.5 16 20 20"/></svg>';
}
document.addEventListener('click',e=>{const k=e.target.closest('[data-sprog]');if(k)skiftSprog(k.dataset.sprog)});

/* ---------- søg i det hele ---------- */
const fundet=q=>{
  const S=soegbar(q),B=D.brawlers,ram=n=>{const x=soegbar(n);return x.startsWith(S)?2:x.includes(S)?1:0};
  if(!S)return (MIG?.b.length?MIG.b.slice(0,6).map(x=>x.b):[...B].filter(b=>b.snit).sort((a,b)=>b.snit-a.snit).slice(0,6)).map(b=>({h:til(b),i:foto(b),t:b.name,u:b.cls}));
  const L=[
    ...B.map(b=>({p:ram(b.name)*4,h:til(b),i:foto(b),t:b.name,u:b.cls})),
    ...MODES.map(m=>({p:ram(m.navn)*4,h:'#/meta/'+m.slug,i:`<span class="sik" style="--m:${m.farve}">${m.ikon}</span>`,t:m.navn,u:'Gamemode'})),
    ...MENU.map(([h,n,i])=>({p:ram(EN?E.EN_MENU[h]||n:n)*3,h:'#/'+h,i:`<span class="sik">${i}</span>`,t:EN?E.EN_MENU[h]||n:n,u:tt('Side','Page')})),
    ...X.FLISER.flatMap(f=>f[1]).map(([h,n,u,d])=>({p:ram(n)*3,h:'#/'+h,i:`<span class="sik"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></span>`,t:n,u:tt('Side','Page')})),
    ...Object.values(D.kort).map(k=>{const m=modeAf(k.m);return{p:ram(k.n)*3,h:'#/map/'+k.id,i:`<span class="sik" style="--m:${m.farve}">${m.ikon}</span>`,t:k.n,u:m.navn+(aaben(k.id)?tt(', åbent nu',', open now'):'')}}),
    ...D.klub.medlemmer.map(m=>({p:ram(m.n)*2,h:'#/profil/'+m.g,i:ikonbillede(m.i,m.n),t:m.n,u:tt('Medlem','Member')})),
  ];
  return L.filter(x=>x.p).sort((a,b)=>b.p-a.p||a.t.localeCompare(b.t,'da')).slice(0,9);
};
const aabnSoeg=()=>{
  if(!D.kort||soegbox.open)return;
  soegbox.innerHTML=`<form method="dialog" role="search"><label class="soeg"><span class="usynlig">${tt('Søg','Search')}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13ZM15.5 15.500L20.5 20.500"/></svg><input type="search" placeholder="${tt('Brawler, map eller medlem','Brawler, map or member')}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></label><button class="luk" aria-label="${tt('Luk','Close')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18"/></svg></button></form><div class="fundne" aria-live="polite"></div>`;
  const felt=$('input',soegbox),vis=()=>{const L=fundet(felt.value);$('.fundne',soegbox).innerHTML=L.length?L.map(x=>`<a href="${x.h}">${x.i}<span><b>${esc(x.t)}</b><small>${esc(x.u)}</small></span></a>`).join(''):`<p class="under">${tt('Vi fandt ikke noget. Prøv færre bogstaver.','We found nothing. Try fewer letters.')}</p>`};
  felt.addEventListener('input',vis);$('form',soegbox).addEventListener('submit',e=>{if(e.submitter?.classList.contains('luk')&&document.activeElement!==felt)return;e.preventDefault();$('.fundne a',soegbox)?.click()});
  vis();soegbox.showModal();felt.focus();
};
lup.addEventListener('click',aabnSoeg);
soegbox.addEventListener('click',e=>{if(e.target===soegbox||e.target.closest('a,.luk'))soegbox.close()});
document.addEventListener('keydown',e=>{if((e.key==='/'||e.key==='k'&&(e.ctrlKey||e.metaKey))&&!e.target.closest('input,select,textarea,dialog')){e.preventDefault();aabnSoeg()}});

/* ---------- åbningsscenen ---------- */
// Det, der er nyt siden sidst, og det, der er mærkeligt lige nu
function nytSiden(){
  const sidst=hent('sidst')||new Date(Date.now()-21*DAG).toISOString().slice(0,10),L=[];
  const p=D.nyt.balance[0];if(p.dato>=sidst)L.push({h:'#/nyt',i:foto(navn[p.liste[0].b]),o:tt('Ny balance change','New balance change'),t:tt(`${p.liste.length} brawlers blev ændret ${dato(p.dato,false)}`,`${p.liste.length} brawlers changed on ${dato(p.dato,false)}`)});
  const n=D.nyt.nyheder.find(x=>x.dato>=sidst&&x.dato!==p.dato);if(n)L.push({h:'#/nyt/nyheder',o:tt('Nyhed','News'),t:n.titel,s:MENU.find(x=>x[0]==='nyt')[2]});
  const k=kalenderPunkter().find(x=>x.n<=4);if(k)L.push({h:'#/nyt/kalender',o:k.naar,t:k.titel,s:MENU.find(x=>x[0]==='nyt')[2]});
  // en brawler, der normalt er middel, men er vild på et map, der er åbent
  const sær=aabneMaps().filter(x=>!x.sd&&x.k.l.length>=5).flatMap(x=>x.k.l.filter(y=>y.g>=60&&navn[y.n].snit&&navn[y.n].snit<50.5).map(y=>({x,y,b:navn[y.n],d:y.w-navn[y.n].snit}))).sort((a,b)=>b.d-a.d)[0];
  if(sær&&sær.d>=3)L.push({h:'#/map/'+sær.x.id,i:foto(sær.b),o:tt('Mærkeligt lige nu','Strange right now'),t:tt(`${sær.b.name} vinder normalt ${pct(sær.b.snit)}, men ${pct(sær.y.w)} på ${sær.x.k.n}`,`${sær.b.name} normally wins ${pct(sær.b.snit)}, but ${pct(sær.y.w)} on ${sær.x.k.n}`)});
  const U=ugensLoeb();if(U.top)L.push({h:'#/ugens-abe',i:ikonbillede(U.L[0].i,U.L[0].n),o:tt('Fører Ugens abe','Leading the weekly race'),t:tt(`${U.L[0].n} med ${plus(U.top)} trofæer`,`${U.L[0].n} with ${plus(U.top)} trophies`)});
  return L.slice(0,3);
}
let ventLuk=0;
const lukScene=()=>{
  if(!aabn.open||ventLuk)return;rod.classList.remove('aabner');aabn.classList.add('ud');gem('sidst',new Date().toISOString().slice(0,10));
  ventLuk=setTimeout(()=>{ventLuk=0;aabn.close();aabn.classList.remove('ud')},roligt.matches?0:480);
};
function visScene(){
  aabn.innerHTML=`<div class="aaindre"><div class="aaskilt">${SKILT.replace(/slor/g,'slor2')}${STORABE}</div><div class="aahvem"></div><div class="aanyt" aria-live="polite"></div><div class="aaknap"><button type="button" class="knap fuld" id="gaaind" autofocus>${tt('Gå ind','Enter')}</button><button type="button" class="knap" id="aaguide">Guide</button></div><div class="aasprog">${SPROG.map(([v,t])=>`<button type="button" lang="${v}" data-sprog="${v}" aria-pressed="${v===sprogNu}">${t}</button>`).join('')}</div></div>`;
  $('.skilt',aabn).classList.add('taend');aabn.setAttribute('aria-label',tt('Velkommen til Monkey Mind','Welcome to Monkey Mind'));
  aabn.showModal();if(D.kort)fyldScene();
}
function fyldScene(){
  if(!aabn.open)return;aaHvem();const L=nytSiden();
  $('.aanyt',aabn).innerHTML=L.map((x,i)=>`<a href="${x.h}" style="--n:${i}">${x.i||`<span class="sik">${x.s}</span>`}<span><small>${esc(x.o)}</small><b>${esc(x.t)}</b></span></a>`).join('');
}
// Vælg, hvem du er, allerede på vej ind
function aaHvem(vaelg){
  const boks=$('.aahvem',aabn);if(!boks||!D.klub)return;const G=gemtProfil(),m=G&&medlem(G.g),n=m?.n||G?.n;
  boks.innerHTML=G&&!vaelg?`<div class="aahej">${ikonbillede(m?.i,n||G.g)}<p>${tt('Hej','Hi')} <b>${esc(n||'#'+G.g)}</b></p><button type="button" class="link" data-aa="skift">${tt('Det er ikke mig','That is not me')}</button></div>`
  :`<h2>${tt('Hvem er du?','Who are you?')}</h2><div class="aaliste" tabindex="0" role="group" aria-label="${tt('Klubbens medlemmer','Club members')}">${[...D.klub.medlemmer].map(m=>`<button type="button" data-hvem="${m.g}">${ikonbillede(m.i,m.n)}<span>${esc(m.n)}</span></button>`).join('')}</div><form class="aatag"><label class="usynlig" for="aatag">${tt('Dit Brawl Stars-tag','Your Brawl Stars tag')}</label><input id="aatag" placeholder="${tt('Eller skriv dit tag','Or type your tag')}" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16"><button class="knap">${tt('Vælg','Choose')}</button></form><p class="aasvar" role="alert"></p>`;
}
const aaVaelg=async g=>{const G=gemtProfil();gemProfil({...(G?.g===g?G:{}),g,...(medlem(g)?{n:medlem(g).n}:{})});await hentMig();visProfilknap();aaHvem();if(location.hash.replace(/^#\/?/,'')==='')rute(true)};
aabn.addEventListener('submit',e=>{e.preventDefault();const g=rens($('#aatag').value);if(!gyldigt(g)){$('.aasvar',aabn).textContent=tt('Det ligner ikke et tag.','That doesn’t look like a tag.');return}aaVaelg(g)});
aabn.addEventListener('click',e=>{const k=e.target.closest('[data-hvem]');if(k)aaVaelg(k.dataset.hvem);else if(e.target.closest('[data-aa]'))aaHvem(true);else if(e.target.closest('#aaguide')&&D.kort){lukScene();setTimeout(()=>{if(location.hash.replace(/^#\/?/,'')!==''){location.hash='#/';setTimeout(()=>guide('',true),350)}else guide('',true)},roligt.matches?60:560)}});
aabn.addEventListener('click',e=>{if(e.target.isConnected&&(e.target.closest('a,#gaaind')||!e.target.closest('.aaindre')))lukScene()});
aabn.addEventListener('cancel',e=>{e.preventDefault();lukScene()});
if(rod.classList.contains('aabner')){try{sessionStorage.setItem('mm_set','1');sessionStorage.setItem('mm_taendt','1')}catch{}visScene()}
visProfilknap();

/* ---------- abens tøj, effekter, lyd og guide ---------- */
const temaabe=()=>{const T=temaNu(),[p,h]=TEMAABE[T==='eget'?rod.dataset.verden:T]||TEMAABE.jungle;return{p,h,b:1}};
const lagb={},billedlag=n=>lagb[n]??=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=`img/toej/${n}.webp`}),faerdige={};
// Kroppen, brillerne og hatten ligger i hvert sit billede og bliver lagt oven på hinanden
function abebillede(){
  let t;try{t=JSON.parse(hent('toej'))}catch{}t||=temaabe();const k=[t.p||'brun',t.b?'solbriller':'',t.h].filter(Boolean),id=k.join();
  return faerdige[id]??=(async()=>{const L=(await Promise.all(k.map(billedlag))).filter(Boolean);if(L.length<k.length){delete faerdige[id];return 'img/abe-stor.webp'}const c=document.createElement('canvas');c.width=480;c.height=788;const x=c.getContext('2d');x.drawImage(L[0],0,0,480,788);if(!t.b)oejne(x);L.slice(1).forEach(i=>x.drawImage(i,0,0,480,788));return c.toDataURL('image/webp',.9)})();
}
// Uden solbriller skal man kunne se øjnene
function oejne(x){
  for(const[X,Y]of[[160,262],[241,266]]){
    x.save();x.translate(X,Y);x.rotate(.05);x.shadowColor='#0009';x.shadowBlur=7;
    x.fillStyle='#f6f1ea';x.beginPath();x.ellipse(0,0,19,16,0,0,7);x.fill();x.shadowBlur=0;x.clip();
    let g=x.createRadialGradient(1,1,2,1,1,14);g.addColorStop(0,'#1a0c04');g.addColorStop(.45,'#2a1406');g.addColorStop(.6,'#8a4d1a');g.addColorStop(1,'#4a260b');x.fillStyle=g;x.beginPath();x.arc(1,1,13,0,7);x.fill();
    x.fillStyle='#fff';x.beginPath();x.arc(6,-5,3.6,0,7);x.fill();x.fillStyle='#ffffff70';x.beginPath();x.arc(-4,6,2,0,7);x.fill();
    g=x.createLinearGradient(0,-16,0,-3);g.addColorStop(0,'#0009');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(-20,-17,40,14);x.restore();
  }
}
let abeSrc='img/abe-stor.webp';
async function klaedAbe(){const u=await abebillede();abeSrc=u;for(const i of [$('.abe>img',menu),...$$('.storabe')])if(i.getAttribute('src')!==u)i.src=u}
new MutationObserver(()=>{for(const i of $$('.storabe'))if(i.getAttribute('src')!==abeSrc)i.src=abeSrc}).observe(document.body,{childList:true,subtree:true});
klaedAbe();
const besked=t=>{const b=$('#besked');b.textContent=t;b.classList.add('vis');clearTimeout(besked.t);besked.t=setTimeout(()=>b.classList.remove('vis'),4200)};
const verdenNu=()=>temaNu()==='eget'?rod.dataset.verden:temaNu();
const FXNAVN={lava:tt('Udbrud','Eruption'),jungle:tt('Sving i lianen','Swing'),sne:tt('Snestorm','Snowstorm'),jul:tt('Slæden','The sleigh'),halloween:tt('Flagermus','Bats'),paaske:tt('Påskeæg','Easter eggs'),oerken:tt('Sandstorm','Sandstorm'),rummet:'UFO',neonby:tt('Strømmen går','Power cut'),dybhav:tt('Hvalen','The whale'),dag:tt('Kæmpebølge','Giant wave'),sort:tt('Fyrværkeri','Fireworks'),guld:tt('Guldregn','Gold rain'),rubin:tt('Fyrværkeri','Fireworks'),safir:tt('Lyn','Lightning'),is_:tt('Frost','Frost'),tokyo:tt('Lanterner','Lanterns'),tempel:tt('Skatten','The treasure'),storm:tt('Torden','Thunder'),banan:tt('Bananregn','Banana rain')};
const fxknap=$('#fxknap'),hjaelp=$('#hjaelp'),guide=lavGuide({tt,roligt,gem});
const STJERNE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3L14 10L21 12L14 14L12 21L10 14L3 12L10 10Z"/></svg>';
function fxTekst(){fxknap.innerHTML=`${STJERNE}<span>${FXNAVN[verdenNu()]||tt('Effekt','Effect')}</span>`;fxknap.hidden=roligt.matches||!!stilNu()&&klassisk()}
hjaelp.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 9A3.500 3.500 0 1 1 13 12.300C12 12.700 12 13.500 12 14.500M12 18.400V18.600"/></svg><span>Guide</span>';hjaelp.setAttribute('aria-label',tt('Guide til siden','Guide to the page'));
hjaelp.addEventListener('click',()=>{if(D.kort)guide(document.body.dataset.side)});
// Trykker man selv, bliver teksten tonet ned imens, så man kan se det hele
const slipFx=()=>rod.classList.remove('fxvis');
fxknap.addEventListener('click',()=>{effekt(verdenNu(),true);rod.classList.add('fxvis');sidsteFx=Date.now()});
for(const h of['wheel','touchmove','keydown'])addEventListener(h,slipFx,{passive:true});indhold.addEventListener('pointerdown',slipFx);
let sidsteFx=Date.now()-6e4;
setInterval(()=>{if(document.hidden||roligt.matches||stilNu()||hent('effekter')==='0'||document.body.dataset.side||scrollY>innerHeight*.5||document.querySelector('dialog[open]')||Date.now()-sidsteFx<15e4)return;sidsteFx=Date.now();effekt(verdenNu())},9000);
// på telefonen gemmer de to runde knapper sig, mens man ruller ned, så de ikke står oven på tallene
let rulFoer=0;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-rulFoer)>8){$('.svaev').classList.toggle('skjul',y>rulFoer&&y>120);rulFoer=y}},{passive:true});
const saesonPaa=()=>hent('saeson')==='1'||hent('saeson')===null&&!hent('tema');
// Lyset følger klokken: varmt morgen og aften, blåt om natten
const doegn=()=>{const h=new Date().getHours();rod.dataset.tid=hent('doegn')==='0'?'':h>=22||h<6?'nat':h<9?'morgen':h>=18?'aften':'dag'};doegn();setInterval(doegn,6e5);
let maaLyde=false;const lydNu=()=>{if(hent('lyd')==='1'&&(maaLyde||navigator.userActivation?.hasBeenActive))spil(verdenNu());else sluk()};
addEventListener('pointerdown',()=>{maaLyde=true;if(hent('lyd')==='1')lydNu()},{once:true});
fxTekst();

gear.addEventListener('click',()=>{
  panelet.innerHTML=`<form method="dialog"><header><h2 id="indt">${tt('Indstillinger','Settings')}</h2><button class="luk" aria-label="${tt('Luk','Close')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18"/></svg></button></header>
  <fieldset><legend>${tt('Vælg din verden','Choose your world')}</legend><div class="temaer">${TEMAER.filter(([id])=>id!=='banan'||X.harBananer()).map(([id,n])=>`<label class="temakort" data-tema="${id}"${id==='eget'?'':` style="background-image:url(img/verden/${id}-lille.webp)"`}><input type="radio" name="tema" value="${id}"${id===temaNu()&&!stilNu()?' checked':''}><span>${n}</span></label>`).join('')}</div>
  <p class="efter"><a class="link" href="#/eget">${tt('Lav dit eget tema','Make your own theme')}</a></p>
  <label class="taend-knap"><input type="checkbox" name="saeson"${saesonPaa()?' checked':''}><span>${tt('Følg årstiden','Follow the season')}<small>${tt('Jul, påske og halloween kommer af sig selv','Christmas, Easter and Halloween arrive by themselves')}</small></span></label>
  <details class="rest otegnet"${stilNu()==='tegnet'?' open':''}><summary>${tt('De tegnede temaer','The drawn themes')}</summary><div class="temaer">${GAMLE.map(([id,n])=>`<label class="temakort" data-tema="${id}" style="background-image:url(img/tema/${id}-lille.webp)"><input type="radio" name="tema" value="${id}" data-stil="tegnet"${id===temaNu()&&stilNu()==='tegnet'?' checked':''}><span>${n}</span></label>`).join('')}</div></details>
  <details class="rest ogamle"${klassisk()?' open':''}><summary>${tt('De gamle udseender','The old looks')}</summary><div class="temaer">${GAMLE.map(([id,n])=>`<label class="temakort" data-tema="${id}"><input type="radio" name="tema" value="${id}" data-stil="klassisk"${id===temaNu()&&klassisk()?' checked':''}><span class="mini" aria-hidden="true"><i></i><i></i><i></i></span><span>${n}</span></label>`).join('')}</div></details></fieldset>
  <fieldset class="kontakt"><legend>${tt('Lys og bevægelse','Light and motion')}</legend>
  <label class="taend-knap"><input type="checkbox" name="neon"${rod.classList.contains('uneon')?'':' checked'}><span>${tt('Neonlys','Neon light')}<small>${tt('Slå det fra, hvis teksten gløder for meget','Turn it off if the text glows too much')}</small></span></label>
  <label class="taend-knap"><input type="checkbox" name="ro"${roligt.matches?'':' checked'}${mindre.matches?' disabled':''}><span>${tt('Levende baggrund','Living background')}<small>${mindre.matches?tt('Slået fra i din telefon eller computer','Turned off on your phone or computer'):tt('Lava, regn, bobler og andre animationer','Lava, rain, bubbles and other animations')}</small></span></label>
  <label class="taend-knap"><input type="checkbox" name="effekter"${hent('effekter')==='0'?'':' checked'}${roligt.matches?' disabled':''}><span>${tt('Effekter af sig selv','Effects by themselves')}<small>${tt('Vulkanen går i udbrud en gang imellem på forsiden','The volcano erupts now and then on the home page')}</small></span></label>
  <label class="taend-knap"><input type="checkbox" name="doegn"${hent('doegn')==='0'?'':' checked'}><span>${tt('Dag og nat','Day and night')}<small>${tt('Lyset i baggrunden følger klokken','The light in the background follows the clock')}</small></span></label>
  <label class="taend-knap"><input type="checkbox" name="lyd"${hent('lyd')==='1'?' checked':''}><span>${tt('Lyde','Sounds')}<small>${tt('Boblende lava, regn og jungle','Bubbling lava, rain and jungle')}</small></span></label>
  <label class="taend-knap"><input type="checkbox" name="aabning"${hent('aabning')==='0'?'':' checked'}><span>${tt('Åbningsscene','Opening scene')}<small>${tt('Vis det nye, når du kommer ind på siden','Show what is new when you enter the site')}</small></span></label></fieldset>
  <fieldset><legend>${tt('Sprog','Language')}</legend>${valgRaekke('sprog',SPROG,sprogNu)}</fieldset>
  ${EN?'':`<fieldset><legend>Beskrivelser af brawlers</legend>${valgRaekke('beskriv',[['en','Engelsk, som i spillet'],['da','Dansk']],hent('beskriv')==='da'?'da':'en')}</fieldset>`}
  <div class="efter"><button type="button" class="knap" id="igenscene">${tt('Se åbningsscenen','See the opening scene')}</button></div>
  <p class="kilde">${tt('Dine valg bliver husket på denne enhed.','Your choices are remembered on this device.')}</p></form>`;
  $('#igenscene').addEventListener('click',()=>{panelet.close();visScene()});
  panelet.showModal();
});
panelet.addEventListener('click',e=>{if(e.target===panelet||e.target.closest('a'))panelet.close()});
panelet.addEventListener('change',e=>{
  const{name,value,checked}=e.target;
  if(name==='tema')saetTema(value,e.target.dataset.stil||'');
  else if(name==='sprog')skiftSprog(value);
  else if(name==='beskriv'){gem('beskriv',value);igen()}
  else if(name==='ro'){gem('ro',checked?'0':'1');rod.classList.toggle('rolig',!checked);temaSkift();fxTekst()}
  else if(name==='neon'){gem('neon',checked?'1':'0');rod.classList.toggle('uneon',!checked);temaSkift()}
  else if(name==='saeson'){gem('saeson',checked?'1':'0');const t=checked&&window.mmSaeson()||hent('tema')||'jungle';if(t!==temaNu()){const f=hent('tema');saetTema(t);gem('tema',f||'jungle');gem('saeson',checked?'1':'0')}}
  else if(name==='effekter')gem('effekter',checked?'1':'0');
  else if(name==='doegn'){gem('doegn',checked?'1':'0');doegn()}
  else if(name==='lyd'){gem('lyd',checked?'1':'0');lydNu()}
  else if(name==='aabning')gem('aabning',checked?'1':'0')
});
try{const y=sessionStorage.getItem('mm_pos');if(y!==null){sessionStorage.removeItem('mm_pos');pos[location.hash]=+y}}catch{}

// Browseren kan gemme en gammel udgave i op til 10 minutter. Er der kommet en ny, henter siden den selv.
const UDGAVE='16';let tjekket=0;
async function nyUdgave(){
  if(Date.now()-tjekket<6e4)return;tjekket=Date.now();
  try{
    const v=(await(await fetch(location.pathname,{cache:'reload'})).text()).match(/app\.js\?v=(\w+)/)?.[1];
    if(!v||v===UDGAVE||sessionStorage.getItem('mm_udgave')===v)return;
    sessionStorage.setItem('mm_udgave',v);igen();
  }catch{}
}
nyUdgave();document.addEventListener('visibilitychange',()=>{if(!document.hidden)nyUdgave()});

async function start(){
  try{await data()}catch{
    indhold.innerHTML=`<section class="fejl"><h1>${tt(`Siden kunne ikke hente sine tal`,`The site couldn’t load its numbers`)}</h1><p class="under">${tt(`Tjek din forbindelse, og prøv igen.`,`Check your connection and try again.`)}</p><button type="button" class="knap" ${tt(`id="igen">Prøv igen<`,`id="igen">Try again<`)}/button></section>`;
    $('#igen').addEventListener('click',start);return;
  }
  apiKilde();visProfilknap();addEventListener('hashchange',()=>{rute();lukScene()});rute();fyldScene();
  if(aabn.open&&!roligt.matches&&!stilNu())setTimeout(()=>{if(aabn.open){sidsteFx=Date.now();effekt(verdenNu())}},900);
}
start();
