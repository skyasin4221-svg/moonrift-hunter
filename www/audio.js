// Sound: fights and menus are synthesised, music and nature are recordings in audio/ (all public domain, see licenses/audio.txt).
// Three volumes (vol): m music, n nature, s effects. Nature runs under everything, so you can hear where you are.
let ac,out,noise,mus,nat,mood=0;export let muted=false;export const vol={m:.7,n:.8,s:.8};
const load=async n=>{const d=window.AUD&&window.AUD[n];if(d){const s=atob(d),u=new Uint8Array(s.length);for(let i=0;i<u.length;i++)u[i]=s.charCodeAt(i);return u.buffer}const r=await fetch('audio/'+n+'.mp3');if(!r.ok)throw Error(n);return r.arrayBuffer()};
export function init(){if(ac){ac.resume();return}try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const m=ac.createGain(),lim=ac.createDynamicsCompressor();m.gain.value=muted?0:.9;lim.threshold.value=-8;lim.ratio.value=6;lim.connect(m);m.connect(ac.destination);
  out=ac.createGain();mus=ac.createGain();nat=ac.createGain();for(const g of[out,mus,nat])g.connect(lim);out.master=m;setVol();
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;setInterval(tick,250);startNat()}
export function mute(v){muted=v;if(out)out.master.gain.value=v?0:.9}
export function sleep(v){if(ac)v?ac.suspend():ac.resume()}
export function setMood(v){mood=v}
export function setVol(v){Object.assign(vol,v||{});if(ac){const t=ac.currentTime;mus.gain.setTargetAtTime(vol.m*.75,t,.2);nat.gain.setTargetAtTime(vol.n*1.1,t,.2);out.gain.setTargetAtTime(vol.s*.85,t,.05)}}
function tone(f,f2,t,len,type,vol,dst=out){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(dst);o.start(t);o.stop(t+len)}
function hiss(f,f2,t,len,vol,q=1,dst=out){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+len*.2);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(b);b.connect(g);g.connect(dst);s.start(t,Math.random()*.5);s.stop(t+len)}
const S={
  swing:t=>hiss(900,3200,t,.16,.28,1.4),
  hit:t=>{hiss(2600,300,t,.12,.5,.8);tone(170,50,t,.14,'triangle',.5)},
  crit:t=>{S.hit(t);tone(1400,700,t,.18,'square',.07)},
  dash:t=>hiss(400,2400,t,.24,.3,.7),
  hurt:t=>{tone(220,60,t,.25,'sawtooth',.28);hiss(800,200,t,.2,.4)},
  slam:t=>{tone(110,28,t,.6,'sine',.9);hiss(700,80,t,.45,.6,.5)},
  wave:t=>{hiss(600,5000,t,.4,.35,2);tone(330,880,t,.3,'triangle',.18)},
  perfect:t=>{tone(1320,1320,t,.7,'sine',.2);tone(1980,1980,t+.05,.8,'sine',.12)},
  bind:t=>{[146,220,293,440].forEach((f,i)=>tone(f,f*1.01,t+i*.09,1.2,'triangle',.2));hiss(200,1800,t,.9,.25,2)},
  level:t=>[587,698,880,1174].forEach((f,i)=>tone(f,f,t+i*.08,.6,'triangle',.18)),
  ult:t=>{hiss(150,6000,t,.9,.5,1.5);tone(60,240,t,.9,'sawtooth',.15)},
  bolt:t=>tone(700,220,t,.25,'square',.06),
  parry:t=>{tone(2350,2300,t,.55,'sine',.22);tone(3710,3650,t,.35,'sine',.12);tone(980,960,t,.18,'square',.06);hiss(5200,3000,t,.10,.5,1)},
  block:t=>{tone(620,410,t,.16,'triangle',.3);hiss(3000,1200,t,.09,.45,1)},
  warn:t=>{tone(1760,1760,t,.16,'sine',.14)},
  danger:t=>{tone(196,185,t,.32,'sawtooth',.16);tone(277,262,t,.32,'sawtooth',.10)},
  bell:t=>{[220,441,663,1108].forEach((f,i)=>tone(f,f*.995,t,3.2-i*.6,'sine',.2/(i+1)))},
  pick:t=>{tone(784,784,t,.09,'triangle',.16);tone(1174,1174,t+.07,.16,'triangle',.16)},
  gallop:t=>{tone(120,60,t,.07,'triangle',.25);tone(110,55,t+.09,.07,'triangle',.18)},
  ui:t=>tone(660,880,t,.1,'triangle',.15),
  roar:t=>{tone(90,45,t,1.1,'sawtooth',.4);hiss(300,120,t,1.1,.5,.8)}};
