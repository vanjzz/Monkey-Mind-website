// Lydene bliver lavet i browseren af støj og toner, så der ikke skal hentes nogen filer.
let A=null,ud=null,stop=[],nu='';
const støj=(sek=4,brun=false)=>{const b=A.createBuffer(1,A.sampleRate*sek,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;if(brun){l=(l+.02*w)/1.02;d[i]=l*3.5}else d[i]=w}for(let i=0,n=2000;i<n;i++)d[d.length-n+i]=d[d.length-n+i]*(1-i/n)+d[i]*(i/n);const s=A.createBufferSource();s.buffer=b;s.loop=true;return s};
const gain=(v,til=ud)=>{const g=A.createGain();g.gain.value=v;g.connect(til);return g},filter=(t,f,q,til)=>{const x=A.createBiquadFilter();x.type=t;x.frequency.value=f;x.Q.value=q;x.connect(til);return x};
const lag=(brun,type,f,q,v,lfo,dybde)=>{const s=støj(5,brun),g=gain(v),x=filter(type,f,q,g);s.connect(x);s.start();stop.push(()=>s.stop());if(lfo){const o=A.createOscillator(),k=A.createGain();o.frequency.value=lfo;k.gain.value=dybde*v;o.connect(k);k.connect(g.gain);o.start();stop.push(()=>o.stop())}};
const tone=(f,t,v,type='sine',til=null)=>{const o=A.createOscillator(),g=A.createGain(),n=A.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);if(til)o.frequency.exponentialRampToValueAtTime(til,n+t);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.015);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g);g.connect(ud);o.start(n);o.stop(n+t+.05)};
const gentag=(min,max,f)=>{let id;const n=()=>{id=setTimeout(()=>{if(!document.hidden)f();n()},(min+Math.random()*(max-min))*1000)};n();stop.push(()=>clearTimeout(id))};
const r=(a,b)=>a+Math.random()*(b-a),klokke=()=>{const f=[523,659,784,988,1175,1319][Math.random()*6|0]*2;tone(f,1.6,.03);tone(f*2.76,.9,.010)};
const LYD={
  lava(){lag(true,'lowpass',160,.7,.9,.13,.4);gentag(.15,.9,()=>tone(r(70,150),.16,.16,'sine',r(180,330)))},
  jungle(){lag(false,'bandpass',4200,6,.010,7,.8);lag(true,'lowpass',420,.5,.18,.09,.5);gentag(.8,3.4,()=>{const f=r(1700,3600);for(let i=0;i<r(2,5)|0;i++)setTimeout(()=>A&&tone(f*r(.95,1.05),.13,.028,'sine',f*r(1.15,1.4)),i*140)})},
  sne(){lag(true,'bandpass',420,.9,.55,.11,.7);lag(false,'bandpass',900,5,.012,.17,.8)},
  jul(){lag(true,'bandpass',380,.8,.22,.1,.6);gentag(.3,1.5,klokke)},
  halloween(){lag(true,'bandpass',260,2.5,.5,.08,.8);gentag(4,10,()=>tone(r(300,420),2.4,.03,'triangle',r(180,240)));gentag(9,20,()=>tone(62,3,.10,'sawtooth',48))},
  paaske(){gentag(.5,2.2,()=>{const f=r(2200,4200);for(let i=0;i<r(2,6)|0;i++)setTimeout(()=>A&&tone(f*r(.92,1.1),.09,.022,'sine',f*r(.8,1.3)),i*95)});lag(true,'lowpass',500,.5,.10,.1,.5)},
  oerken(){lag(true,'bandpass',340,1.2,.6,.07,.8)},rummet(){for(const f of[55,82.5,110.4])((o,g)=>{o.frequency.value=f;o.connect(g);o.start();stop.push(()=>o.stop())})(A.createOscillator(),gain(.05));gentag(2,7,()=>tone(r(700,1600),1.8,.012,'sine',r(300,2200)))},
  neonby(){lag(false,'highpass',2600,.5,.022,.2,.25);lag(true,'lowpass',120,.7,.45,.09,.3)},tokyo(){lag(false,'highpass',2200,.5,.020,.15,.3);gentag(1.2,4,()=>{const f=[440,523,587,698,784][Math.random()*5|0];tone(f,1.7,.045,'triangle')})},
  dybhav(){lag(true,'lowpass',210,.6,.8,.09,.5);gentag(.4,2,()=>tone(r(260,520),.12,.045,'sine',r(700,1200)))},dag(){lag(false,'lowpass',700,.4,.050,.12,.95);gentag(6,14,()=>{for(let i=0;i<3;i++)setTimeout(()=>A&&tone(1150,.22,.016,'triangle',820),i*260)})},
  storm(){lag(false,'lowpass',1400,.4,.055,.19,.4);lag(true,'bandpass',300,.8,.55,.1,.7);gentag(6,14,()=>{const s=støj(3,true),g=gain(.0001),x=filter('lowpass',150,.6,g),n=A.currentTime;s.connect(x);g.gain.linearRampToValueAtTime(1.3,n+.08);g.gain.exponentialRampToValueAtTime(.001,n+2.8);s.start();s.stop(n+3)})},
  is_(){lag(true,'bandpass',520,3,.20,.07,.7);gentag(.5,2.2,()=>tone(r(1800,4200),1.3,.018))},tempel(){lag(true,'lowpass',180,.6,.35,.08,.4);gentag(.5,2.4,()=>{tone(r(3000,5200),.35,.018,'triangle');setTimeout(()=>A&&tone(r(3400,5600),.28,.012,'triangle'),70)})},
};
LYD.sort=LYD.rummet;LYD.guld=LYD.tempel;LYD.rubin=LYD.lava;LYD.safir=LYD.storm;LYD.banan=LYD.jungle;LYD.eget=LYD.jungle;
export function spil(t){
  if(nu===t)return;sluk();nu=t;A??=new(window.AudioContext||window.webkitAudioContext)();A.resume();ud=A.createGain();ud.gain.value=0;ud.connect(A.destination);ud.gain.linearRampToValueAtTime(.75,A.currentTime+1.4);(LYD[t]||LYD.jungle)();
}
export function sluk(){for(const f of stop)try{f()}catch{}stop=[];nu='';try{ud?.disconnect()}catch{}ud=null}
document.addEventListener('visibilitychange',()=>{if(A&&nu)document.hidden?A.suspend():A.resume()});
