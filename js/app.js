import {SKILT,BLAD,ABE,LOEBER,MEDALJE,MENU,MODES} from './tegn.js?v=8';
import {TABEL,TRIN,trin,gevinst,kampe,nulpunkt,loft} from './push.js?v=8';

/* ---------- små hjælpere ---------- */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tal=(n,d=0)=>Number(n).toLocaleString('da-DK',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=n=>tal(n,1)+' %';
const MD=['januar','februar','marts','april','maj','juni','juli','august','september','oktober','november','december'];
const dato=(s,aar=true)=>{const[y,m,d]=s.slice(0,10).split('-').map(Number);return `${d}. ${MD[m-1]}${aar?' '+y:''}`};
const DAG=864e5;
const idag=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())};
const omDage=s=>Math.round((Date.parse(s.slice(0,10)+'T00:00:00Z')-idag())/DAG);
const dageTekst=n=>n===0?'i dag':n===1?'i morgen':`om ${n} dage`;
const gem=(k,v)=>{try{localStorage.setItem('mm_'+k,v)}catch{}};
const hent=k=>{try{return localStorage.getItem('mm_'+k)}catch{return null}};
const roligt=matchMedia('(prefers-reduced-motion:reduce)');

const CDN='https://cdn.brawlify.com/';
const KLASSER={
 'Tank':['Masser af liv og stærk tæt på.','Assassins og alle, der må kæmpe tæt på.','Damage Dealers og Controllers, der holder afstand og sænker dem.'],
 'Assassin':['Kommer hurtigt ind og slår én ud.','Marksmen og Artillery, der står alene bagved.','Tanks og alle, der kan stunne eller skubbe.'],
 'Damage Dealer':['Gør meget skade på mellemlang afstand.','Tanks, der går lige imod dem.','Marksmen, der når længere, og Artillery bag vægge.'],
 'Marksman':['Skyder langt og hårdt.','Alle, der skal over åbent land.','Assassins, der kommer helt tæt på, og Artillery bag vægge.'],
 'Artillery':['Kaster over vægge.','Marksmen og andre, der står stille.','Assassins og Tanks, der hopper over muren.'],
 'Controller':['Styrer, hvor fjenden kan stå.','Tanks og Assassins, der skal helt hen til dem.','Marksmen, der når længere.'],
 'Support':['Healer og gør holdet bedre.','Lange kampe, hvor holdet bliver samlet.','Assassins, der fanger dem alene.'],
};
const SJAELDEN=['','Common','Rare','Super Rare','Epic','Mythic','Legendary','Ultra Legendary'];
const RFARVE=['','#b9eaff','#68fd58','#5ab3ff','#d850ff','#fe5e72','#fff11e','#ff9d2e'];
const TIER={S:'Bedst',A:'Stærk',B:'God',C:'Svag',D:'Undgå'};
const TYPE={buff:'Buff',nerf:'Nerf',mix:'Ændret'};

