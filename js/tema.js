// Alt, der bevæger sig i temaerne: kanten under topbaren, rebet aben hænger i, og livet i baggrunden.
// Landskaberne selv er billeder i img/tema/, tegnet af vaerktoej/temaer/tegn.py.

const rod=document.documentElement,T2=Math.PI*2;
const ny=()=>!rod.classList.contains('klassisk')&&!rod.classList.contains('tegnet');
const tema=()=>rod.classList.contains('klassisk')?'klassisk':rod.dataset.tema||'jungle';
// i ens eget tema vælger man selv snor og baggrund
const snorNavn=()=>rod.dataset.snor||tema(),livNavn=()=>rod.dataset.verden||tema();
const stille=()=>rod.classList.contains('rolig')||matchMedia('(prefers-reduced-motion:reduce)').matches;
const neon=()=>!rod.classList.contains('uneon');
// tilfældige tal, der er ens hver gang, så lianen ikke skifter form
const frø=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const klar=(c,w,h,max=2)=>{const d=Math.min(max,devicePixelRatio||1),W=Math.round(w*d),H=Math.round(h*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);x.shadowBlur=0;x.globalAlpha=1;x.lineCap=x.lineJoin='round';return x};
const glød=(x,f,n)=>{x.shadowColor=f;x.shadowBlur=neon()?n:0};

/* ---------- blade og lianer ---------- */
function blad(x,X,Y,v,l,f){
  x.save();x.translate(X,Y);x.rotate(v);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.42,-l*.42,l,0);x.quadraticCurveTo(l*.42,l*.42,0,0);x.fillStyle=f;x.fill();
  x.beginPath();x.moveTo(l*.1,0);x.lineTo(l*.8,0);x.strokeStyle='#0003';x.lineWidth=1;x.stroke();x.restore();
}
const GRØN=['#1f7a3d','#2f9a4c','#58b84f','#176437'];
function lian(x,W,y,tyk,t,o){
  const s=o.snor??8,p=46;
  for(const[f,fase]of[['#5b3d1c',0],['#7d5a2a',Math.PI]]){
    x.beginPath();for(let a=-10;a<=W+10;a+=6){const Y=y(a)+Math.sin(a/p*T2*.5+fase)*s*.5;a<0?x.moveTo(a,Y):x.lineTo(a,Y)}
    x.strokeStyle=f;x.lineWidth=tyk;x.stroke();x.strokeStyle=fase?'#b58a4a':'#8d6a36';x.lineWidth=Math.max(1,tyk*.24);x.stroke();
  }
  const r=frø(o.frø||7);
  for(let a=6;a<W;a+=o.trin||24){
    const X=a+r()*14,op=r()<.42,v=(op?-1:1)*(.5+r()*1.3)+(r()<.5?0:Math.PI*(op?-.2:.25)),l=(o.blad||17)*(.7+r()*.7)*(op?.62:1),f=GRØN[r()*4|0];
    if(op&&o.kunNed)continue;
    blad(x,X,y(X),v+Math.sin(t*1.3+a)*.09,l,f);
  }
}

