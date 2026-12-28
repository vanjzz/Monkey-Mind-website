// Trofæer pr. kamp på én brawler: [fra, vundet 3v3, tabt 3v3]. Tabel fra december 2026.
export const TRIN=[[0,10,0],[50,10,1],[300,10,2],[600,10,3],[800,10,4],[1000,10,5],[1100,10,6],[1200,10,7],[1300,10,8],[1500,10,9],[1800,10,10],[2000,8,10],[2500,6,10],[2800,4,10],[3000,2,10],[3100,1,10],[4000,1,15]];

export const trin=t=>TRIN.reduce((a,r)=>r[0]<=t?r:a,TRIN[0]);

// Win streak giver +1 ekstra fra anden sejr i træk og op til +10. Kun under 2.000 trofæer.
// Gennemsnit pr. kamp, når man vinder med chancen p: p² + p³ + ... + p¹¹
export const streakBonus=p=>{let s=0;for(let j=2;j<=11;j++)s+=p**j;return s};

export const gevinst=(t,p,streak)=>{const[,v,l]=trin(t);return p*v-(1-p)*l+(streak&&t<2000?streakBonus(p):0)};

// Så mange kampe tager det i gennemsnit. Infinity betyder, at man ikke når dertil.
export function kampe(fra,til,p,streak){
  let n=0,t=fra;
  while(t<til){
    const g=gevinst(t,p,streak);
    if(g<=0.02)return Infinity;
    const naeste=TRIN.find(r=>r[0]>t);
    const m=Math.min(naeste?naeste[0]:Infinity,til);
    n+=(m-t)/g;t=m;
  }
  return n;
}

// Så ofte skal man vinde for ikke at tabe trofæer.
export const nulpunkt=t=>{const[,v,l]=trin(t);return l/(v+l)};

// Det sted, hvor man i gennemsnit holder op med at stige i 3v3.
export const loft=(p,streak)=>{const r=TRIN.find(r=>gevinst(r[0],p,streak)<=0.02);return r?r[0]:Infinity};

// Den samlede tabel, som vises på siden.
export const TABEL=[
 {fra:0,til:999,v:'+10',l:'0 til −4',s:null},
 {fra:1000,til:1999,v:'+10',l:'−5 til −10',s:['+13','+5','−6 til −12']},
 {fra:2000,til:2499,v:'+8',l:'−10',s:['+10','+4','−12']},
 {fra:2500,til:2799,v:'+6',l:'−10',s:['+8','+3 til +1','−12']},
 {fra:2800,til:2999,v:'+4',l:'−10',s:['+5','0','−12']},
 {fra:3000,til:3099,v:'+2',l:'−10',s:['+4','0','−12']},
 {fra:3100,til:Infinity,v:'+1',l:'−10',s:['+3','−1','−12']},
];
