// All sound is synthesised, so there are no audio files to license.
let ac,out,noise,mus,step=0,next=0,mood=0;export let muted=false;
export function init(){if(ac){ac.resume();return}try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  out=ac.createDynamicsCompressor();const m=ac.createGain();m.gain.value=muted?0:.7;out.connect(m);m.connect(ac.destination);out.master=m;mus=ac.createGain();mus.gain.value=.32;mus.connect(out);
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;next=ac.currentTime+.1;setInterval(tick,60)}
export function mute(v){muted=v;if(out)out.master.gain.value=v?0:.7}
export function sleep(v){if(ac)v?ac.suspend():ac.resume()}
export function setMood(v){mood=v}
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
const N=[146.8,155.6,196,220,261.6,293.7,311.1,392,440],_=-1;
const L=[[5,_,_,3,4,_,3,_,2,_,3,_,0,_,_,_],[5,_,6,_,7,_,6,5,4,_,3,_,4,_,_,_],[8,_,_,7,6,_,5,_,6,_,4,_,3,_,_,_],[2,_,3,_,5,_,4,3,2,_,0,_,0,_,_,_]],B=[73.4,58.3,65.4,55];
function tick(){if(!ac||ac.state!='running')return;const d=60/(mood==2?132:mood?112:58)/4;if(next<ac.currentTime-.5)next=ac.currentTime;
  while(next<ac.currentTime+.2){const s=step%16,bar=(step>>4)%4,n=L[bar][s];
    if(n>=0&&(mood||s%4==0)){tone(N[n]*2,0,next,.5,'triangle',.2,mus);tone(N[n]*4.01,0,next,.12,'sine',.08,mus)}
    if(s==0){tone(B[bar]*2,B[bar]*2.003,next,d*16,'triangle',.22,mus);tone(B[bar]*3,B[bar]*3.003,next,d*16,'sine',.12,mus)}
    if(mood){if(s%8==0||s==6||(mood==2&&s%4==2))tone(120,42,next,.22,'sine',.75,mus);if(s%8==4)hiss(1800,900,next,.12,.4,.7,mus);if(s%2==0)hiss(7000,8000,next,.04,.12,1,mus);if(s%4==2)tone(B[bar],B[bar]*1.001,next,.18,'sawtooth',.2,mus)}
    next+=d;step++}}