/* ---------- kanten under topbaren ---------- */
// Kanten er den linje, aben hænger i. B er dens højde, og bue(a) er, hvor meget abens vægt trækker den ned.
// spaerret(a) er sand, hvor der står et ikon eller et navn, så der kun hænger korte ting.
let bue=()=>0,spaerret=()=>false,dryp=[],tyk=22;
function lava(x,W,B,t){
  const n=Math.round(W/92),r=frø(12);
  while(dryp.length<n){const i=dryp.length;dryp.push({x:(i+.25+r()*.5)/n,w:7+r()*8,m:14+r()*(r()<.35?54:26),p:r(),s:.05+r()*.07,d:null})}
  dryp.length=n;
  const kant=a=>B-1+bue(a)+Math.sin(a/61+t*.7)*1.8+Math.sin(a/23-t*1.1);
  const g=x.createLinearGradient(0,B-22,0,B+60);g.addColorStop(0,'#ff2a0000');g.addColorStop(.12,'#b3210a99');g.addColorStop(.25,'#ff4d0a');g.addColorStop(.45,'#ff8a1c');g.addColorStop(1,'#ffd257');
  glød(x,'#ff5a0a',20);x.fillStyle=g;
  // båndet og dråberne tegnes som én figur, så lavaen hænger sammen
  x.beginPath();x.moveTo(-20,B-tyk);x.lineTo(-20,kant(0));
  const kerne=[];
  for(const d of dryp){
    const X=d.x*W,m=spaerret(X)?Math.min(9,d.m):d.m,c=stille()?(d.p*.9):((t*d.s+d.p)%1),L=m*(c<.72?Math.sin(c/.72*Math.PI/2)**1.6:1-.82*((c-.72)/.28)**.6),b=d.w*(.62+.38*Math.min(1,L/20)),Y=kant(X);
    if(!stille()&&c>=.72&&d.sidst<.72)d.d=m<12?null:{y:Y+m,v:20,r:b*.55,x:X};d.sidst=c;
    for(let a=(x._a??0);a<X-d.w*2.4;a+=12)x.lineTo(a,kant(a));
    x.lineTo(X-d.w*2.2,kant(X-d.w*2.2));
    x.bezierCurveTo(X-d.w*.8,Y+1,X-b*.52,Y+L*.25,X-b*.5,Y+L*.72);
    x.bezierCurveTo(X-b*.95,Y+L+b*.55,X+b*.95,Y+L+b*.55,X+b*.5,Y+L*.72);
    x.bezierCurveTo(X+b*.52,Y+L*.25,X+d.w*.8,Y+1,X+d.w*2.2,kant(X+d.w*2.2));
    x._a=X+d.w*2.4;kerne.push([X,Y,L,b]);
  }
  for(let a=x._a;a<W+20;a+=12)x.lineTo(a,kant(a));x._a=0;
  x.lineTo(W+20,kant(W));x.lineTo(W+20,B-tyk);x.closePath();x.fill();
  // den lyse kerne
  glød(x,'#ffb52e',8);x.strokeStyle='#fff0a8';x.lineWidth=2;x.globalAlpha=.85;
  for(const[X,Y,L,b]of kerne)if(L>9){x.beginPath();x.moveTo(X-b*.14,Y+4);x.lineTo(X-b*.16,Y+L*.82);x.stroke()}
  x.globalAlpha=1;
  x.beginPath();for(let a=-10;a<W+10;a+=14){const Y=kant(a)-6+Math.sin(a/37+t)*1.6;a<0?x.moveTo(a,Y):x.lineTo(a,Y)}x.strokeStyle='#ffc34a';x.lineWidth=2;x.stroke();
  glød(x,'#ff6a12',12);
  for(const d of dryp)if(d.d){const f=d.d;f.v+=420/30;f.y+=f.v/30;const Y=f.y,q=Math.max(0,1-(Y-B-30)/50);if(Y>B+90||q<=0){d.d=null;continue}x.globalAlpha=q;x.fillStyle='#ffb236';x.beginPath();x.ellipse(f.x,Y,f.r*.8,f.r*1.35,0,0,T2);x.fill()}
  x.globalAlpha=1;
}
function jungle(x,W,B,t){
  const y=a=>B+bue(a)+Math.sin(a/210+.6)*2+Math.sin(t*.5+a/400)*1.4,r=frø(4);
  for(let a=40;a<W;a+=118+r()*110){ // ranker, der hænger ned
    const l0=18+r()*(r()<.35?46:24),l=spaerret(a)?13:l0,v=Math.sin(t*.9+a)*.09,x0=a,y0=y(a);
    x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo(x0+Math.sin(v)*l*.4,y0+l*.5,x0+Math.sin(v)*l,y0+l);x.strokeStyle='#4f7a35';x.lineWidth=2.4;x.stroke();
    for(let j=9;j<=l;j+=9){const q=j/l;blad(x,x0+Math.sin(v)*l*q*q,y0+j,(j/9%2?.5:2.6)+v,9+r()*5,GRØN[(j/9+a|0)%4])}
  }
  lian(x,W,y,6,t,{frø:9,trin:19,blad:17});
  for(let a=150;a<W;a+=260+r()*160){ // blomster
    const Y=y(a),f=r()<.5?'#ffc93c':'#ff7bb8';glød(x,f,14);x.fillStyle=f;
    for(let i=0;i<5;i++){x.beginPath();x.ellipse(a+Math.cos(i/5*T2)*5,Y+Math.sin(i/5*T2)*5,4.6,3.2,i/5*T2,0,T2);x.fill()}
    x.shadowBlur=0;x.fillStyle='#fff7d0';x.beginPath();x.arc(a,Y,2.6,0,T2);x.fill();
  }
}
function neonby(x,W,B,t){
  const rør=(y,f,fra,til,blink=1)=>{x.globalAlpha=blink;glød(x,f,18);x.strokeStyle=f;x.lineWidth=4.5;x.beginPath();x.moveTo(fra,y+bue(fra));for(let a=fra+8;a<til;a+=8)x.lineTo(a,y+bue(a));x.lineTo(til,y+bue(til));x.stroke();if(neon())x.stroke();x.shadowBlur=0;x.strokeStyle='#ffffffd0';x.lineWidth=1.5;x.stroke();x.globalAlpha=1};
  const n=Math.max(2,Math.round(W/330)),l=W/n;
  for(let i=0;i<n;i++){
    const f=['#ff62d4','#2fe0ff','#a77bff'][i%3],k=i===n-2&&!stille()&&(t%7>6.4)?(Math.sin(t*61)>0?.3:1):1;
    rør(B-1,f,i*l+9,(i+1)*l-9,k);
    x.fillStyle='#0b0419';x.strokeStyle='#7044b5';x.lineWidth=1.5;x.beginPath();x.roundRect((i+1)*l-6,B-7+bue((i+1)*l),12,12,3);x.fill();x.stroke();
  }
  const sk=neon()?.9:.6;
  for(let i=0;i<n;i++){const a=i*l+l*.5,c=['#2fe0ff','#ffd34d','#ff62d4'][i%3];x.globalAlpha=sk;rør(B+8,c,a-l*.17,a+l*.17)}
  if(!stille()){const X=(t*260)%(W+400)-200;const g=x.createLinearGradient(X-90,0,X+90,0);g.addColorStop(0,'#fff0');g.addColorStop(.5,'#fff');g.addColorStop(1,'#fff0');x.strokeStyle=g;x.lineWidth=3;x.beginPath();x.moveTo(X-90,B-1+bue(X-90));x.lineTo(X,B-1+bue(X));x.lineTo(X+90,B-1+bue(X+90));x.stroke()}
}
function dybhav(x,W,B,t){
  const bølge=(a,k,f,h)=>B+h+bue(a)+Math.sin(a/k+t*f)*3+Math.sin(a/(k*.43)-t*f*1.4)*2.4;
  const lag=(k,f,h,c)=>{x.beginPath();x.moveTo(-10,B-tyk);for(let a=-10;a<=W+10;a+=9)x.lineTo(a,bølge(a,k,f,h));x.lineTo(W+10,B-tyk);x.closePath();const g=x.createLinearGradient(0,B-14,0,B+h+8);g.addColorStop(0,'#0a7ec900');g.addColorStop(1,c);x.fillStyle=g;x.fill()};
  lag(88,.8,12,'#1c9be08c');lag(60,-1.05,3,'#37d5ffd0');
  glød(x,'#2fe0ff',14);x.strokeStyle='#d6fbff';x.lineWidth=2.4;x.beginPath();for(let a=-10;a<=W+10;a+=9){const Y=bølge(a,60,-1.05,3);a<0?x.moveTo(a,Y):x.lineTo(a,Y)}x.stroke();x.shadowBlur=0;
  const r=frø(6);x.strokeStyle='#cff8ff';x.lineWidth=1.5;
  for(let i=0;i<W/46;i++){const X=r()*W,s=.12+r()*.2,q=(t*s+r())%1,R=1.6+r()*3.6;x.globalAlpha=Math.min(1,(1-q)*3,q*5)*.9;x.beginPath();x.arc(X+Math.sin(t*2+i)*3,B+66-q*58,R,0,T2);x.stroke()}
  x.globalAlpha=1;
}
function sort(x,W,B,t){
  const linje=(fra,til)=>{x.beginPath();x.moveTo(fra,B+bue(fra));for(let a=fra+8;a<=til;a+=8)x.lineTo(a,B+bue(a));x.stroke()};
  x.strokeStyle='#5a4a1c';x.lineWidth=2;linje(0,W);
  const X=stille()?W*.5:(Math.sin(t*.35)*.5+.5)*W,g=x.createLinearGradient(X-W*.22,0,X+W*.22,0);g.addColorStop(0,'#ffc93c00');g.addColorStop(.5,'#ffe9a8');g.addColorStop(1,'#ffc93c00');
  glød(x,'#ffc93c',16);x.strokeStyle=g;x.lineWidth=2.8;linje(X-W*.22,X+W*.22);
}
function dag(x,W,B,t){ // en strandmarkise
  const n=Math.max(8,Math.round(W/46)),w=W/n;x.shadowColor='#0b4a3a40';x.shadowBlur=10;x.shadowOffsetY=5;
  for(let i=0;i<n;i++){
    const h=13+bue((i+.5)*w)+Math.sin(t*1.6+i*.55)*1.6;x.fillStyle=i%2?'#ffffff':'#ff7a59';x.beginPath();x.moveTo(i*w,B-3);x.lineTo((i+1)*w+.5,B-3);x.lineTo((i+1)*w+.5,B+h-9);x.arc((i+.5)*w,B+h-9,w/2,0,Math.PI);x.closePath();x.fill();
  }
  x.shadowBlur=0;x.shadowOffsetY=0;x.fillStyle='#d9573a';x.fillRect(0,B-5,W,3);
}
function klassisk(x,W,B){ // det gamle kabel
  const f=getComputedStyle(rod).getPropertyValue('--lys').trim()||'#ffc93c';glød(x,f,14);x.strokeStyle=f;x.lineWidth=2.8;
  x.beginPath();x.moveTo(0,B+bue(0));for(let a=8;a<=W+8;a+=8)x.lineTo(a,B+bue(a));x.stroke();if(neon())x.stroke();
}
const KANT={klassisk,lava,jungle,neonby,dybhav,sort,dag};

