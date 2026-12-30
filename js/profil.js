// Profilen: læser et Brawl Stars-tag og regner ud, hvad man selv bør pushe.
import {kampe} from './push.js?v=14';

export const rens=s=>s.toUpperCase().replace(/O/g,'0').replace(/[^0-9A-Z]/g,'');
export const gyldigt=s=>/^[0289PYLQGRJCUV]{3,14}$/.test(s);

// Gør filen fra data/live/spillere/ til noget, siderne kan bruge. nr er brawlers efter id.
export const pak=(p,nr)=>({...p,b:p.b.filter(x=>nr[x[0]]).map(([i,pw,t,top,g,s,ge,h])=>({b:nr[i],pw,t,top,g,s,ge,h})),k:(p.k||[]).filter(x=>nr[x[3]]).map(([tid,m,kort,i,r,plads,d])=>({tid,m,kort,b:nr[i],r,plads,d}))});

// De bedste par af brawler og åbent map til netop denne spiller.
// Vi starter med, hvor tit brawleren vinder på mappet, og trækker fra for lav power og for trofæer, der er svære at holde.
export function forslag(mig,maps,n=6){
  const min=Object.fromEntries(mig.b.map(x=>[x.b.name,x])),alle=[];
  for(const m of maps)for(const y of m.liste){
    const x=min[y.n];if(!x)continue;
    const straf=(11-(x.pw??11))*1.4+(x.t>=2000?(m.sd?1:3):0)+(x.t>=2500?(m.sd?1:4):0)-(x.t<1000?.8:0);
    alle.push({...m,x,w:y.w,score:y.w-m.midt-straf});
  }
  const ud=[],brugt=new Set();
  for(const a of alle.sort((a,b)=>b.score-a.score)){
    if(brugt.has(a.id)||brugt.has(a.x.b.name))continue;brugt.add(a.id).add(a.x.b.name);ud.push(a);if(ud.length===n)break;
  }
  return ud;
}
// Dem, der mangler færrest trofæer til næste Prestige
export const naerPrestige=(mig,n=6)=>mig.b.filter(x=>x.t>=300&&x.t<3000).map(x=>{const maal=(Math.floor(x.t/1000)+1)*1000;return{...x,maal,mangler:maal-x.t,kampe:kampe(x.t,maal,.58,true)}}).sort((a,b)=>(a.kampe<999?0:1)-(b.kampe<999?0:1)||a.mangler-b.mangler).slice(0,n);
// Stærke brawlers, som endnu ikke er på Power 11
export const opgrader=(mig,n=6)=>mig.b.filter(x=>x.pw<11&&x.b.snit).map(x=>({...x,score:x.b.snit-(11-x.pw)*.35})).sort((a,b)=>b.score-a.score).slice(0,n);