export function sfx(n){if(ac&&ac.state=='running'&&!muted)S[n](ac.currentTime)}
// ---------- nature: one seamless loop each, always running, turned up and down by env()
const LOOP={waves:40,stream:28,wind:36,birds:32,crickets:28,rain:28,storm:56},NG={};let want={};
async function startNat(){for(const n in LOOP)try{const b=await ac.decodeAudioData(await load(n)),s=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner();s.buffer=b;s.loop=true;s.loopStart=.3;s.loopEnd=.3+LOOP[n];g.gain.value=0;s.connect(g);g.connect(p);p.connect(nat);s.start(0,.3+Math.random()*8);NG[n]={g,p,s};env(want)}catch(e){console.warn('sound',n,e.message)}}
export function env(w){want=w;if(!ac)return;const t=ac.currentTime;for(const n in NG){const q=w[n]||0,k=Array.isArray(q)?q:[q,0];NG[n].g.gain.setTargetAtTime(k[0],t,.8);NG[n].p.pan.setTargetAtTime(k[1],t,.25)}}
// ---------- music: soft pieces with quiet gaps between them; a fight fades its own piece in at once and lets go slowly
const TR={calm1:1.15,calm2:.95,night:1,fight:.8,boss:.95},ply={};let cur=null,gap=6,last='',night=false,hush=0;
export const setNight=v=>{night=v},playing=()=>cur;
function track(n){if(ply[n])return ply[n];const o=ply[n]={g:ac.createGain(),el:new Audio()};o.g.gain.value=0;o.g.connect(mus);ac.createMediaElementSource(o.el).connect(o.g);o.el.loop=n=='fight'||n=='boss';o.el.onended=()=>{if(cur==n){cur=null;gap=22+Math.random()*20}};load(n).then(b=>{const raw=b.slice(0);o.el.onerror=()=>{if(o.sw)return;o.sw=1;ac.decodeAudioData(raw).then(d=>{o.buf=d;if(cur==n)go(n)}).catch(()=>{})};o.el.src=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}));o.ok=true;if(cur==n)go(n)}).catch(e=>console.warn('music',n,e.message));return o}
function go(n){const o=track(n);if(!o.ok)return;if(o.sw){if(!o.buf)return;if(!o.src){const s=o.src=ac.createBufferSource();s.buffer=o.buf;s.loop=o.el.loop;s.connect(o.g);s.onended=()=>{if(o.src==s){o.src=null;if(cur==n)o.el.onended()}};s.start()}}else{const p=o.el.play();p&&p.catch&&p.catch(()=>{})}o.g.gain.setTargetAtTime(TR[n],ac.currentTime,n=='fight'||n=='boss'?.35:2.2)}
function stop(n,s){const o=ply[n];if(!o)return;o.g.gain.setTargetAtTime(0,ac.currentTime,s);clearTimeout(o.x);o.x=setTimeout(()=>{if(cur!=n){if(o.src){const s=o.src;o.src=null;s.stop()}o.el.pause();if(n=='fight'||n=='boss')o.el.currentTime=0}},s*5000)}
function swap(n){if(cur==n)return;if(cur)stop(cur,n=='fight'||n=='boss'?.4:1.3);cur=n;if(n){clearTimeout(ply[n]&&ply[n].x);go(n)}}
function tick(){if(!ac||ac.state!='running')return;if(mood==2){hush=3;swap('boss')}else if(mood==1){hush=5;swap('fight')}else if(cur=='fight'||cur=='boss'){if((hush-=.25)<=0){swap(null);gap=8}}else if(!cur&&(gap-=.25)<=0){const n=night?'night':last=='calm1'?'calm2':'calm1';last=n;track(n);swap(n)}}
if(typeof document!='undefined')document.addEventListener('visibilitychange',()=>{for(const n in ply){const e=ply[n].el;if(document.hidden){ply[n].was=!e.paused;e.pause()}else if(ply[n].was&&cur==n)e.play().catch(()=>{})}});
// ---------- footsteps, the smith's anvil and a gull
export function foot(k,run){if(!ac||ac.state!='running'||muted)return;const t=ac.currentTime,v=(run?.17:.10)*(.8+Math.random()*.4),r=.9+Math.random()*.2;if(k=='stone'){hiss(1500*r,600,t,.05,v*1.2,1.2);tone(150*r,70,t,.05,'triangle',v*.9)}else if(k=='wood'){tone(190*r,95,t,.08,'triangle',v*2.2);hiss(700*r,300,t,.05,v*.8,1.5)}else if(k=='water'){hiss(900*r,2600,t,.2,v*1.7,.8);hiss(400*r,900,t+.05,.18,v,.8)}else if(k=='sand')hiss(2600*r,1200,t,.13,v*.9,.5);else hiss(3400*r,1500,t,.10,v*.8,.6)}
export function anvil(v){if(!ac||ac.state!='running'||muted)return;const t=ac.currentTime;for(const[f,g,l]of[[1870,.10,.9],[2790,.07,.6],[4310,.04,.35]])tone(f,f*.998,t,l,'sine',g*v);hiss(4200,2000,t,.03,.2*v,1)}
export function gull(v){if(!ac||ac.state!='running'||muted)return;let t=ac.currentTime;for(let i=0;i<2+Math.random()*3;i++){tone(1150,1650,t,.12,'triangle',.05*v,nat);tone(1650,900,t+.12,.22,'triangle',.05*v,nat);t+=.42+Math.random()*.1}}