/* ---------- de realistiske linjer: 3D-billeder af reb, der bliver bøjet efter abens vægt ---------- */
// Hvert billede er 1400 x 260 punkter og kan gentages. Midten af rebet ligger 68 punkter nede.
const reb={};
const hentReb=n=>reb[n]??=(()=>{const i=new Image();i.onload=()=>{
  // starten kommer med igen bagest, så der ikke er en revne, hvor billedet gentages
  if(i.naturalWidth===1400){const c=document.createElement('canvas');c.width=1440;c.height=260;const x=c.getContext('2d');x.drawImage(i,0,0);x.drawImage(i,1400,0);i.dobbelt=c}
  if(stille()&&kantC)billede(4200)};i.src=`img/snor/${n}.webp`;return i})();
const LYSER=['lava','neonby','jul','halloween','rummet'];
function snor(x,W,B,t){
  const T=snorNavn(),i=hentReb(T),g=neon()&&LYSER.includes(T)?hentReb(T+'-gloed'):null;if(!i.complete||!i.naturalWidth)return;
  const k=W<761?.29:.34,D=6,q=D/k,y=a=>B+bue(a)+Math.sin(t*.8+a/170)*.7;
  x.save();
  for(const b of g?.complete&&g.naturalWidth?[g,i]:[i])for(let a=0;a<W;a+=D){
    const y0=y(a),y1=y(a+D),sx=(a/k)%1400;x.save();x.transform(1,(y1-y0)/D,0,1,a,y0);
    x.drawImage(b.dobbelt||b,sx,0,q+1.4,260,0,-68*k,(q+1.4)*k,260*k);x.restore();
  }
  // ikonerne skal stå frit, så det, der hænger lige bag dem, bliver tonet ned
  x.globalCompositeOperation='destination-out';
  for(const[X,Y]of ikoner){const cy=Y-x.canvas.getBoundingClientRect().top,g=x.createRadialGradient(X,cy,9,X,cy,27);g.addColorStop(0,'#000c');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(X-27,Math.max(B+12,cy-27),54,54)}
  x.restore();
}
// Fra lavarebet slipper der dråber, som falder og køler af
const faldne=[];
function lavaNy(x,W,B,t){
  snor(x,W,B,t);if(stille())return;
  if(faldne.length<Math.max(3,W/230)&&Math.random()<.09){const X=Math.random()*W;if(!spaerret(X))faldne.push({X,y:B+bue(X)+14,v:12,r:2+Math.random()*2.4})}
  for(let i=faldne.length;i--;){const d=faldne[i];d.v+=15;d.y+=d.v/30;const q=1-(d.y-B-14)/120;if(q<=0){faldne.splice(i,1);continue}glød(x,'#ff5a0a',12);x.globalAlpha=Math.min(1,q*2);x.fillStyle=q>.5?'#ffb03a':'#ff6a14';x.beginPath();x.ellipse(d.X,d.y,d.r*.8,d.r*1.5,0,0,T2);x.fill()}
  x.globalAlpha=1;x.shadowBlur=0;
}