/* ---------- data ---------- */
let D={}, navn={}, slug={};
const hentJson=n=>fetch(`data/${n}.json`).then(r=>{if(!r.ok)throw Error(n+' '+r.status);return r.json()});
const live=n=>fetch(`data/live/${n}.json`,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
async function data(){
  const[brawlers,meta,pro,nyt,klub,lKlub,lRot,lMeta,lNyt]=await Promise.all([...['brawlers','meta','pro','nyt','klub'].map(hentJson),...['klub','rotation','meta','nyt'].map(live)]);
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
  D.aendr=nyt.balance.flatMap(p=>p.liste.map(x=>({...x,dato:p.dato})));
}
const mode=id=>MODES.find(m=>m.id===id);
const modeSlug=s=>MODES.find(m=>m.slug===s);

/* ---------- byggeklodser ---------- */
const billede=(sti,ekstra='')=>`<img src="${CDN}${sti}" alt="" loading="lazy" decoding="async" ${ekstra} onload="this.previousElementSibling&&(this.previousElementSibling.hidden=true)" onerror="this.remove()">`;
const foto=b=>`<span class="foto r${b.rar}"><span aria-hidden="true">${esc(b.name[0])}</span>${billede(`brawlers/borderless/${b.id}.png`,'width="170" height="170"')}</span>`;
const portraet=b=>`<span class="pfoto"><span class="pfald" aria-hidden="true">${esc(b.name[0])}</span>${billede(`brawlers/portraits/${b.id}.png`)}</span>`;
const til=b=>`#/brawlers/${b.slug}`;
const link=n=>navn[n]?`<a href="${til(navn[n])}">${esc(n)}</a>`:esc(n);
const brik=(b,lille='',pro=false)=>`<a class="brik r${b.rar}" href="${til(b)}">${pro?'<span class="pro">PRO</span>':''}${foto(b)}<b>${esc(b.name)}</b>${lille?`<small>${lille}</small>`:''}</a>`;
const kontakter=valgt=>`<div class="kontakter" role="group" aria-label="Vælg gamemode">${MODES.map(m=>`<button type="button" style="--m:${m.farve}" data-mode="${m.id}" aria-pressed="${m.id===valgt}">${m.ikon}<span>${m.navn}</span></button>`).join('')}</div>`;
const faner=(liste,valgt,navngiv)=>`<div class="faner" role="tablist" aria-label="${navngiv}">${liste.map(([id,t])=>`<button type="button" role="tab" id="fane-${id}" data-fane="${id}" aria-controls="panel" aria-selected="${id===valgt}" tabindex="${id===valgt?0:-1}">${t}</button>`).join('')}</div>`;
const maerke=t=>`<span class="${t==='buff'?'op':t==='nerf'?'ned':'mid'}">${t==='buff'?'▲':t==='nerf'?'▼':'◆'} ${TYPE[t]}</span>`;
const vaerdi=l=>{
  if(l.length===1)return `<li><span>${esc(l[0])}</span></li>`;
  const e=l[3]||'',f=x=>(typeof x==='number'?tal(x,Number.isInteger(x)?0:1):x);
  return `<li><span>${esc(l[0])}</span><span class="foer"><s>${f(l[1])}</s> <span class="usynlig">til</span> <b>${f(l[2])}${esc(e)}</b></span></li>`;
};
const siden=s=>{const m=Math.max(0,Math.round((Date.now()-Date.parse(s))/6e4));return m<2?'lige nu':m<60?`for ${m} minutter siden`:m<120?'for en time siden':m<1440?`for ${Math.floor(m/60)} timer siden`:m<2880?'i går':dato(s)};
const datoLinje=(k='r')=>{const d=D.meta.dato[k];return `Tallene er fra ${dato(d)}.${omDage(d)<-30?' Der kan være sket ændringer siden.':''}`};
const kildeRanked=()=>D.meta.egne?`Vi regner dem selv ud fra ${tal(D.meta.egne.kampe)} Ranked-kampe siden ${dato(D.meta.egne.fra,false)}, hvor alle seks spillere var Legendary eller højere.`:`Kilde: Brawl Lab, ${tal(D.meta.kampe)} Ranked-kampe mellem topspillere fra hele verden over 20 dage.`;
const kildeSd=()=>D.meta.egneSd?`Vi regner dem selv ud fra ${tal(D.meta.egneSd.kampe)} Solo Showdown-kampe med nogle af verdens og Danmarks bedste spillere.`:`Kilde: BrawlMetrics, ${tal(D.meta.showdownKampe)} Solo Showdown-kampe på alle niveauer.`;

/* ---------- forside ---------- */
let valgtMode=mode(hent('mode'))?.id||'gemGrab';
const podie=id=>{
  const m=mode(id),L=D.meta.modes[id].slice(0,3),sd=id==='showdown';
  return `<div class="podie">${L.map((x,i)=>{const b=navn[x.n];return `<a class="r${b.rar}" href="${til(b)}"><span class="ptekst"><b>${esc(b.name)}</b><span>Nr. ${i+1}, ${sd?`i top 4 i <strong>${pct(x.w)}</strong>`:`vinder <strong>${pct(x.w)}</strong>`}</span></span>${portraet(b)}</a>`}).join('')}</div>
  <div class="efter"><a class="knap" href="#/meta/${m.slug}">Se hele listen for ${m.navn}</a><a class="link" href="#/push">Regn dit push ud</a></div>`;
};
const kalenderPunkter=()=>D.nyt.kalender.map(k=>{
  const a=omDage(k.fra),s=omDage(k.til);
  if(s<0)return null;
  return a>0?{...k,n:a,nu:false,naar:`Starter ${dageTekst(a)}`,d:k.fra}:{...k,n:s,nu:true,naar:`Slutter ${dageTekst(s)}`,d:k.til};
}).filter(Boolean).sort((a,b)=>a.n-b.n);
const tidslinje=()=>{
  const p=kalenderPunkter();
  if(!p.length)return `<p class="tom">Der er ingen datoer i kalenderen lige nu. Se <a class="link" href="#/nyt/nyheder">de seneste nyheder</a>.</p>`;
  return `<ol class="tidslinje">${p.map(k=>`<li class="${k.nu?'nu':''}"><b>${esc(k.titel)}</b><span><em>${k.naar}</em>, ${k.sikker?'':'cirka '}${dato(k.d,false)}</span><span>${esc(k.tekst)}</span></li>`).join('')}</ol>`;
};
const aendrRaekke=x=>{const b=navn[x.b],l=x.l[0],f=v=>typeof v==='number'?tal(v,Number.isInteger(v)?0:1):v;
  return `<a class="aendr" href="${til(b)}">${foto(b)}<span><b>${esc(b.name)}</b><span>${esc(l[0])}${l.length>1?`: ${f(l[1])} til ${f(l[2])}${esc(l[3]||'')}`:''}${x.l.length>1?`, og ${x.l.length-1} mere`:''}</span></span></a>`};

const lukker=s=>{const t=(Date.parse(s)-Date.now())/36e5;return t<1?`Lukker om ${Math.max(1,Math.round(t*60))} minutter`:t<1.5?'Lukker om en time':t<48?`Lukker om ${Math.round(t)} timer`:`Lukker om ${Math.round(t/24)} dage`};
const baner=()=>{
  const nu=Date.now(),set=new Set(),L=D.rot.map(x=>({...x,m:mode(x.mode==='soloShowdown'?'showdown':x.mode)})).filter(x=>x.m&&Date.parse(x.start)<=nu&&Date.parse(x.slut)>nu&&!set.has(x.id)&&set.add(x.id)).sort((a,b)=>MODES.indexOf(a.m)-MODES.indexOf(b.m));
  return L.length?`<section class="blok"><header><h2>Baner lige nu</h2><p>De baner, der er åbne i spillet, og de tre stærkeste brawlers til hver.</p></header><div class="nubaner">${L.map(x=>{const T=D.meta.modes[x.m.id].slice(0,3).map(y=>navn[y.n]);return `<a style="--m:${x.m.farve}" href="#/meta/${x.m.slug}"><span class="bane"><span aria-hidden="true"></span>${billede(`maps/regular/${x.id}.png`)}</span><span class="nutekst"><b>${esc(x.kort)}</b><span class="numode">${x.m.ikon}${x.m.navn}</span><span>${lukker(x.slut)}</span><span class="nutrio">${T.map(foto).join('')}<span class="usynlig">Stærkest: ${T.map(b=>esc(b.name)).join(', ')}</span></span></span></a>`}).join('')}</div></section>`:'';
};
function hjem(){
  const m=mode(valgtMode),k=D.klub,P=D.pro.all,ban=[...P].sort((a,b)=>b.b-a.b)[0],pick=[...P].sort((a,b)=>b.p-a.p)[0],alt=[...P].filter(x=>x.p>=5&&x.w===x.p).sort((a,b)=>b.p-a.p)[0];
  const buff=D.aendr.filter(x=>x.t==='buff').slice(0,4),nerf=D.aendr.filter(x=>x.t==='nerf').slice(0,4);
  return {titel:'Monkey Mind',lys:m.farve,html:`
  <section class="scene">
    <div>
      <h1 id="hh">Hvad pusher du i dag?</h1>
      <p class="under">Vælg en gamemode, og se, hvem der vinder mest hos verdens bedste spillere lige nu.</p>
      ${kontakter(valgtMode)}
      <div id="podie" aria-live="polite">${podie(valgtMode)}</div>
    </div>
    <div class="skiltplads">${SKILT}</div>
  </section>
  ${loebTeaser()}
  ${baner()}
  <section class="blok"><header><h2>${D.rot.length?'Det sker i Brawl Stars':'Lige nu i Brawl Stars'}</h2><a class="link" href="#/nyt/kalender">Se kalenderen</a></header>${tidslinje()}</section>
  <section class="blok"><header><h2>De seneste ændringer</h2><a class="link" href="#/nyt">Se alle balance changes</a></header>
    <div class="toside"><div class="tavle"><h3>▲ Blev bedre</h3>${buff.map(aendrRaekke).join('')}</div><div class="tavle n"><h3>▼ Blev dårligere</h3>${nerf.map(aendrRaekke).join('')}</div></div>
  </section>
  <section class="blok"><header><h2>Det valgte proerne til World Finals</h2><a class="link" href="#/meta/${m.id==='showdown'?'gem-grab':m.slug}/proer">Se alle picks og bans</a></header>
    <div class="fakta">
      <a class="r${navn[ban.n].rar}" href="${til(navn[ban.n])}">${portraet(navn[ban.n])}<span><strong>${ban.b} bans</strong>${esc(ban.n)} blev bannet i ${ban.b} af ${D.pro.total} sæt. Ingen turde lade ham være åben.</span></a>
      <a class="r${navn[pick.n].rar}" href="${til(navn[pick.n])}">${portraet(navn[pick.n])}<span><strong>${pick.p} picks</strong>${esc(pick.n)} var mest valgt af alle, selv om han også blev bannet ${pick.b} gange.</span></a>
      <a class="r${navn[alt.n].rar}" href="${til(navn[alt.n])}">${portraet(navn[alt.n])}<span><strong>${alt.w} af ${alt.p} vundet</strong>${esc(alt.n)} vandt hver eneste gang, et hold valgte ham.</span></a>
    </div>
  </section>
  <section class="blok"><div class="klubfelt"><img src="img/logo.svg" alt="" width="220" height="220" loading="lazy"><div><h2>Kom med i Monkey Mind</h2><p>${tal(k.trofaeer)} trofæer og ${k.medlemmer.length} af 30 medlemmer. Klubben er åben for alle med mindst ${tal(k.krav)} trofæer, og Mega Pig bliver fyldt hver gang.</p><div class="efter"><a class="knap" href="#/klub">Se klubben</a>${k.discord?`<a class="link" href="https://discord.gg/${k.discord}" rel="noopener">Åbn vores Discord</a>`:`<a class="link" href="#/push">Lær at pushe først</a>`}</div></div></div></section>`,
  efter(){
    const h=$('#hh');
    if(matchMedia('(hover:hover)').matches&&!roligt.matches)$('.scene').addEventListener('pointermove',e=>h.style.setProperty('--tilt',((e.clientX/innerWidth-.5)*-26).toFixed(1)));
    try{if(!sessionStorage.getItem('mm_taendt')){sessionStorage.setItem('mm_taendt','1');$('.scene .skilt').classList.add('taend')}}catch{}
  },
  mode(id){valgtMode=id;gem('mode',id);lys(mode(id).farve);$('#podie').innerHTML=podie(id);$$('.kontakter button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===id))}};
}

/* ---------- meta ---------- */
const FORAN=['Tank','Assassin'],MIDT=['Controller','Support','Artillery'],BAG=['Marksman','Damage Dealer'];
function meta(s,f){
  const m=modeSlug(s)||mode(valgtMode),sd=m.id==='showdown',L=D.meta.modes[m.id];
  valgtMode=m.id;gem('mode',m.id);
  const liste=[['tier','Tier list'],...(sd?[]:[['proer','World Finals'],['baner','Baner']]),['raad','Tips']];
  const fane=liste.some(x=>x[0]===f)?f:'tier';
  const pro=D.pro.modes[m.id]||[],top=new Set(pro.slice(0,6).map(x=>x.n));
  let panel='';
  if(fane==='tier'){
    const med=new Set(L.map(x=>x.n)),uden=D.brawlers.filter(b=>!med.has(b.name));
    panel=`${sd?'':`<p class="noegle"><span><span class="pro">PRO</span> en af de seks, proerne oftest valgte eller bannede til World Finals 2026. Står den lavt på listen, er den nok svær at bruge uden et fast hold.</span></p>`}
    ${'SABCD'.split('').map(t=>{const R=L.filter(x=>x.t===t);return R.length?`<section class="hylde ${t}" aria-label="${t}: ${TIER[t]}"><div class="bogstav"><h3>${t}</h3><p>${TIER[t]}</p></div><div class="rk">${R.map(x=>brik(navn[x.n],pct(x.w),top.has(x.n))).join('')}</div></section>`:''}).join('')}
    ${uden.length?`<details class="rest"><summary>${uden.length} brawlers har for få kampe til en plads</summary><p>${uden.map(b=>link(b.name)).join(', ')}.</p></details>`:''}
    <details class="rest"><summary>Hvad betyder tallene?</summary><p>${sd?`Procenten er, hvor tit brawleren ender i top 4 i Solo Showdown. Gennemsnittet er ${tal(D.sdSnit)} %. S ligger mindst 6,6 point over gennemsnittet, A mindst 3,1, B er omkring det, C er lidt under, og resten er D.`:`Procenten er, hvor tit brawleren vinder i Ranked. 50 % er helt i midten. Brawlers med få kampe er trukket lidt tilbage mod 50 %, så en heldig dag ikke giver et S. S er 52,4 % og op, A er 50,4 %, B er 48,6 %, C er 46,4 %, og resten er D.`} En høj procent betyder ikke, at brawleren er let. Den siger kun, at de, der kan spille den, vinder.</p></details>
    <p class="kilde">${datoLinje(sd?'sd':'r')} ${sd?kildeSd():kildeRanked()}</p>`;
  }else if(fane==='proer'){
    const n=D.pro.sets[m.id],max=Math.max(...pro.map(x=>x.p+x.b));
    panel=`<p class="under">I ${m.navn} blev der spillet ${n} sæt til World Finals i Tokyo i november 2026. Jo længere linje, jo mere respekt havde proerne for brawleren.</p>
    <p class="noegle"><span><i class="v"></i>Valgt</span><span><i class="b"></i>Bannet</span></p>
    <ol class="proliste">${pro.slice(0,16).map(x=>`<li>${foto(navn[x.n])}<span>${link(x.n)}</span><span class="stolpe" aria-hidden="true">${x.p?`<i class="v" style="width:${x.p/max*100}%"></i>`:''}${x.b?`<i class="b" style="width:${x.b/max*100}%"></i>`:''}</span><span class="tal">${x.p?`<strong>${x.p}</strong> valgt, ${x.w} vundet`:'aldrig valgt'}<br><strong>${x.b}</strong> bannet</span></li>`).join('')}</ol>
    <p class="kilde">Kilde: brawlstats.org, alle 24 kampe og ${D.pro.total} sæt fra 20. til 22. november 2026. Natus Vincere vandt 4-3 over FUT Esports.</p>`;
  }else if(fane==='baner'){
    panel=`<div class="kort">${D.meta.maps[m.id].map(([n,b,w,mest,id,wf])=>`<figure><div class="bane">${`<span aria-hidden="true"></span>`}${billede(`maps/regular/${id}.png`)}</div><figcaption><h3>${esc(n)}</h3><dl><div><dt>Bedst</dt><dd>${link(b)}, ${pct(w)}</dd></div><div><dt>Mest spillet</dt><dd>${link(mest)}</dd></div>${wf?.[0].length?`<div><dt>Proernes valg</dt><dd>${wf[0].map(link).join(', ')}</dd></div>`:''}${wf?.[1].length?`<div><dt>Proernes bans</dt><dd>${wf[1].map(link).join(', ')}</dd></div>`:''}</dl></figcaption></figure>`).join('')}</div>
    <p class="kilde">${D.meta.egne?`Bedst og mest spillet: ${datoLinje()} ${kildeRanked()}`:'Bedst og mest spillet er fra Trophy Coach, 384.002 Ranked-kampe fra 19. november til 16. december 2026.'} Proernes valg og bans er fra World Finals og vises kun, hvis banen blev spillet flere gange der.</p>`;
  }else{
    const find=k=>L.find(x=>k.includes(navn[x.n].cls)),H=[['Forrest',find(FORAN)],['I midten',find(MIDT)],['Bagerst',find(BAG)]];
    panel=`<ol class="trin tre">${m.raad.map(r=>`<li><p>${r}</p></li>`).join('')}</ol>
    ${sd?`<section class="blok"><header><h2>Fire stærke valg</h2><p>De fire, der oftest ender i top 4.</p></header><div class="rk fri">${L.slice(0,4).map(x=>brik(navn[x.n],pct(x.w))).join('')}</div></section>`
    :`<section class="blok"><header><h2>Et hold, der passer sammen</h2><p>Vores forslag: den bedste i hver rolle lige nu. Skift ud efter, hvad fjenden vælger.</p></header><div class="podie hold">${H.map(([r,x])=>{const b=navn[x.n];return `<a class="r${b.rar}" href="${til(b)}"><span class="ptekst"><b>${esc(b.name)}</b><span>${r}, ${esc(b.cls)}, vinder <strong>${pct(x.w)}</strong></span></span>${portraet(b)}</a>`}).join('')}</div></section>`}`;
  }
  return {titel:m.navn,lys:m.farve,side:'meta',html:`
  ${kontakter(m.id)}
  <header class="metatop"><h1>Bedst i ${m.navn}</h1><p class="under">${m.maal}</p></header>
  ${faner(liste,fane,m.navn)}
  <div id="panel" role="tabpanel" aria-labelledby="fane-${fane}">${panel}</div>`,
  mode(id){const nm=mode(id);location.hash=`#/meta/${nm.slug}${fane!=='tier'&&!(id==='showdown'&&fane!=='raad')?'/'+fane:''}`},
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
    $('#gitter').innerHTML=L.length?L.map(b=>brik(b,F.sort==='bedst'?(b.snit?pct(b.snit):'For få kampe'):b.cls)).join(''):'';
    $('#ingen').hidden=!!L.length;
  };
  const vaelg=(id,t,o)=>`<label class="valg"><span class="usynlig">${t}</span><select id="${id}">${o.map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select></label>`;
  return {titel:'Alle brawlers',lys:'#ffc93c',side:'brawlers',html:`
  <h1>Alle brawlers</h1>
  <p class="under">Tryk på en brawler og læs, hvordan den virker, hvor den er god, og hvad der er ændret.</p>
  <form class="filter" role="search">
    <label class="soeg"><span class="usynlig">Søg efter en brawler</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13ZM15.5 15.5L20.5 20.5"/></svg><input id="q" type="search" placeholder="Søg, for eksempel Edgar" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></label>
    <div class="valgpar">${vaelg('rar','Sjældenhed',[['','Alle sjældenheder'],...SJAELDEN.slice(1).map((n,i)=>[i+1,n])])}${vaelg('sort','Rækkefølge',[['navn','A til Å'],['bedst','Stærkest i Ranked'],['ny','Nyeste først'],['sjaelden','Mest sjældne først']])}</div>
    <div class="chips" role="group" aria-label="Klasse"><button type="button" data-cls="">Alle klasser</button>${Object.keys(KLASSER).map(k=>`<button type="button" data-cls="${k}">${k}</button>`).join('')}</div>
  </form>
  <p class="antal" id="antal" role="status"></p>
  <div class="gitter" id="gitter"></div>
  <div class="tom" id="ingen" hidden><p>Ingen brawlers passer til det, du har valgt.</p><button type="button" class="knap" id="ryd">Vis alle brawlers</button></div>`,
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
function brawler(s){
  const b=slug[s];
  if(!b)return fejl('Den brawler findes ikke',`Vi kender ikke nogen, der hedder "${esc(s)}". Søg efter den på listen i stedet.`,'#/brawlers','Se alle brawlers');
  const n=esc(b.name),i=D.brawlers.indexOf(b),L=[...D.brawlers].sort((a,c)=>a.name.localeCompare(c.name,'da')),j=L.indexOf(b),foer=L[(j-1+L.length)%L.length],naest=L[(j+1)%L.length];
  const K=KLASSER[b.cls],P=D.pro.all.find(x=>x.n===b.name),Z=D.aendr.filter(x=>x.b===b.name);
  const maaler=MODES.map(m=>{
    const x=b.m?.[m.id],sd=m.id==='showdown';
    const nv=`${m.ikon}<a href="#/meta/${m.slug}">${m.navn}</a>`;
    if(!x)return `<li style="--m:${m.farve}">${nv}<span class="faa">For få kampe til et tal</span></li>`;
    const a=(x.w-(sd?D.sdSnit:50))/15*50;
    return `<li style="--m:${m.farve}">${nv}<span class="spor" aria-hidden="true"><i class="${a>=0?'plus':'minus'}" style="width:${Math.min(50,Math.abs(a)).toFixed(1)}%"></i></span><span class="ptal">${pct(x.w)}<small>nr. ${x.plads} af ${D.meta.modes[m.id].length}</small></span><span class="t" title="${TIER[x.t]}">${x.t}</span></li>`;
  }).join('');
  const bedst=MODES.filter(m=>b.m?.[m.id]).sort((x,y)=>b.m[x.id].plads/D.meta.modes[x.id].length-b.m[y.id].plads/D.meta.modes[y.id].length)[0];
  return {titel:b.name,lys:RFARVE[b.rar],side:'brawlers',html:`
  <a class="tilbage" href="#/brawlers"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5L8 12L15 19"/></svg>Alle brawlers</a>
  <section class="scenekort r${b.rar}">
    ${portraet(b)}
    <div class="stekst"><h1>${n}</h1><div class="maerker"><span class="rf">${SJAELDEN[b.rar]}</span><span>${esc(b.cls)}</span>${bedst?`<span>Bedst i ${bedst.navn}</span>`:''}</div>${b.x?`<p class="kort-tekst">${esc(b.x)}</p>`:''}
      <div class="power" role="group" aria-label="Vælg power"><p>Power <output id="pw">11</output></p><div>${Array.from({length:11},(_,i)=>`<button type="button" data-pw="${i+1}" aria-pressed="${i===10}" aria-label="Power ${i+1}">${i+1}</button>`).join('')}</div></div></div>
  </section>
  <section class="kortbund r${b.rar}" aria-label="Skade og evner">
    <div class="liv"><h2 id="livt">Liv</h2><div id="t-hp"></div></div>
    <div class="toside"><div><h2>Angreb</h2><p>${esc(b.a)}</p><div id="t-a"></div></div><div><h2>Super</h2><p>${esc(b.s)}</p><div id="t-s"></div></div></div>
    <div id="evner"><p class="under">Henter evner …</p></div>
    <p class="kilde" id="skadekilde"></p>
  </section>
  <section class="blok"><div class="toside"><div><h2>Sådan bruger du ${n}</h2><p class="tip">${esc(b.tip)}</p></div>
    <div><h2>${esc(b.cls)}</h2><p class="under">${K[0]}</p><dl class="mod"><div><dt class="op">Ofte god mod</dt><dd>${K[1]}</dd></div><div><dt class="ned">Pas på</dt><dd>${K[2]}</dd></div></dl><p class="kilde">Gælder for klassen som helhed. Der er altid undtagelser.</p></div></div></section>
  <section class="blok"><header><h2>Så god er ${n} i hver gamemode</h2><p>Stregen i midten er 50 % sejre. Til højre for den vinder ${n} mere end halvdelen. I Showdown er midten gennemsnittet, ${tal(D.sdSnit)} % i top 4.</p></header><ul class="maaler">${maaler}</ul><p class="kilde">${datoLinje()} ${D.meta.egne?kildeRanked():'Ranked fra Brawl Lab, Solo Showdown fra BrawlMetrics.'}</p></section>
  <section class="blok"><header><h2>Til World Finals 2026</h2></header>${P?`<div class="traek tal3"><div><strong>${P.p}</strong><span>${P.p===1?'gang valgt':'gange valgt'}</span></div><div><strong>${P.b}</strong><span>${P.b===1?'gang bannet':'gange bannet'}</span></div><div><strong>${P.p?`${P.w} af ${P.p}`:'Ingen'}</strong><span>${P.p?'sæt vundet med '+n:'hold endte med at spille '+n}</span></div></div>`:`<p class="under">Ingen hold valgte eller bannede ${n} i de ${D.pro.total} sæt.</p>`}</section>
  <section class="blok"><header><h2>Seneste ændringer</h2></header>${Z.length?`<div class="zliste">${Z.map(x=>`<article><h3>${dato(x.dato)} ${maerke(x.t)}</h3><ul>${x.l.map(vaerdi).join('')}</ul></article>`).join('')}</div>`:`<p class="under">${n} er ikke blevet ændret i en balance change siden ${dato(D.nyt.balance.at(-1).dato)}.</p>`}</section>
  <nav class="videre" aria-label="Flere brawlers"><a href="${til(foer)}">${foto(foer)}<span>Forrige<b>${esc(foer.name)}</b></span></a><a href="${til(naest)}"><span>Næste<b>${esc(naest.name)}</b></span>${foto(naest)}</a></nav>`,
  async efter(){
    // er billedet bredere end pladsen, bliver kanten tonet ud i stedet for skåret af
    const im=$('.scenekort img'),klip=()=>im.classList.toggle('klip',im.naturalWidth/im.naturalHeight*im.parentNode.clientHeight>im.parentNode.clientWidth+2);
    if(im)im.complete&&im.naturalWidth?klip():im.addEventListener('load',klip);
    const bund=$('.kortbund'),boks=$('#evner');
    try{[evner,skade]=await Promise.all([evner??hentJson('evner'),skade??live('skade')])}catch{if(boks.isConnected)boks.innerHTML=`<p class="under">Evnerne kunne ikke hentes. Tjek din forbindelse, og åbn siden igen.</p>`;return}
    if(!boks.isConnected)return;
    const T=skade?.[b.id],flad=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'');
    // tallene i filen er for Power 1, og hver power giver 10 % mere
    const v=x=>`<b data-v="${x}"></b>`,raekker=L=>L?.length?`<ul class="stal">${L.map(([t,x,n,e])=>`<li><span>${esc(t)}${n?`<small>${n} ${esc(e)}, ${v(x*n)} hvis alle rammer</small>`:''}</span>${v(x)}</li>`).join('')}</ul>`:'';
    if(T){$('#t-hp').innerHTML=v(T.hp);if(T.hpt)$('#livt').textContent=T.hpt;$('#t-a').innerHTML=raekker(T.a);$('#t-s').innerHTML=raekker(T.s);$('#skadekilde').innerHTML=`Skade, liv og healing er fra <a href="https://brawlstars.fandom.com/wiki/${encodeURIComponent(b.name.replace(/ /g,'_'))}" rel="noopener">Brawl Stars Wiki</a>, uden gears og Hypercharge.`}
    else $('.liv').hidden=true;
    const blok=(t,ov,sti,fra)=>{const L=evner[b.id].filter(e=>e.t===t);return `<div data-laas="${fra}"><h2>${ov}</h2><p class="laas">Låses op ved Power ${fra}</p><ul class="evner">${L.map((e,i)=>`<li class="${t}"><span class="ik"><span aria-hidden="true">${i+1}</span>${e.i?billede(`${sti}/${e.i}.png`):''}</span><div><b>${esc(e.n)}</b><p>${esc(e.d)}</p>${raekker(T?.[t==='g'?'g':'p'][flad(e.n)])}</div></li>`).join('')}</ul></div>`};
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
const T={t:+(hent('t')||740),p:+(hent('p')||58),s:hent('s')!=='0'};
function push(){
  if(!(T.t>=0&&T.t<=3400))T.t=740;if(!(T.p>=35&&T.p<=80))T.p=58;
  const bedste3=[...D.brawlers].filter(b=>b.snit).sort((a,b)=>b.snit-a.snit).slice(0,8),bedsteSd=D.meta.modes.showdown.slice(0,8);
  return {titel:'Push',lys:'#ff9838',side:'push',html:`
  <h1>Push uden at spilde din tid</h1>
  <p class="under">Stil de to skydere på din brawler. Så regner vi ud, hvor mange kampe der er til næste Prestige, og hvad du bør spille.</p>
  <section class="plan">
    <form id="plan">
      <label class="skyder"><span>Trofæer på brawleren <output id="ot" for="st"></output></span><input id="st" type="range" min="0" max="3400" step="20" value="${T.t}"></label>
      <label class="skyder"><span>Så tit vinder du <output id="op" for="sp"></output></span><input id="sp" type="range" min="35" max="80" step="1" value="${T.p}"><small>Kender du den ikke, så sæt den på 50 %.</small></label>
      <label class="taend-knap"><input id="ss" type="checkbox" ${T.s?'checked':''}><span>Jeg bliver på samme brawler, så min win streak tæller med</span></label>
    </form>
    <div class="facit" id="facit" aria-live="polite"></div>
  </section>
  <section class="blok"><header><h2>Fire regler, der sparer trofæer</h2></header>
    <ol class="regler">
      <li><h3>Bliv på samme brawler, mens du vinder</h3><p>Under 2.000 trofæer giver hver sejr i træk 1 trofæ mere, op til 10 ekstra. Skifter du brawler, starter du forfra.</p></li>
      <li><h3>Stop efter to nederlag i træk over 2.000</h3><p>Her mister du 10 for et nederlag og får højst 8 for en sejr. Fem nederlag koster mere end seks sejre.</p></li>
      <li><h3>Vælg brawler efter banen</h3><p>Åbne baner er til dem, der skyder langt. Baner med mange vægge er til Artillery og Assassins. Passer banen ikke, så vent på den næste.</p></li>
      <li><h3>Push med to faste venner</h3><p>I 3v3 vinder et hold, der snakker sammen, mere end tre fremmede. Mangler du nogen, så find dem i <a class="link" href="#/klub">klubben</a>.</p></li>
    </ol>
  </section>
  <section class="blok"><header><h2>Bedst at pushe med</h2></header>
    <div class="toside"><div><h3>Op til 2.500: 3v3 med dit hold</h3><p class="under lille">Højeste gennemsnit på tværs af de seks 3v3-modes.</p><div class="rk fire">${bedste3.map(b=>brik(b,pct(b.snit))).join('')}</div></div>
    <div><h3>Over 2.500: Solo Showdown</h3><p class="under lille">De brawlers, der oftest ender i top 4.</p><div class="rk fire">${bedsteSd.map(x=>brik(navn[x.n],pct(x.w))).join('')}</div></div></div>
  </section>
  <section class="blok"><header><h2>Hvad en kamp er værd</h2><p>Trofæer du får og mister på én brawler. Rækken, du er i nu, er tændt. "Skal vinde" er, hvor tit du skal vinde for ikke at falde.</p></header>
    <div class="rul" tabindex="0" role="region" aria-label="Tabel over trofæer pr. kamp"><table class="tabel"><thead><tr><td></td><th scope="colgroup" colspan="3">3v3</th><th scope="colgroup" colspan="3">Solo Showdown</th></tr><tr><th scope="col">Fra</th><th scope="col">Vundet</th><th scope="col">Tabt</th><th scope="col">Skal vinde</th><th scope="col">Nr. 1</th><th scope="col">Nr. 4</th><th scope="col">Nr. 10</th></tr></thead><tbody>${TABEL.map(r=>`<tr data-fra="${r.fra}" data-til="${r.til}"><td>${tal(r.fra)}</td><td class="op">${r.v}</td><td class="ned">${r.l}</td><td>${r.fra<2000?(r.fra<1000?'0-29 %':'33-50 %'):pct(nulpunkt(r.fra)*100)}</td>${r.s?r.s.map(x=>`<td>${x}</td>`).join(''):'<td colspan="3">Vi har ingen sikre tal her</td>'}</tr>`).join('')}</tbody></table></div>
    <p class="kilde">Hver 1.000 trofæer er et Prestige, og du kan ikke falde under det igen. Trofæer bliver ikke nulstillet ved sæsonskift. Kilde: Brawl Stars Wiki, tjekket i december 2026.</p>
  </section>
  <section class="blok"><header><h2>Ranked kort fortalt</h2></header>
    <div class="traek"><div><strong>${tal(5000)}</strong><span>trofæer i alt, før Ranked åbner</span></div><div><strong>Power 11</strong><span>skal brawleren være, uanset hvilket rank du har</span></div><div><strong>12</strong><span>brawlers på Power 11 fra Diamond og op</span></div><div><strong>6</strong><span>gratis brawlers på højeste niveau hver sæson</span></div><div><strong>2 ranks</strong><span>falder du, når en ny sæson starter</span></div></div>
    <p class="kilde">En sejr på 2-0 giver ekstra point, og et nederlag på 1-2 koster mindre. Fra Masters kan du ikke spille på hold.</p>
  </section>`,
  efter(){
    const st=$('#st'),sp=$('#sp'),ss=$('#ss');
    const vis=()=>{
      T.t=+st.value;T.p=+sp.value;T.s=ss.checked;gem('t',T.t);gem('p',T.p);gem('s',T.s?1:0);
      const{t,s}=T,p=T.p/100,maal=(Math.floor(t/1000)+1)*1000,n=kampe(t,maal,p,s),g=gevinst(t,p,s),tag=loft(p,s),nul=nulpunkt(t);
      $('#ot').textContent=tal(t);$('#op').textContent=T.p+' %';
      st.style.setProperty('--f',t/34+'%');sp.style.setProperty('--f',(T.p-35)/45*100+'%');
      const timer=n/20,tid=timer<1?`${Math.max(5,Math.round(timer*12)*5)} minutter`:timer<10?`${tal(Math.round(timer*2)/2,Math.round(timer*2)%2?1:0)} timer`:`${tal(Math.round(timer))} timer`;
      const top=4000,pr=[0,1000,2000,3000];
      const hvad=t<2000?['3v3 med to venner',s?'Du får 10 trofæer for en sejr, og din win streak lægger mere oveni.':'Du får 10 trofæer for en sejr. Bliver du på samme brawler, lægger din win streak mere oveni.']:t<2500?['3v3 med et fast hold','En sejr giver nu 8, og et nederlag koster 10. Har du ikke et hold, er Solo Showdown bedre.']:['Solo Showdown',`3v3 giver kun ${trin(t)[1]} for en sejr, men koster ${trin(t)[2]}. I Solo Showdown er en plads i top 4 nok til ikke at falde.`];
      if(t>=3100)hvad[1]=`3v3 giver kun 1 trofæ for en sejr, men koster ${trin(t)[2]}. I Solo Showdown mister du kun 1 som nummer 4.`;
      $('#facit').innerHTML=(n===Infinity
        ?`<div class="stort">Du når det ikke i 3v3</div><p>Med ${T.p} % sejre ${tag>t?`stopper du omkring <strong>${tal(tag)} trofæer</strong>, fordi et nederlag koster mere, end sejrene giver`:'taber du flere trofæer, end du vinder'}. ${tag>t?'Derfra':'Her'} skal du vinde mere end <strong>${pct((tag>t?nulpunkt(tag):nul)*100)}</strong> af dine kampe for at stige.</p>`
        :`<div class="stort">${tal(Math.ceil(n))} kampe</div><p>til <strong>Prestige ${maal/1000}</strong> ved ${tal(maal)} trofæer. Det er cirka ${tid}, hvis du når 20 kampe i timen. I snit får du <strong>${tal(g,1)} trofæer pr. kamp</strong> lige nu.</p>`)
        +`<div class="vej" style="--f:${t/top*100}%" aria-hidden="true"><div class="roer"></div>${[1,2,3].map(k=>`<span class="p ${t>=k*1000?'naaet':''}" style="left:${k*25}%">${tal(k*1000)}</span>`).join('')}</div>
        <p><strong>Spil ${hvad[0]}.</strong> ${hvad[1]}</p>`;
      $$('.tabel tbody tr').forEach(r=>r.classList.toggle('her',t>=+r.dataset.fra&&t<=+r.dataset.til));
    };
    $('#plan').addEventListener('input',vis);$('#plan').addEventListener('submit',e=>e.preventDefault());vis();
  }};
}

/* ---------- nyt ---------- */
let bf='';
function nyt(f){
  const liste=[['balance','Balance changes'],['nyheder','Nyheder'],['kalender','Kalender']],fane=liste.some(x=>x[0]===f)?f:'balance';
  let panel='';
  if(fane==='balance'){
    const alle=D.aendr,tael=t=>alle.filter(x=>x.t===t).length;
    panel=`<div class="chips" role="group" aria-label="Vis"><button type="button" data-bf="" aria-pressed="${!bf}">Alle (${alle.length})</button>${['buff','nerf','mix'].map(t=>`<button type="button" data-bf="${t}" aria-pressed="${bf===t}">${{buff:'Buffs',nerf:'Nerfs',mix:'Begge dele'}[t]} (${tael(t)})</button>`).join('')}</div>
    ${D.nyt.balance.map(p=>{const L=p.liste.filter(x=>!bf||x.t===bf);return L.length?`<section class="patch"><header><h2>${esc(p.titel)}</h2><p><time datetime="${p.dato}">${dato(p.dato)}</time>. ${esc(p.tekst)}${p.auto?` Oversat af vores robot, så noget kan stå på engelsk. <a class="link" href="${esc(p.kilde)}" rel="noopener">Se Supercells egen tekst</a>`:''}</p></header><ul class="pliste">${L.map(x=>{const b=navn[x.b];return `<li>${foto(b)}<div><h3>${link(x.b)} ${maerke(x.t)}</h3><ul>${x.l.map(vaerdi).join('')}</ul></div></li>`}).join('')}</ul></section>`:''}).join('')}
    <p class="kilde">Kilde: Supercells egne <a class="link" href="${esc(D.nyt.balance[0].kilde)}" rel="noopener">release notes</a>. "Begge dele" er brawlers, der både blev bedre og dårligere.</p>`;
  }else if(fane==='nyheder'){
    panel=`<ol class="nyheder">${D.nyt.nyheder.map(x=>`<li><time datetime="${x.dato}">${dato(x.dato)}</time><div>${x.kilde?`<h3><a href="${esc(x.kilde)}" rel="noopener" lang="en">${esc(x.titel)}</a></h3><p>${x.type==='esport'?'Om esport. ':''}Læs den hos Supercell, på engelsk.</p>`:`<h3>${esc(x.titel)}</h3><p>${esc(x.tekst)}</p>`}</div></li>`).join('')}</ol>`;
  }else{
    const p=kalenderPunkter();
    panel=p.length?`<ol class="nyheder">${p.map(k=>`<li><time datetime="${k.d}">${k.naar}</time><div><h3>${esc(k.titel)}</h3><p>${k.fra===k.til?dato(k.fra):`${dato(k.fra,false)} til ${k.sikker?'':'cirka '}${dato(k.til)}`}. ${esc(k.tekst)}</p></div></li>`).join('')}</ol><p class="kilde">Datoer med "cirka" er ikke meldt ud af Supercell, men set i spillet eller i andre kalendere.</p>`:`<p class="tom">Der er ingen datoer i kalenderen lige nu.</p>`;
  }
  return {titel:'Nyt',lys:'#2fe0ff',side:'nyt',html:`
  <h1>Nyt i Brawl Stars</h1><p class="under">Hvem blev bedre, hvem blev dårligere, og hvad sker der nu? Sidst tjekket ${dato(D.nyt.opdateret)}.</p>
  ${faner(liste,fane,'Nyt')}<div id="panel" role="tabpanel" aria-labelledby="fane-${fane}">${panel}</div>`,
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
const medaljer=g=>{const n=(D.klub.vindere||[]).filter(v=>v.g===g).length;return n?`<span class="medalje" role="img" aria-label="Har været Ugens abe ${n===1?'én gang':n+' gange'}" title="Ugens abe">${MEDALJE}${n>1?`×${n}`:''}</span>`:''};
const spiller=(m,med=true)=>`<a href="https://brawlify.com/player/${m.g}" rel="noopener">${esc(m.n)}</a>${med?medaljer(m.g):''}`;
const bane=(R,m,i)=>{
  const p=i<5&&m.d>0?i+1:0,x=R.top?Math.max(0,m.d)/R.top:0;
  return `<li${p?` class="p${p}"`:''}><span class="nr">${i+1}</span><span class="lob"><span class="abe-l${m.i?' pic':''}" style="--x:${x.toFixed(4)};--n:${i}">${LOEBER(p===1)}${m.i?`<img src="${CDN}profile-icons/regular/${m.i}.png" alt="" width="40" height="40" decoding="async" onerror="this.parentNode.classList.remove('pic');this.remove()">`:''}<span class="navn${x>.5?' bag':''}"><span>${spiller(m)}</span><small>${tal(m.t)} i alt</small></span></span></span><span class="tal ${m.d<0?'ned':''}">${plus(m.d)}</span></li>`;
};
const loebTeaser=()=>{
  const R=ugensLoeb();
  return `<section class="blok"><header><h2>Ugens abe</h2><a class="link" href="#/ugens-abe">Se hele løbet</a><p>${R.top?`${esc(R.L[0].n)} fører lige nu med ${plus(R.top)} trofæer.`:'Hvem henter flest trofæer fra mandag til søndag? Alle står stadig på startlinjen.'}</p></header>${R.top?`<ol class="loeb">${R.L.slice(0,5).map((m,i)=>bane(R,m,i)).join('')}</ol>`:''}</section>`;
};
function ugensAbe(){
  const k=D.klub,R=ugensLoeb(),V=k.vindere||[];
  return {titel:'Ugens abe',lys:'#ffc93c',html:`
  <h1>Ugens abe</h1><p class="under">Hele klubben løber om kap. Den, der har hentet flest trofæer, når ugen slutter søndag ved midnat, er Ugens abe.</p>
  <section class="blok ugetop">${R.gang?`<div class="ur" role="timer" aria-label="Løbet slutter søndag ved midnat"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88"/><circle class="ring" cx="100" cy="100" r="88" pathLength="100"/></svg><p><strong id="ur-d"></strong><b id="ur-t"></b><span id="ur-s"></span></p></div>`:''}<div class="traek"><div><strong>${tal(k.trofaeer)}</strong><span>trofæer har klubben i alt</span></div><div><strong>${plus(R.hentet)}</strong><span>trofæer har klubben hentet i denne uge</span></div></div></section>
  <section class="blok"><header><h2>${R.top?`${esc(R.L[0].n)} fører`:'Alle står på startlinjen'}</h2><p>${R.gang?`${dato(R.fra,false)} til ${dato(R.slut,false)}. Opdateret ${siden(k.opdateret)}, og der kommer nye tal cirka hver tredje time.${R.sent?` I denne uge tæller vi først fra ${dato(R.sent,false)}, for der begyndte siden at måle.`:''}`:'Løbet går i gang, så snart de nye tal er hentet.'}</p></header>
    <ol class="loeb">${R.L.map((m,i)=>bane(R,m,i)).join('')}</ol>
    <p class="kilde">Aberne står efter, hvor mange trofæer de har hentet i forhold til den forreste. Nye medlemmer starter fra det antal, de kom ind med.</p></section>
${V.length?`<section class="blok"><header><h2>Medaljer</h2><p>Vinderen får en medalje ved sit navn, hver gang en uge slutter.</p></header><ol class="vindere">${V.map(v=>`<li>${MEDALJE}<span>${spiller(v,false)}<small>Ugens abe, ${dato(v.start,false)} til ${dato(new Date(Date.parse(v.start)+6*DAG).toISOString())}</small></span>${v.d?`<b>${plus(v.d)}</b>`:''}</li>`).join('')}</ol></section>`:''}`,
  efter(){
    const ring=$('.ring');if(!ring)return;
    const t0=Date.parse(R.fra+'T00:00:00Z'),fra=midnatDK(t0),til=midnatDK(t0+7*DAG),to=n=>String(n).padStart(2,'0');
    const tik=()=>{
      if(!ring.isConnected)return clearInterval(ur);
      const s=Math.max(0,Math.ceil((til-Date.now())/1000)),d=Math.floor(s/86400);
      ring.style.strokeDasharray=`${Math.min(100,Math.max(0,(Date.now()-fra)/(til-fra)*100)).toFixed(3)} 100`;
      $('#ur-d').textContent=!s?'Slut':d?`${d} ${d===1?'dag':'dage'}`:'I dag';
      $('#ur-t').textContent=s?[s/3600%24,s/60%60,s%60].map(x=>to(Math.floor(x))).join(':'):'';
      $('#ur-s').textContent=s?'til løbet slutter':'Vinderen er på vej';
      if(!s)clearInterval(ur);
    };
    const ur=setInterval(tik,1000);tik();
  }};
}
function klub(){
  const k=D.klub,L=k.medlemmer,max=L[0].t,snit=k.trofaeer/L.length,ROLLE={president:'President',vicePresident:'Vice President'};
  return {titel:'Klubben',lys:'#ffc93c',side:'klub',html:`
  <section class="klubtop"><img src="img/logo.svg" alt="Klubbens logo: en abe med krone, solbriller og pokal" width="360" height="360"><div><h1>Klubben Monkey Mind</h1><p class="under">Dansk og engelsk klub med egen Discord-server. Top 2 i Danmark i 23/24, og Mega Pig bliver fyldt hver gang.</p>
    <div class="efter"><button type="button" class="knap fuld" id="kopi">Kopiér #${k.tag}</button>${k.discord?`<a class="knap" href="https://discord.gg/${k.discord}" rel="noopener">Åbn Discord</a>`:''}</div><p class="kilde" id="kopisvar" role="status">Søg på tagget under Social i spillet, og tryk på Join.</p></div></section>
  <section class="blok"><div class="traek">${k.plads?`<div><strong>Nr. ${k.plads}</strong><span>af alle klubber i Danmark</span></div>`:''}<div><strong>${tal(k.trofaeer)}</strong><span>trofæer i alt</span></div><div><strong>${L.length} af 30</strong><span>medlemmer</span></div><div><strong>${tal(snit)}</strong><span>trofæer pr. medlem i snit</span></div><div><strong>${tal(k.krav)}</strong><span>trofæer er kravet i spillet, men vi går efter 115.000 og op</span></div></div></section>
  ${loebTeaser()}
  <section class="blok"><header><h2>Fylder vi Mega Pig?</h2><p>Den er fuld ved 80 sejre, og hvert medlem har 6 billetter. Prøv, hvad der sker, når flere spiller med.</p></header>
    <div class="plan"><form id="gris"><label class="skyder"><span>Medlemmer, der spiller <output id="om" for="gm"></output></span><input id="gm" type="range" min="1" max="30" value="${L.length}"></label><label class="skyder"><span>Så tit vinder de <output id="ov" for="gv"></output></span><input id="gv" type="range" min="35" max="80" value="55"></label></form><div class="facit" id="gfacit" aria-live="polite"></div></div>
  </section>
  <section class="blok"><header><h2>Medlemmer</h2><p>Opdateret ${siden(k.opdateret)}. Tryk på et navn for at se spilleren på Brawlify.</p></header>
    <ol class="medlemmer">${L.map((m,i)=>`<li><span class="nr">${i+1}</span><span>${spiller(m)}${ROLLE[m.r]?`<small>${ROLLE[m.r]}</small>`:''}</span><span class="spor" aria-hidden="true"><i style="width:${m.t/max*100}%"></i></span><span class="tal">${tal(m.t)}</span></li>`).join('')}</ol>
  </section>`,
  efter(){
    $('#kopi').addEventListener('click',async()=>{const s=$('#kopisvar');try{await navigator.clipboard.writeText('#'+k.tag);s.textContent='Kopieret. Åbn Brawl Stars, gå til Social, og sæt tagget ind i søgefeltet.'}catch{s.textContent=`Det kunne ikke kopieres. Skriv #${k.tag} i søgefeltet under Social i spillet.`}});
    const vis=()=>{
      const n=+$('#gm').value,p=+$('#gv').value,w=n*6*p/100,tr=Math.min(5,Math.floor(w/16)),min=Math.ceil(80/(6*p/100));
      $('#om').textContent=n;$('#ov').textContent=p+' %';$('#gm').style.setProperty('--f',(n-1)/29*100+'%');$('#gv').style.setProperty('--f',(p-35)/45*100+'%');
      $('#gfacit').innerHTML=`<div class="stort">${tr===5?'Ja, den bliver fuld':tr?`Nej, vi når trin ${tr} af 5`:'Nej, vi når ikke første trin'}</div><div class="gris" aria-hidden="true">${[0,1,2,3,4].map(i=>`<i style="--f:${Math.max(0,Math.min(100,(w-i*16)/16*100)).toFixed(0)}%"></i>`).join('')}</div><p>${n} ${n===1?'medlem':'medlemmer'} giver cirka <strong>${tal(w)} sejre</strong>. ${min<=30?`Med ${p} % sejre skal mindst <strong>${min} medlemmer</strong> bruge alle deres billetter.`:`Med ${p} % sejre når selv 30 medlemmer ikke 80, så spil sammen på hold.`}</p>`;
    };
    $('#gris').addEventListener('input',vis);$('#gris').addEventListener('submit',e=>e.preventDefault());vis();
  }};
}

const fejl=(h,p,til='#/',t='Gå til forsiden')=>({titel:h,lys:'#ffc93c',html:`<section class="fejl"><h1>${h}</h1><p class="under">${p}</p><a class="knap" href="${til}">${t}</a></section>`});

/* ---------- menuen med aben ---------- */
const lys=f=>document.documentElement.style.setProperty('--lys',f);
const menu=$('#menu');
menu.innerHTML=`<svg class="kabel" aria-hidden="true" preserveAspectRatio="none"><path/></svg>${ABE}${MENU.map(([h,n,i])=>`<a href="#/${h}" data-side="${h}">${i}<span>${n}</span></a>`).join('')}`;
const abe=$('.abe',menu),kabel=$('.kabel',menu),A={x:null,fra:0,til:0,t0:0,fart:0,v:0,w:0,sidst:0,id:0};
function haeng(x,v){
  const W=innerWidth,X=menu.getBoundingClientRect().left+x,dyk=8;
  kabel.style.left=x-X+'px';kabel.style.width=W+'px';
  kabel.setAttribute('viewBox',`0 0 ${W} 26`);
  kabel.firstChild.setAttribute('d',`M0 1.5Q${X*.6} ${dyk*.55} ${X} ${dyk}Q${X+(W-X)*.4} ${dyk*.55} ${W} 1.5`);
  abe.style.transform=`translate(${x}px,${dyk-3}px) rotate(${v}rad)`;
}
// Aben er et pendul: når han rykker til en ny fane, svinger kroppen efter hånden.
function sving(nu){
  const dt=Math.min(.03,(nu-A.sidst)/1000),u=Math.min(1,(nu-A.t0)/620);A.sidst=nu;
  if(dt>0){
    const x=A.fra+(A.til-A.fra)*(u<.5?4*u**3:1-(2-2*u)**3/2),fart=(x-A.x)/dt,skub=Math.max(-60,Math.min(60,(fart-A.fart)/dt/150));
    A.x=x;A.fart=fart;
    A.w+=(-95*Math.sin(A.v)+skub*Math.cos(A.v)-3.2*A.w)*dt;
    A.v=Math.max(-1.1,Math.min(1.1,A.v+A.w*dt));
    haeng(x,A.v);
  }
  if(u<1||Math.abs(A.v)>.006||Math.abs(A.w)>.05)A.id=requestAnimationFrame(sving);
  else{A.v=A.w=A.fart=0;A.id=0;haeng(A.til,0)}
}
function flytAbe(side,straks){
  const a=$(`[data-side="${side}"]`,menu);if(!a)return;
  const x=a.offsetLeft+a.offsetWidth/2;
  if(A.x===null||straks||roligt.matches){cancelAnimationFrame(A.id);A.id=0;A.x=A.til=x;A.v=A.w=A.fart=0;haeng(x,0);return}
  if(Math.abs(x-A.til)<1)return;
  A.fra=A.x;A.til=x;A.t0=A.sidst=performance.now();
  if(!A.id)A.id=requestAnimationFrame(sving);
}

/* ---------- rute ---------- */
const indhold=$('#indhold');let nuv=null,sidste='',aktuel='',klik=false;
const pos={};   // hvor langt nede man var på hver side, så tilbage-knappen lander samme sted
const SIDER={'':hjem,meta,brawlers,push,nyt,klub,'ugens-abe':ugensAbe};
function rute(behold){
  const dele=location.hash.replace(/^#\/?/,'').split('/').map(x=>{try{return decodeURIComponent(x)}catch{return x}}),[s='',a,b]=dele;
  const S=s==='brawlers'&&a?brawler(a):SIDER[s]?SIDER[s](a,b):fejl('Siden findes ikke','Linket er måske gammelt eller skrevet forkert.');
  const omraade=s==='brawlers'&&a?s+a:s,samme=behold===true||omraade===sidste,fokus=samme&&document.activeElement?.closest('#indhold')?(document.activeElement.dataset.mode?`[data-mode="${document.activeElement.dataset.mode}"]`:document.activeElement.dataset.fane?`[data-fane="${document.activeElement.dataset.fane}"]`:''):'';
  sidste=omraade;nuv=S;document.body.dataset.side=s in SIDER?s:'x';
  aktuel=location.hash;
  lys(S.lys);
  indhold.innerHTML=S.html;
  document.title=S.titel==='Monkey Mind'?'Monkey Mind':`${S.titel}, Monkey Mind`;
  const side=s in SIDER?s:'';
  $$('[data-side]',menu).forEach(x=>x.dataset.side===side?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
  flytAbe(side);
  S.efter?.();
  if(fokus)$(fokus,indhold)?.focus({preventScroll:true});
  if(!samme){if(rute.klar)indhold.focus({preventScroll:true});scrollTo(0,klik?0:pos[aktuel]||0)}
  klik=false;rute.klar=true;
}
indhold.addEventListener('click',e=>{
  const m=e.target.closest('[data-mode]'),f=e.target.closest('[data-fane]');
  if(m)nuv.mode?.(m.dataset.mode);else if(f)nuv.fane?.(f.dataset.fane);
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
addEventListener('scroll',()=>{if(location.hash===aktuel)pos[aktuel]=scrollY},{passive:true});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#/"]');klik=!!a&&!a.classList.contains('tilbage')});
// piletaster i faner
indhold.addEventListener('keydown',e=>{
  const f=e.target.closest('[role=tab]');if(!f||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const L=$$('[role=tab]',f.parentNode),n=L[(L.indexOf(f)+(e.key==='ArrowRight'?1:-1)+L.length)%L.length];n.focus();n.click();e.preventDefault();
});

$('#jungle').innerHTML=BLAD.repeat(4);
const apiKilde=()=>{if(D.rot.length||D.meta.egne)$('#apikilde').textContent='Brawl Stars’ officielle API, '};
addEventListener('resize',()=>{const a=$('[aria-current]',menu);if(a)flytAbe(a.dataset.side,true)});
document.fonts?.ready.then(()=>{const a=$('[aria-current]',menu);if(a)flytAbe(a.dataset.side,true)});

async function start(){
  try{await data()}catch{
    indhold.innerHTML=`<section class="fejl"><h1>Siden kunne ikke hente sine tal</h1><p class="under">Tjek din forbindelse, og prøv igen.</p><button type="button" class="knap" id="igen">Prøv igen</button></section>`;
    $('#igen').addEventListener('click',start);return;
  }
  apiKilde();addEventListener('hashchange',()=>rute());rute();
}
start();
