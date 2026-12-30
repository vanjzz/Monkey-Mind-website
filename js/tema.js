// Alt, der bevæger sig i temaerne: kanten under topbaren, rebet aben hænger i, og livet i baggrunden.
// Landskaberne selv er billeder i img/tema/, tegnet af vaerktoej/temaer/tegn.py.

const rod=document.documentElement,T2=Math.PI*2;
const tema=()=>rod.classList.contains('klassisk')?'klassisk':rod.dataset.tema||'jungle';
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

/* ---------- hvor linjen er, og hvad den hænger over ---------- */
const LINJE={klassisk:3,lava:10,jungle:8,neonby:6,dybhav:7,sort:3,dag:5};
export const linjeHoejde=()=>LINJE[tema()];
const abe={X:0,dyk:0},telefon=()=>matchMedia('(max-width:760px)').matches;
export function saetAbe(X,dyk){abe.X=X;abe.dyk=dyk;if(stille()&&kantC)billede(4200)}
const straek=W=>a=>{const q=a<abe.X?a/Math.max(1,abe.X):(W-a)/Math.max(1,W-abe.X);return abe.dyk*Math.max(0,Math.min(1,q))**2.2};
let felter=[];
function findFelter(){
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

/* ---------- uret ---------- */
let kantC,rebC,livC,dryp1=[],dryp2=[],sidst=0,forrige='',nr=0;
function billede(nu){
  const t=nu/1000,T=tema();
  if(forrige!==T){P=[];dryp1=[];dryp2=[];forrige=T}
  const W=innerWidth,mobil=telefon();
  if(nr%30===0)findFelter();
  if(mobil){ // telefonen har menuen i bunden: aben hænger i dens overkant, og toppen har sin egen kant
    const B=kantC.parentNode.offsetHeight;if(T==='klassisk')klar(kantC,W,B+84);
    else if(kantC.getBoundingClientRect().bottom>0){bue=()=>0;spaerret=()=>false;dryp=dryp1;tyk=22;KANT[T](klar(kantC,W,B+84),W,B,t)}
    bue=straek(W);spaerret=over;dryp=dryp2;tyk=6;KANT[T](klar(rebC,W,96),W,20+LINJE[T],t);
  }else{bue=straek(W);spaerret=over;dryp=dryp1;tyk=40;KANT[T](klar(kantC,W,kantC.parentNode.offsetHeight+84),W,LINJE[T],t)}
  if(T==='klassisk'){nr++;return}
  // på de lange sider er baggrunden dæmpet, og der tegner vi den kun hver anden gang
  if(scrollY<innerHeight*1.2||nr%2===0){const w=livC.clientWidth,h=livC.clientHeight,s=Math.max(w/1600,h/900);LIV[T](klar(livC,w,h,1.25),w,h,t,[s,(w-1600*s)/2,h-900*s])}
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