/* ---------- hvor linjen er, og hvad den hænger over ---------- */
const LINJE={klassisk:3,lava:10,jungle:8,neonby:6,dybhav:7,sort:3,dag:5};
export const linjeHoejde=()=>ny()?13:LINJE[tema()];
const tegnKant=(...a)=>ny()?(snorNavn()==='lava'?lavaNy:snor)(...a):KANT[tema()](...a);
const abe={X:0,dyk:0},telefon=()=>matchMedia('(max-width:760px)').matches;
export function saetAbe(X,dyk){abe.X=X;abe.dyk=dyk;if(stille()&&kantC)billede(4200)}
const straek=W=>a=>{const q=a<abe.X?a/Math.max(1,abe.X):(W-a)/Math.max(1,W-abe.X);const p=Math.max(0,Math.min(1,q));
  // rebet bøjer mest lige ved hånden, og resten af det giver efter
  return ny()?abe.dyk*(.38*p**1.6+.62*Math.exp(-(Math.hypot(a-abe.X,9)-9)/74))+3.5*Math.sin(Math.PI*a/W):abe.dyk*p**2.2};
let felter=[],ikoner=[];
function findFelter(){
  ikoner=[...document.querySelectorAll('.lian a>svg')].map(e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});
  felter=[...document.querySelectorAll('.lian a,.hjemlink,.valgknap>*')].map(e=>{const r=e.getBoundingClientRect(),m=r.left+r.width/2,b=e.closest('.lian')?21:r.width/2+4;return[m-b,m+b]});
}
const over=a=>felter.some(f=>a>f[0]&&a<f[1]);

