// Kør: node vaerktoej/test_push.mjs
import {kampe,nulpunkt,streakBonus} from '../js/push.js';
const ens=(navn,a,b)=>{const ok=JSON.stringify(a)===JSON.stringify(b);console.log(ok?'ok  ':'FEJL',navn,a);if(!ok)process.exitCode=1};
const p=[.6,.65,.7];
ens('kampe fra 0 til 1.000',p.map(x=>Math.round(kampe(0,1000,x,false))),[198,176,159]);
ens('kampe fra 1.000 til 2.000',p.map(x=>Math.round(kampe(1000,2000,x,false))),[380,279,221]);
ens('nulpunkt i procent',[1800,2000,2500,2800,3000,3100].map(t=>+(nulpunkt(t)*100).toFixed(1)),[50,55.6,62.5,71.4,83.3,90.9]);
ens('win streak ved 60 %',+streakBonus(.6).toFixed(3),.895);