/* ---------- livet i baggrunden ---------- */
const FLOD=[[[778,262],[770,330],[738,400],[742,470],[690,545],[672,640],[610,745]],[[806,266],[818,350],[806,430],[846,510],[850,600],[905,690],[930,790]],[[832,262],[868,330],[902,392],[960,450],[985,540],[1070,620],[1120,730]],[[690,545],[640,590],[560,640],[520,740]],[[846,510],[800,580],[790,680],[750,790]]];
const paaFlod=(L,q)=>{const p=q*(L.length-1),i=Math.min(L.length-2,p|0),u=p-i,[a,b]=[L[i],L[i+1]],e=(1-u)**3,f=3*u*(1-u)**2,g=3*u*u*(1-u),h=u**3,m=(a[1]+b[1])/2;return[a[0]*(e+f)+b[0]*(g+h),a[1]*e+m*(f+g)+b[1]*h]};
let P=[],R=Math.random;
const LIV={
  klassisk(){},
  lava(x,W,H,t,m){
    const[s,ox,oy]=m,k=[800*s+ox,262*s+oy],puls=.5+.5*Math.sin(t*1.7)*Math.sin(t*.63);
    if(neon()){const g=x.createRadialGradient(...k,0,...k,330*s);g.addColorStop(0,`rgba(255,190,80,${.34+.3*puls})`);g.addColorStop(1,'rgba(255,80,10,0)');x.fillStyle=g;x.fillRect(0,0,W,H)}
    // lys, der løber ned ad floderne
    for(let i=0;i<34;i++){const L=FLOD[i%5],q=(t*(.035+(i%7)*.004)+i*.137)%1,[a,b]=paaFlod(L,q);x.globalAlpha=Math.sin(q*Math.PI)*.95;glød(x,'#ffb52e',12);x.fillStyle='#fff6c8';x.beginPath();x.ellipse(a*s+ox,b*s+oy,2.6*s+1,6*s+1,0,0,T2);x.fill()}
    x.shadowBlur=0;
    while(P.length<90)P.push({});
    const ud=Math.sin(t*.37)>.55;
    P.forEach((p,i)=>{
      if(!p.l||p.a>p.l){const kr=i<44;const v=(R()-.5)*1.1,f=(ud?330:210)*(.5+R()*.6)*s;Object.assign(p,kr?{x:k[0]+(R()-.5)*50*s,y:k[1],vx:Math.sin(v)*f,vy:-Math.cos(v)*f*1.15,g:190*s,l:1.6+R()*1.6,r:1.2+R()*2.6}:{x:R()*W,y:H+10,vx:(R()-.5)*26,vy:-26-R()*60,g:-3,l:6+R()*7,r:.8+R()*2});p.a=p.nu?0:R()*p.l;if(!p.nu){p.nu=1;p.x+=p.vx*p.a;p.y+=p.vy*p.a+p.g*p.a*p.a/2}}
      const d=1/30;p.a+=d;p.vy+=p.g*d;p.x+=p.vx*d+Math.sin(t*2+i)*.3;p.y+=p.vy*d;
      x.globalAlpha=Math.max(0,1-p.a/p.l);x.fillStyle=i%3?'#ff9a30':'#ffe28a';x.beginPath();x.arc(p.x,p.y,p.r,0,T2);x.fill();
    });
  },
  jungle(x,W,H,t,m){
    const[s,ox,oy]=m;if(neon()){const X=800*s+ox,Y=410*s+oy,q=.35+.15*Math.sin(t*1.9)+.08*Math.sin(t*7.3),g=x.createRadialGradient(X,Y,0,X,Y,170*s);g.addColorStop(0,`rgba(255,214,90,${q})`);g.addColorStop(1,'rgba(255,200,60,0)');x.fillStyle=g;x.fillRect(X-200*s,Y-200*s,400*s,400*s)}
    while(P.length<46)P.push({x:R(),y:.25+R()*.75,f:R()*T2,s:.4+R()*.8,r:1.3+R()*2});
    for(const p of P){const X=(p.x+Math.sin(t*.16*p.s+p.f)*.04)*W,Y=(p.y+Math.sin(t*.23*p.s+p.f*2)*.05)*H,q=Math.max(0,Math.sin(t*p.s*1.4+p.f));x.globalAlpha=q;glød(x,'#d8ff6a',14);x.fillStyle='#f3ffb0';x.beginPath();x.arc(X,Y,p.r,0,T2);x.fill()}
  },
  neonby(x,W,H,t){
    while(P.length<Math.min(130,W/9))P.push({x:R()*1.2,y:R(),v:.9+R()*.8,l:12+R()*22,c:R()});
    x.lineWidth=1.3;
    for(const p of P){p.y+=p.v/30;if(p.y>1.05){p.y=-.05;p.x=R()*1.2}const X=(p.x-p.y*.09)*W,Y=p.y*H;x.globalAlpha=.34;x.strokeStyle=p.c<.6?'#a8dcff':p.c<.8?'#ff9ee8':'#ffe39a';x.beginPath();x.moveTo(X,Y);x.lineTo(X+p.l*.12,Y-p.l);x.stroke()}
  },
  dybhav(x,W,H,t){
    while(P.length<44)P.push({x:R(),y:R(),v:.02+R()*.05,r:1.5+R()*6,f:R()*9});
    for(const p of P){p.y-=p.v/30;if(p.y<-.03){p.y=1.03;p.x=R()}const X=p.x*W+Math.sin(t+p.f)*9,Y=p.y*H;x.globalAlpha=.6;x.strokeStyle='#c8f6ff';x.lineWidth=1.3;x.beginPath();x.arc(X,Y,p.r,0,T2);x.stroke();x.fillStyle='#ffffff';x.globalAlpha=.7;x.beginPath();x.arc(X-p.r*.35,Y-p.r*.35,p.r*.2+.4,0,T2);x.fill()}
    for(let i=0;i<9;i++){const d=i%2?1:-1,v=16+i*3,X=d>0?(t*v+i*260)%(W+160)-80:W+80-(t*v+i*230)%(W+160),Y=H*(.3+((i*37)%50)/100)+Math.sin(t*.8+i)*9,k=.6+(i%3)*.25;x.globalAlpha=.85;x.fillStyle=['#ffb13d','#ff7bb8','#7df0ff'][i%3];x.save();x.translate(X,Y);x.scale(d*k,k);x.beginPath();x.ellipse(0,0,13,7,0,0,T2);x.fill();const h=Math.sin(t*9+i)*3;x.beginPath();x.moveTo(-10,0);x.lineTo(-20,-7+h);x.lineTo(-20,7+h);x.fill();x.fillStyle='#041a3a';x.beginPath();x.arc(7,-1.5,1.5,0,T2);x.fill();x.restore()}
  },
  sort(x,W,H,t){
    while(P.length<60)P.push({x:R(),y:R(),f:R()*T2,s:.5+R()*2,r:.6+R()*1.3});
    x.fillStyle='#fff';for(const p of P){x.globalAlpha=.15+.75*Math.max(0,Math.sin(t*p.s+p.f));x.beginPath();x.arc(p.x*W,p.y*H,p.r,0,T2);x.fill()}
    const q=(t%11)/.9;if(q<1){const X=W*(.2+.5*((t/11|0)*.37%1))+q*380,Y=H*.1+q*170,g=x.createLinearGradient(X-120,Y-54,X,Y);g.addColorStop(0,'#fff0');g.addColorStop(1,'#fff');x.globalAlpha=1-q;x.strokeStyle=g;x.lineWidth=2;x.beginPath();x.moveTo(X-120,Y-54);x.lineTo(X,Y);x.stroke()}
  },
  dag(x,W,H,t){
    x.strokeStyle='#33586b';x.lineWidth=2.4;
    for(let i=0;i<7;i++){const X=(t*(15+i*2)+i*210)%(W+120)-60,Y=H*(.13+(i*29%23)/100)+Math.sin(t*.7+i)*8,f=Math.sin(t*5+i*1.7)*5,s=.7+(i%3)*.25;x.globalAlpha=.75;x.beginPath();x.moveTo(X-13*s,Y-f*s);x.quadraticCurveTo(X-6*s,Y-8*s,X,Y);x.quadraticCurveTo(X+6*s,Y-8*s,X+13*s,Y-f*s);x.stroke()}
  },
};

// De nye verdener: bløde, uskarpe partikler, så de passer til billederne
const prik=(()=>{const M={};return(f,h=.35)=>M[f+h]??=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,f);g.addColorStop(h,f+'b0');g.addColorStop(1,f+'00');x.fillStyle=g;x.fillRect(0,0,64,64);return c})()})();
const fnug=(x,b,X,Y,r,a=1)=>{x.globalAlpha=a;x.drawImage(b,X-r,Y-r,r*2,r*2)};
const sneFald=n=>(x,W,H,t)=>{
  while(P.length<Math.min(n,W/6))P.push({x:R(),y:R(),z:.25+R()**2.2,f:R()*T2});const b=prik('#ffffff',.25);
  for(const p of P){p.y+=(.0016+p.z*.0028);p.x+=Math.sin(t*.5+p.f)*.0004+.0002;if(p.y>1.04){p.y=-.04;p.x=R()}fnug(x,b,((p.x+1)%1)*W,p.y*H,1.6+p.z*5.5,.35+.55*Math.min(1,p.z))}
};
const LIV2={
  guld(){},
  lava(x,W,H,t,m){
    const[s,ox,oy]=m,k=[800*s+ox,232*s+oy];
    if(neon()){const q=.5+.5*Math.sin(t*1.7)*Math.sin(t*.63),g=x.createRadialGradient(...k,0,...k,300*s);g.addColorStop(0,`rgba(255,120,30,${.10+.20*q})`);g.addColorStop(1,'rgba(255,60,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H)}
    while(P.length<110)P.push({});const b=prik('#ff8a2a',.18),c=prik('#ffe3a0',.2),ud=Math.sin(t*.37)>.5;
    P.forEach((p,i)=>{
      if(!p.l||p.a>p.l){const kr=i<60,v=(R()-.5)*1.2,f=(ud?300:180)*(.4+R()*.7)*s;Object.assign(p,kr?{x:k[0]+(R()-.5)*60*s,y:k[1],vx:Math.sin(v)*f,vy:-Math.cos(v)*f*1.1,g:170*s,l:1.4+R()*1.8,r:1.6+R()*3}:{x:R()*W,y:H+10,vx:(R()-.5)*22,vy:-22-R()*60,g:-3,l:6+R()*7,r:1.2+R()*3.4});p.a=p.n?0:R()*p.l;if(!p.n){p.n=1;p.x+=p.vx*p.a;p.y+=p.vy*p.a+p.g*p.a*p.a/2}}
      const d=1/30;p.a+=d;p.vy+=p.g*d;p.x+=p.vx*d+Math.sin(t*2+i)*.3;p.y+=p.vy*d;const o=Math.max(0,1-p.a/p.l);fnug(x,b,p.x,p.y,p.r*2,o);fnug(x,c,p.x,p.y,p.r*.9,o);
    });
  },
  jungle(x,W,H,t){while(P.length<54)P.push({x:R(),y:.3+R()*.7,f:R()*T2,s:.4+R()*.8,r:4+R()*7});const b=prik('#d9ff70',.12);for(const p of P)fnug(x,b,(p.x+Math.sin(t*.16*p.s+p.f)*.04)*W,(p.y+Math.sin(t*.23*p.s+p.f*2)*.05)*H,p.r,Math.max(0,Math.sin(t*p.s*1.4+p.f)))},
  neonby(...a){LIV.neonby(...a)},
  dybhav(x,W,H,t){while(P.length<60)P.push({x:R(),y:R(),v:.02+R()*.05,r:1.5+R()*6,f:R()*9});for(const p of P){p.y-=p.v/30;if(p.y<-.03){p.y=1.03;p.x=R()}const X=p.x*W+Math.sin(t+p.f)*9,Y=p.y*H,g=x.createRadialGradient(X-p.r*.3,Y-p.r*.4,0,X,Y,p.r);g.addColorStop(0,'#ffffffcc');g.addColorStop(.35,'#c8f6ff22');g.addColorStop(.85,'#c8f6ff30');g.addColorStop(1,'#eaffffaa');x.globalAlpha=.75;x.fillStyle=g;x.beginPath();x.arc(X,Y,p.r,0,T2);x.fill()}},
  sort(...a){LIV.sort(...a)},dag(...a){LIV.dag(...a)},sne:sneFald(190),jul:sneFald(150),
  halloween(x,W,H,t){
    // tåge, der driver langs jorden
    const b=prik('#8a6fb0',.1);for(let i=0;i<9;i++){const X=((t*(7+i)+i*310)%(W+900))-450;fnug(x,b,X,H*(.80+(i%3)*.08),300+40*(i%4),.13)}
    x.fillStyle='#08040c';for(let i=0;i<9;i++){const v=34+i*7,X=(t*v+i*260)%(W+300)-150,Y=H*(.12+(i*37%28)/100)+Math.sin(t*1.3+i)*24,s=.5+(i%4)*.22,f=Math.sin(t*(11+i%3)+i*2)*9*s;x.globalAlpha=.9;x.beginPath();x.moveTo(X,Y-3*s);x.quadraticCurveTo(X+10*s,Y-10*s-f,X+26*s,Y-f);x.quadraticCurveTo(X+19*s,Y-1*s-f*.4,X+15*s,Y+5*s-f*.3);x.quadraticCurveTo(X+8*s,Y+1*s,X,Y+7*s);x.quadraticCurveTo(X-8*s,Y+1*s,X-15*s,Y+5*s-f*.3);x.quadraticCurveTo(X-19*s,Y-1*s-f*.4,X-26*s,Y-f);x.quadraticCurveTo(X-10*s,Y-10*s-f,X,Y-3*s);x.fill()}
  },
  paaske(x,W,H,t){while(P.length<46)P.push({x:R(),y:R(),z:.5+R(),f:R()*T2});for(const p of P){p.y+=.0011*p.z;p.x+=.0007*p.z+Math.sin(t+p.f)*.0005;if(p.y>1.03||p.x>1.03){p.y=-.03;p.x=R()*1.1-.1}x.save();x.translate(p.x*W,p.y*H);x.rotate(t*.8*p.z+p.f);x.scale(1,.35+.6*Math.abs(Math.sin(t*1.3+p.f)));x.globalAlpha=.85;x.fillStyle=p.f>3?'#ffd3de':'#ffb3c8';x.beginPath();x.ellipse(0,0,5*p.z,3.2*p.z,0,0,T2);x.fill();x.restore()}},
  oerken(x,W,H,t){const b=prik('#ffcf9a',.1);while(P.length<70)P.push({x:R(),y:.45+R()*.55,z:.4+R(),f:R()*T2});for(const p of P){p.x+=.0011*p.z;if(p.x>1.05)p.x=-.05;fnug(x,b,p.x*W,(p.y+Math.sin(t*.7+p.f)*.01)*H,1.5+p.z*2.4,.5)}for(let i=0;i<5;i++)fnug(x,b,((t*(18+i*5)+i*420)%(W+800))-400,H*(.78+(i%3)*.07),260,.10)},
  rummet(...a){LIV.sort(...a)},
  is_(x,W,H,t){while(P.length<90)P.push({x:R(),y:R(),z:.3+R(),f:R()*T2});const b=prik('#d8f6ff',.2);for(const p of P){p.y+=.0006*p.z;p.x+=Math.sin(t*.3+p.f)*.0003;if(p.y>1.03){p.y=-.03;p.x=R()}const q=Math.max(0,Math.sin(t*1.7+p.f))**6,X=p.x*W,Y=p.y*H;fnug(x,b,X,Y,2+p.z*2,.35);if(q>.05){const s=q*8*p.z;x.globalAlpha=q;x.fillStyle='#fff';x.beginPath();x.moveTo(X,Y-s);x.lineTo(X+s*.16,Y-s*.16);x.lineTo(X+s,Y);x.lineTo(X+s*.16,Y+s*.16);x.lineTo(X,Y+s);x.lineTo(X-s*.16,Y+s*.16);x.lineTo(X-s,Y);x.lineTo(X-s*.16,Y-s*.16);x.fill()}}},
  tokyo(x,W,H,t){LIV2.paaske(x,W,H,t);const b=prik('#ffb0d0',.1);for(let i=0;i<5;i++)fnug(x,b,((t*(9+i*3)+i*430)%(W+800))-400,H*(.82+(i%3)*.05),280,.07)},
  tempel(x,W,H,t){while(P.length<80)P.push({x:R(),y:R(),z:.3+R(),f:R()*T2});const b=prik('#ffd77a',.15);for(const p of P){p.y-=.0005*p.z;if(p.y<-.03){p.y=1.03;p.x=R()}fnug(x,b,(p.x+Math.sin(t*.3+p.f)*.02)*W,p.y*H,1.5+p.z*3.5,.25+.6*Math.max(0,Math.sin(t*1.3*p.z+p.f)))}},
  storm(x,W,H,t){
    while(P.length<Math.min(210,W/6))P.push({x:R()*1.4,y:R(),v:.03+R()*.03,l:16+R()*26});x.strokeStyle='#cfe0f2';x.lineWidth=1.2;x.globalAlpha=.36;x.beginPath();for(const p of P){p.y+=p.v;p.x-=p.v*.22;if(p.y>1.05){p.y=-.06;p.x=R()*1.4}const X=p.x*W,Y=p.y*H;x.moveTo(X,Y);x.lineTo(X+p.l*.22,Y-p.l)}x.stroke();
    // et fjernt lyn, der lyser blødt op bag skyerne
    const q=t%8.5;if(q<.9){const a=Math.sin(q/.9*Math.PI)*.34,X=W*(.15+.7*((t/8.5|0)*.618%1)),g=x.createRadialGradient(X,H*.2,0,X,H*.2,W*.5);g.addColorStop(0,'#dce8ff');g.addColorStop(1,'#9fc0ff00');x.globalAlpha=a;x.fillStyle=g;x.fillRect(0,0,W,H)}
  },
  rubin(){},safir(){},banan(...a){LIV2.jungle(...a)},
};

/* ---------- uret ---------- */
let kantC,rebC,livC,dryp1=[],dryp2=[],sidst=0,forrige='',nr=0;
function billede(nu){
  const t=nu/1000,T=tema();
  const id=T+ny()+livNavn();if(forrige!==id){P=[];dryp1=[];dryp2=[];forrige=id;faldne.length=0}
  const W=innerWidth,mobil=telefon();
  if(nr%30===0)findFelter();
  if(mobil){ // telefonen har menuen i bunden: aben hænger i dens overkant, og toppen har sin egen kant
    const B=kantC.parentNode.offsetHeight;if(T==='klassisk')klar(kantC,W,B+84);
    else if(kantC.getBoundingClientRect().bottom>0){bue=()=>0;spaerret=()=>false;dryp=dryp1;tyk=22;tegnKant(klar(kantC,W,B+84),W,B-(ny()?8:0),t)}
    bue=straek(W);spaerret=over;dryp=dryp2;tyk=6;tegnKant(klar(rebC,W,120),W,30+(ny()?4:LINJE[T]-0),t);
  }else{bue=straek(W);spaerret=over;dryp=dryp1;tyk=40;tegnKant(klar(kantC,W,kantC.parentNode.offsetHeight+84),W,linjeHoejde(),t)}
  if(T==='klassisk'){nr++;return}
  // på de lange sider er baggrunden dæmpet, og der tegner vi den kun hver anden gang
  if(scrollY<innerHeight*1.2||nr%2===0){const w=livC.clientWidth,h=livC.clientHeight,s=Math.max(w/1600,h/900);(ny()?LIV2[livNavn()]||LIV2.sort:LIV[T]||LIV.klassisk)(klar(livC,w,h,1.25),w,h,t,[s,(w-1600*s)/2,h-900*s])}
  nr++;
}
function tik(nu){
  if(!stille())requestAnimationFrame(tik);else koerer=false;
  if(nu-sidst<31||document.hidden)return;sidst=nu;billede(nu);
}
let koerer=false;
export function temaSkift(){nr=0;if(stille()){billede(4200)}else if(!koerer){koerer=true;requestAnimationFrame(tik)}}
export function startTema(kant,liv,reb){
  kantC=kant;rebC=reb;livC=liv;temaSkift();
  addEventListener('resize',()=>{nr=0;if(stille())billede(4200)});
  let v=0;addEventListener('scroll',()=>{if(!v)v=requestAnimationFrame(()=>{v=0;rod.style.setProperty('--rul',Math.min(1,scrollY/700).toFixed(3))})},{passive:true});
}
