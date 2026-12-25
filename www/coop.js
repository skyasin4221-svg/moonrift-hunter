// Two hunters, one island: online co-op over WebRTC (PeerJS and its free public broker).
// The host simulates foes and bosses. Each player simulates their own hero. Every blow is judged on the screen of the player it lands on.
// Everything that arrives from the other side is untrusted: see "checking what arrives".
const VER=1,PRE='moonrift-',ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',KEY='moonrift-together';
const BN='hips spine head armL foreL armR foreR wpn thighL shinL thighR shinR footL footR'.split(' '),PLEN=(BN.length*3+2)*2;
const HS=['move','atk','heavy','exec','dash','throw','moon','dance','heal','hurt','kneel','dead','down','emote','duel','parry','bow','air'],FS=['idle','hunt','hurt','open','dead','duel','intro','fight','air'],MEN=['raider','lancer','archer','brute'];
const ACTS=['','open','lower','rear','slam','sweepL','sweepR','tail','tuck','bite','air','swingR','swingL','both','shield','spin','crouch','rev','wings','peck','dive'];
const HEAR=new Set('swing hit crit dash hurt slam wave perfect bind ult bolt parry block warn danger bell gallop roar'.split(' '));
const TINTS=[['Plain',null,'#f3e8d2'],['Crimson','#7e2a22','#c84a3a'],['Gold','#8a6420','#d8a03c'],['Moss','#3c5a2c','#6c9a4c'],['Lake','#23447e','#4478c8'],['Plum','#5a3a78','#9464c0']];
const EMO=[['wave','Wave',2.4],['bow','Bow',2.2],['cheer','Cheer',2.4],['sit','Sit',1e9],['hug','Hug',3.2]];
const HOLD=25; // seconds a fallen hunter can be helped up

// ---------- a pose in 88 letters: 14 bones, lift and off hand, 12 bits each
const A64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',D64=new Int8Array(128).fill(-1);for(let i=0;i<64;i++)D64[A64.charCodeAt(i)]=i;
const NIL=[0,0,0];function pack(c){let s='';const put=v=>{const n=Math.max(0,Math.min(4095,Math.round((v+4)*511.875)))||0;s+=A64[n>>6]+A64[n&63]};for(const b of BN){const r=c.cur[b]||NIL;put(r[0]);put(r[1]);put(r[2])}put(c.lift);put(c.two);return s}
function unpack(s){if(typeof s!='string'||s.length!=PLEN)return null;const o=new Float32Array(PLEN/2);for(let i=0;i<o.length;i++){const a=D64[s.charCodeAt(i*2)&127],b=D64[s.charCodeAt(i*2+1)&127];if(a<0||b<0)return null;o[i]=((a<<6)|b)/511.875-4}return o}
// ---------- checking what arrives
const num=(v,a,b,d=0)=>typeof v=='number'&&Number.isFinite(v)?Math.min(b,Math.max(a,v)):d,int=(v,a,b,d=0)=>Math.round(num(v,a,b,d)),px=v=>num(v,-6000,6000),py=v=>num(v,-60,400),ya=v=>num(v,-1e4,1e4),hue=v=>typeof v=='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:'#ffd0a0';
const cleanName=v=>(typeof v=='string'?v:'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g,'').trim().slice(0,16)||'Hunter',cleanCode=v=>(typeof v=='string'?v:'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
function plain(v,depth=0,n={c:0}){if(++n.c>400||depth>5)return null;if(v===null||typeof v=='boolean')return v;if(typeof v=='number')return num(v,-1e7,1e7);if(typeof v=='string')return v.slice(0,300);if(Array.isArray(v))return v.slice(0,200).map(q=>plain(q,depth+1,n));if(typeof v=='object'){const o={};for(const k of Object.keys(v).slice(0,40))if(!/^(__proto__|prototype|constructor)$/.test(k)&&k.length<40)o[k]=plain(v[k],depth+1,n);return o}return null}
const r2=v=>typeof v=='number'?Math.round(v*100)/100:v;

export default X=>{
  const {co,core,T,net,$,clamp,hyp,ang,rnd}=X; // co: hooks inside game.js
  let Peer=null,peer=null,conn=null,fast=null,phase='idle',note='',code='',pend=null,friendMeta=null,lastRx=0,rtt=0,lagMs=0,retry=null,retryN=0,rateN=0,rateT=0,warnN=0,quiet=false;
  let prefs={name:'',tint:0,body:'he',code:''};try{const p=JSON.parse(localStorage.getItem(KEY));if(p&&typeof p=='object')prefs={name:cleanName(p.name)=='Hunter'?'':cleanName(p.name),tint:int(p.tint,0,TINTS.length-1),body:p.body=='she'?'she':'he',code:cleanCode(p.code)}}catch(e){}
  if(X.save.body=='he'||X.save.body=='she')prefs.body=X.save.body;
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch(e){}};
  const rand=(n,abc)=>{let s='';const b=new Uint8Array(1),lim=256-256%abc.length;while(s.length<n){crypto.getRandomValues(b);if(b[0]<lim)s+=abc[b[0]%abc.length]}return s},tok=rand(20,A64);
  const lag=new URLSearchParams(location.search).get('lag');if(lag)lagMs=clamp(+lag||0,0,1000);

  // ---------- the other hunter
  let av=null,fh=null,buf=[],waitFirst=false,downT=0,endT=0,raise=false,emo=null;
  const tl={now:0,new:0,delay:.16,on:false},evq=[],ones=new Map(),outE=[],outA=[],dead=new Set();let tP=0,tS=0,tI=0,lastSnap=0,snaps=[];
  const stamp=()=>Math.round(X.time*1000);
  const poseObj=()=>{const o={lift:[0],two:0};for(const b of BN)o[b]=[0,0,0];return o};
  const lerpPose=(o,a,b,k)=>{if(!b)b=a;let i=0;for(const n of BN){const r=o[n];for(let j=0;j<3;j++,i++)r[j]=a[i]+(b[i]-a[i])*k}o.lift[0]=a[i]+(b[i]-a[i])*k;i++;o.two=a[i]+(b[i]-a[i])*k;return o};
  function tintOn(c,i){const u=c&&c.u&&c.u.uTint;if(!u||!u.value)return;c.tint0??=u.value.clone?u.value.clone():u.value;const h=TINTS[i][1];if(!h){if(u.value.copy)u.value.copy(c.tint0);return}const k=new T.Color(h);if(u.value.isColor)u.value.copy(k);else if(u.value.isVector3)u.value.set(k.r,k.g,k.b);else if(u.value.isVector4)u.value.set(k.r,k.g,k.b,1)}
  const TYPE=/^[a-zA-Z][a-zA-Z0-9]{0,15}$/;
  function make(type){for(const t of[type,'hero'])try{return X.makeChar(t,1,X.save.q<1)}catch(e){}return null}
  function setAvatar(type){const c=make(type);if(!c)return;if(av){X.scene.remove(av.c.g);av.c.dispose();av.c=c;av.type=type}else{av={c,type,x:0,y:0,z:0,yaw:0,spin:0,tip:0,hop:0,alt:0,flash:0,R:.4,h:1.8,state:'move',pal:true,vf:0,vr:0,pose:poseObj()};co.avatar=av}X.scene.add(c.g);tintFriend()}
  // two hunters in the same colour are hard to tell apart, so the friend is shown in another one
  function tintFriend(){if(!av)return;let i=friendMeta?friendMeta.tint:0;if(i==prefs.tint)i=i%(TINTS.length-1)+1;tintOn(av.c,i)}
  function dropAvatar(){if(av){X.scene.remove(av.c.g);av.c.dispose();av=null}co.avatar=null;if(fh){X.scene.remove(fh.g);fh.dispose&&fh.dispose();fh=null}}

  // ---------- sending
  const wire=(o,quick)=>{if(!conn||!conn.open)return;const s=JSON.stringify(o),c=conn,go=()=>{try{if(quick&&fast&&fast.readyState=='open'){if(fast.bufferedAmount<60000)fast.send(s)}else if(!quick||c.dataChannel.bufferedAmount<200000)c.send(s)}catch(e){}};if(lagMs)setTimeout(go,lagMs);else go()};
  // told by game.js: something the simulated one (w) just did
  co.cast=(w,a)=>{const own=w===X.hero,f=co.friend;if(!f||(outE.length>160&&!'KWC'.includes(a[0])))return;if(!own&&a[0]!='W'&&a[0]!='C'&&hyp(w.x-f.x,w.z-f.z)>(a[0]=='K'?140:80))return;
    if(a[0]=='h'&&hyp(a[1]-f.x,a[2]-f.z)>a[3]+9)return;if(a[0]=='f'&&!HEAR.has(a[1]))return;outE.push([stamp(),own?0:w.id||0,...a.map(r2)])};
  co.over=()=>{if(co.host)outE.push([stamp(),1,'O'])};
  // what the guest does to foes
  const act=(...a)=>outA.push(a.map(r2));
  co.hit=(e,d,s,o,guarded)=>{e.hold=X.time+.5;act('d',e.id,d,s,(o.heavy?1:0)|(o.moon?2:0)|(o.kun?4:0)|(guarded?8:0)|(o.lift?16:0)|(o.down?32:0)|(o.juggle?64:0),o.kb||0)};
  co.stag=(e,n,parry)=>{if(parry)act('y',e.id,n)};co.exec=e=>{e.hp=1;act('x',e.id)};

  // ---------- host: whom a foe goes for, and where camps are needed
  co.prey=e=>{const h=X.hero,f=co.friend;if(!f||e.noKill)return h;const a=core.up(h)&&X.mode=='play',b=core.up(f)&&!f.busy;if(!b)return h;if(!a)return e.tgt=f;const p=hyp(e.x-h.x,e.z-h.z),q=hyp(e.x-f.x,e.z-f.z);if(e.tgt===f?p<q*.7-1:!(q<p*.7-1))return e.tgt=h;return e.tgt=f};
  co.wants=s=>!!co.friend&&!co.friend.done.has(X.sites.indexOf(s));
  co.keep=e=>!X.boss&&!!co.friend&&core.up(co.friend)&&hyp(e.x-co.friend.x,e.z-co.friend.z)<70;
  function rowOf(e){const st=Math.max(0,FS.indexOf(e.state)),fl=(e.alert?1:0)|(e.gen?2:0)|(e.redAtk?4:0)|(e.soft?8:0)|(e.frontT>0?16:0)|(e.hidden?32:0)|(e.fly?64:0)|(e.guardUp>0?128:0),h=[e.id,e.boss?1:0,e.boss?X.boss?X.boss.n:0:MEN.indexOf(e.type),r2(e.x),r2(e.y+(e.boss?0:e.hop||0)),r2(e.z),r2(ang(e.yaw)),Math.round(e.hp),Math.round(e.max),Math.round(e.stag),Math.round(e.stagMax),st,fl,e.c.b&&e.c.cur?pack(e.c):''];
    if(e.boss){let w=0;if(e.warn&&e.warn.net){const m=e.warn.m,n=e.warn.net;w=[e.warn.nid??=++warnN,n[0],r2(n[1]),r2(n[2]),n[3],r2(m.position.x),r2(m.position.z),r2(m.rotation.y),r2(e.warn.k||0)]}h.push(Math.max(0,ACTS.indexOf(e.a||'')),r2(e.k||0),r2(e.gen?e.v:hyp(e.x-(e.sx??e.x),e.z-(e.sz??e.z))/Math.max(.05,X.time-(e.sT||0))),r2(e.under||0),r2(e.up||0),r2(e.pitch||0),r2(e.hop||0),r2(e.alt||0),r2(e.spin||0),w,e.flm?e.flm.map(r2):0,e.shots||0);e.sx=e.x;e.sz=e.z;e.sT=X.time}return h}
  function sendFoes(){const f=co.friend,L=[];for(const e of X.foes){if(e.noKill||e.pup||!e.id)continue;if(e.boss){if(!X.boss||!X.boss.list.includes(e))continue}else if(MEN.indexOf(e.type)<0||hyp(e.x-f.x,e.z-f.z)>120)continue;L.push(e)}
    if(L.length>18){L.sort((a,b)=>(b.boss?1:0)-(a.boss?1:0)||hyp(a.x-f.x,a.z-f.z)-hyp(b.x-f.x,b.z-f.z));L.length=18}wire({k:'s',t:stamp(),f:L.map(rowOf)},true)}
  function sendHero(){const h=X.hero,q=X.horse,near=q&&hyp(q.x-h.x,q.z-h.z)<80,busy=X.mode!='play'||!!X.control;let st=HS.indexOf(h.state);if(st<0)st=0;wire({k:'p',t:stamp(),a:[r2(h.x),r2(h.y),r2(h.z),r2(ang(h.yaw)),r2((h.spin||0)%6.2832),r2(h.tip||0),r2(h.hop||0),Math.round(h.hp),Math.round(h.max),st,(q&&q.on?1:0)|(near?2:0)|(busy?4:0)|(h.block?8:0)|(h.flash>.5?16:0)|(X.mode=='play'?0:32)|(h.bow?64:0)|(h.aim?128:0)|(h.c.sheathed?256:0),near?r2(q.x):0,near?r2(q.y):0,near?r2(q.z):0,near?r2(ang(q.yaw)):0,near?r2(q.v):0],m:X.heroType,b:pack(h.c)},true)}
  function doneSites(){const s=X.save,L=[];X.sites.forEach((q,i)=>{if((q.kind=='camp'&&s.camps[q.name])||(q.kind=='well'&&s.wells[q.x|0]))L.push(i)});return L}
  const sendInfo=()=>wire({k:'i',p:Math.round(performance.now()),d:Math.round(X.world.tod*1e5)/1e5,w:r2(X.clock.value),c:doneSites()});

  // ---------- receiving
  function hear(c,raw){if(c!==conn&&!(pend&&c===pend.c))return;if(typeof raw!='string'||raw.length>24000)return;const n=performance.now();if(n-rateT>1000){rateT=n;rateN=0}if(++rateN>400)return;let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||typeof m!='object'||typeof m.k!='string')return;try{take(c,m)}catch(e){console.error('coop',e)}}
  function take(c,m){
    if(!co.on||c!==conn){shake(c,m);return}lastRx=performance.now();
    switch(m.k){
      case'p':hero(m);break;case's':if(co.guest)foes(m);break;
      case'e':if(Array.isArray(m.l)){for(const q of m.l.slice(0,220))if(Array.isArray(q)&&q.length<24){const t=num(q[0],0,1e10)/1000;evq.push({t,q});if(t>tl.new&&t<tl.new+30)tl.new=t}if(evq.length>800)evq.splice(0,evq.length-800)}break;
      case'a':if(Array.isArray(m.l))for(const q of m.l.slice(0,60))if(Array.isArray(q))action(q);break;
      case'i':{const f=co.friend;if(!f)break;f.done=new Set((Array.isArray(m.c)?m.c:[]).slice(0,200).map(v=>int(v,0,999,-1)));if(co.guest){const t=num(m.d,0,1e6),w=X.world,d=((t-w.tod)%1+1.5)%1-.5;w.tod+=Math.abs(d)>.02?d:d*.3;if(w.tod<0)w.tod+=1;const k=num(m.w,0,1e8);if(Math.abs(X.clock.value-k)>.6)X.clock.value=k}wire({k:'r',t:num(m.p,0,1e12)});break}
      case'r':{const d=performance.now()-num(m.t,0,1e12);if(d>=0&&d<5000)rtt=rtt?rtt+(d-rtt)*.3:d;break}
      case'x':if(typeof m.n=='string'&&m.n.length<=24)net.hear(m.n,plain(m.d));break;
      case'bye':unlink('left');break}}
  function hero(m){const a=m.a;if(!Array.isArray(a)||a.length<16)return;const t=num(m.t,0,1e10)/1000,b=unpack(m.b),o0=buf[buf.length-1];if(!b||(o0&&t<=o0.t&&t>o0.t-5))return;if(o0&&t<=o0.t)buf=[];
    const p={t,at:performance.now(),x:px(a[0]),y:py(a[1]),z:px(a[2]),yaw:ya(a[3]),spin:num(a[4],-20,20),tip:num(a[5],-20,20),hop:num(a[6],-2,30),hp:num(a[7],0,9999),max:num(a[8],1,9999,100),st:HS[int(a[9],0,HS.length-1)],fl:int(a[10],0,1023),hx:px(a[11]),hy:py(a[12]),hz:px(a[13]),hyaw:ya(a[14]),hv:num(a[15],-30,30),b};
    const o=buf[buf.length-1],f=co.friend;p.vx=o?clamp((p.x-o.x)/(p.t-o.t),-25,25):0;p.vz=o?clamp((p.z-o.z)/(p.t-o.t),-25,25):0;buf.push(p);if(buf.length>30)buf.shift();if(!tl.on){tl.on=true;tl.new=t;tl.now=t-tl.delay}if(t>tl.new||t<tl.new-5)tl.new=t;
    const ty=typeof m.m=='string'&&TYPE.test(m.m)?m.m:'hero';if(!av||ty!=av.type)setAvatar(ty);
    f.state=p.st;f.hp=p.hp;f.max=p.max;f.busy=!!(p.fl&4);f.yaw=p.yaw;f.pvx=p.vx;f.pvz=p.vz;f.last=p;aim();if(waitFirst){waitFirst=false;if(co.guest)beside()}}
  // where the friend probably is right now, for foes to aim at
  function aim(){const f=co.friend,p=f&&f.last;if(!p)return;const k=Math.min(.3,(performance.now()-p.at)/1000+rtt/2000);f.x=p.x+p.vx*k;f.z=p.z+p.vz*k;f.y=p.y}
  function foes(m){if(!Array.isArray(m.f))return;const t=num(m.t,0,1e10)/1000;if(t<=lastSnap&&t>lastSnap-5)return;lastSnap=t;if(t>tl.new)tl.new=t;const S=new Map();for(const a of m.f.slice(0,24)){if(!Array.isArray(a)||a.length<14)continue;const id=int(a[0],1,1e9),boss=a[1]===1,ty=int(a[2],0,boss?11:3);const r={t,id,boss,ty,x:px(a[3]),y:py(a[4]),z:px(a[5]),yaw:ya(a[6]),hp:num(a[7],0,1e6),max:num(a[8],1,1e6,1),stag:num(a[9],0,1e4),stagMax:num(a[10],1,1e4,1),st:FS[int(a[11],0,FS.length-1)],fl:int(a[12],0,255),b:a[13]?unpack(a[13]):null};
      if(boss){r.a=ACTS[int(a[14],0,ACTS.length-1)]||null;r.k=num(a[15],0,1);r.v=num(a[16],-40,40);r.under=num(a[17],0,12);r.up=num(a[18],0,3);r.pitch=num(a[19],-4,4);r.hop=num(a[20],0,30);r.alt=num(a[21],0,30);r.spin=num(a[22],-1e4,1e4);const w=a[23];r.w=Array.isArray(w)&&w.length>8?{id:int(w[0],0,1e9),kind:w[1]===1?1:0,R:num(w[2],.2,40,1),arc:num(w[3],0,10),c:hue(w[4]),x:px(w[5]),z:px(w[6]),yaw:ya(w[7]),k:num(w[8],0,1)}:null;const f=a[24];r.f=Array.isArray(f)?[num(f[0],1,20,5),num(f[1],.1,6.3,1),hue(f[2])]:null;r.shots=int(a[25],0,9)}
      S.set(id,r)}
    snaps.push({t,S});if(snaps.length>12)snaps.shift()}

  // ---------- guest: foes as puppets
  const PU={next:()=>({done:false})};
  function syncFoes(){const T_=tl.now;let i=-1;for(let j=snaps.length-1;j>=0;j--)if(snaps[j].t<=T_){i=j;break}if(i<0)return;const A=snaps[i],B=snaps[i+1];for(const e of[...X.foes])if(e.pup){const a=A.S.get(e.id);if(!a){if(e.state!='dead'&&(e.gone??=T_)<T_-.45&&!e.boss)X.removeFoe(e);continue}e.gone=undefined;e.ra=a;e.rb=B&&B.S.get(e.id)||null}
    for(const a of A.S.values())if(!a.boss&&a.st!='dead'&&!dead.has(a.id)&&!X.foes.some(e=>e.pup&&e.id===a.id)){const e=X.spawnMan(MEN[a.ty],a.x,a.z,null);e.id=a.id;e.pup=true;e.ra=a;e.hp=a.hp;e.max=a.max;e.yaw=a.yaw;e.state=a.st}}
  co.pup=(e,dt)=>{const a=e.ra,T_=tl.now;e.t+=dt;if(!a){if(e.boss&&e.c.biped)X.setPose(e.c,X.guard(3,X.time),10,dt);return}const b=e.rb,k=b&&b.t>a.t?clamp((T_-a.t)/(b.t-a.t),0,1):0,L=n=>b?a[n]+(b[n]-a[n])*k:a[n],h=X.hero;
    if(e.state=='dead'){if(a.st!='dead'&&a.t>(e.deadAt||0)+.3){e.state='fight';e.t=0;e.dis=0;e.hp=a.hp}else{if(!e.boss){if(e.t>2.6)e.dis=(e.dis||0)+dt*1.2;X.setPose(e.c,X.POSE.dead,7,dt);X.cloth(e.c,0,0,0,0,.4,dt);e.y+=(Math.max(X.ground(e.x,e.z),X.waterAt(e.x,e.z)-1.1)-e.y)*Math.min(1,dt*9);if(e.t>3.5)X.removeFoe(e);return}if(e.t>1.5)e.dis=(e.dis||0)+dt*.55;if(Math.random()<dt*24&&e.t<2.6)X.spark(e.x+rnd(-1,1),e.y+rnd(.4,e.h*.7),e.z+rnd(-1,1),6,'#ffb45a',5,.2);if(!X.boss&&e.t>4){X.removeFoe(e);return}}}
    else if(a.st!=e.state){const o=e.state;e.state=a.st;e.t=0;if(a.st=='open'){X.ring(e.x,e.y,e.z,e.boss?5:2.4,'#ffc24a',.6);X.num(e.x,e.y+(e.h||1.9)+.5,e.z,e.boss?'Broken':'Open','#ffc24a',true)}if(o=='intro')$('bars').classList.remove('on')}
    const x0=e.x,z0=e.z,far=b&&hyp(b.x-a.x,b.z-a.z)>9;e.x=far?a.x:L('x');e.y=far?a.y:L('y');e.z=far?a.z:L('z');e.yaw=b?a.yaw+ang(b.yaw-a.yaw)*k:a.yaw;const hp=L('hp');if(!(e.hold>X.time)){if(hp<e.hp-2)e.flash=Math.max(e.flash||0,.8);e.hp=e.state=='dead'?0:Math.max(1,hp)}e.max=a.max;e.stag=a.stag;e.stagMax=a.stagMax;const f=a.fl;e.alert=!!(f&1);e.gen=f&2?PU:null;e.att=!!(f&2);e.redAtk=!!(f&4);e.soft=!!(f&8);e.frontT=f&16?1:0;e.hidden=!!(f&32);e.fly=!!(f&64);
    const v=dt>0?Math.min(30,hyp(e.x-x0,e.z-z0)/dt):0,m=Math.sin(e.yaw)*(e.x-x0)+Math.cos(e.yaw)*(e.z-z0)<0?-1:1;
    if(a.b&&e.c.cur){lerpPose(e.po??=poseObj(),a.b,b&&b.b,k);X.setPose(e.c,e.po,60,dt);X.cloth(e.c,Math.min(9,v)*m,0,0,0,.45,dt)}
    if(e.boss){e.hop=L('hop');e.alt=L('alt');e.spin=L('spin');e.shots=a.shots;if(!e.c.biped)e.c.anim(dt,{v:L('v'),a:e.state=='dead'?'open':a.a,k:b&&b.a==a.a&&b.k>=a.k?L('k'):a.k,fly:e.fly,x:e.x,y:e.y,z:e.z,yaw:e.yaw,gy:X.ground,under:L('under'),up:L('up'),pitch:L('pitch')});
      const w=e.state=='dead'?null:a.w;if(!w){if(e.warn){X.dropFx(e.warn);e.warn=null}}else{if(!e.warn||e.warn.nid!==w.id){if(e.warn)X.dropFx(e.warn);e.warn=w.kind?X.lane(e,w.yaw,w.R,w.arc):X.warn(w.x,w.z,w.R,w.arc,w.yaw,w.c);e.warn.nid=w.id}const n=b&&b.w&&b.w.id===w.id?b.w:w,g=e.warn.m;g.position.set(w.x+(n.x-w.x)*k,X.ground(w.x,w.z)+.17,w.z+(n.z-w.z)*k);g.rotation.y=w.yaw+ang(n.yaw-w.yaw)*k;e.warn.k=w.k+(n.k-w.k)*k}
      if(a.f&&e.state!='dead'){const [R,arc,c]=a.f;for(let i=0;i<4;i++){const q=e.yaw+rnd(-.5,.5)*arc,s=rnd(.7,1.1)*R*2.2;X.parts.add(e.x+Math.sin(q)*e.R,e.y+Math.min(1.6,e.h*.45),e.z+Math.cos(q)*e.R,Math.sin(q)*s,rnd(-1.5,.5),Math.cos(q)*s,.5,.55,c,0,1.2)}}
      if(e.B.burn&&Math.random()<.7&&e.state!='dead')X.parts.add(e.x+rnd(-.9,.9),e.y+rnd(.2,3),e.z+rnd(-.9,.9),0,rnd(1,3),0,.5,.3,'#ff7a2a',0,.5);
      const q=hyp(e.x-h.x,e.z-h.z),M=e.R+.45;if(!e.hidden&&q<M&&q>.01&&h.state!='dash'&&h.state!='dance'&&e.state!='dead'&&!e.fly&&e.hop<1.5){const w=Math.atan2(h.x-e.x,h.z-e.z);h.x+=Math.sin(w)*(M-q)*.6;h.z+=Math.cos(w)*(M-q)*.6}}};

  // ---------- events, played at the same moment as the motion around them
  const foe=id=>X.foes.find(e=>e.id===id&&e.pup);
  function play(q,late){const id=int(q[1],0,1e9),k=q[2],a=q.slice(3),h=X.hero,mine=id===0,src=mine?av:foe(id),hearAt=(x,z)=>hyp(x-h.x,z-h.z)<45;
    if(!mine&&!co.guest)return; // only the host speaks for foes
    if(mine&&'hbrsKCWUO'.includes(k))return;
    switch(k){
      case'f':if(src&&HEAR.has(a[0])&&hearAt(src.x,src.z)&&!late)core.A.sfx(a[0]);break;
      case'g':if(src&&!mine)X.glint(src,a[0]===1);break;
      case'l':X.slash({x:px(a[0]),y:py(a[1]),z:px(a[2]),yaw:ya(a[3])},num(a[4],.3,14,2),num(a[5],.2,6.3,2),a[6]<0?-1:1,ya(a[7]),hue(a[8]),num(a[9],0,6,1.1),num(a[10],.1,1,.3));break;
      case'o':X.ring(px(a[0]),py(a[1]),px(a[2]),num(a[3],.3,14,2),hue(a[4]),num(a[5],.1,1.5,.45));break;
      case'p':X.spark(px(a[0]),py(a[1]),px(a[2]),int(a[3],1,40,6),hue(a[4]),num(a[5],0,14,5),num(a[6],.02,.4,.13));break;
      case't':core.ghost(int(a[0],0,2),px(a[1]),py(a[2]),px(a[3]),num(a[4],-60,60),num(a[5],-60,60),num(a[6],-60,60));break;
      case'E':if(av&&a[0]==='hug')hugged();break;
      case'H':if(mine&&pv&&av){const x=px(a[0]),z=px(a[1]),d=hyp(h.x-x,h.z-z)-.4,R=num(a[3],0,6),arc=num(a[4],0,6.4);if(d<=R&&hyp(x-av.x,z-av.z)<4&&(arc>6||d<.6||Math.abs(ang(Math.atan2(h.x-x,h.z-z)-ya(a[2])))<arc/2+.2))struck(num(a[5],0,3.5),a[6]===1)}break;
      case'h':{const o={red:!!(a[6]&1),big:!!(a[6]&2),kb:num(a[7],0,20)||undefined};if(a[6]&4)o.air=1;const one=int(a[8],0,1e9);if(one&&ones.get(one)>X.time)break;const x=px(a[0]),z=px(a[1]),s=src||{x,z,y:X.ground(x,z),R:.5,h:2,id};const r=core.as(h,()=>core.hit(s,x,z,num(a[2],.1,30,1),num(a[3],0,6.4),ya(a[4]),num(a[5],0,200),o));if(r){if(one){ones.set(one,X.time+(num(a[9],0,5)||99));if(ones.size>60)ones.delete(ones.keys().next().value)}if(a[10])h.inv=Math.min(h.inv,num(a[10],0,1))}break}
      case'b':if(src&&X.shots.length<80){const w=a[5];X.bolt(src,ya(a[0]),num(a[1],0,200),num(a[2],1,40,14),py(a[3]),num(a[4],-40,40),w===1,w===2)}break;
      case'r':{const x=px(a[0]),z=px(a[1]);if(X.rings.length<20)core.quake(src||{x,z,R:.5,h:2,y:0},x,X.ground(x,z),z,num(a[2],0,20),num(a[3],2,30,12),num(a[4],1,40,20),num(a[5],0,200));break}
      case's':{const x=px(a[0]),z=px(a[1]);if(X.shells.length<40)core.shell(src||{x,z,R:.5,h:2,y:0},x,z,num(a[2],.5,8,2.5),num(a[3],0,200),num(a[4],.3,3,.95),hue(a[5]),px(a[6]),px(a[7]));break}
      case'K':{const e=src;if(!e||!e.boss){dead.add(id);if(dead.size>300)dead.delete(dead.values().next().value)}if(!e||e.state=='dead')break;X.cancel(e);X.emit('kill',e);e.state='dead';e.t=0;e.hp=0;e.deadAt=tl.now;if(X.lock===e)X.lock=null;if(e.boss){if(X.boss)core.bossDown(e)}else{h.spirit=Math.min(X.pipsMax(),h.spirit+.2);X.give({coins:rnd(3,8)+X.beaten()|0,embers:e.type=='brute'?4:Math.random()<.6?2:1},true);X.feed('+ embers and coins')}break}
      case'C':{const s=X.sites[int(a[0],0,999)];if(s&&s.kind=='camp'&&!X.save.camps[s.name]&&hyp(s.x-h.x,s.z-h.z)<120){X.save.camps[s.name]=1;X.msg('Camp cleared',s.name+'. The chest is yours.',2.6);X.sfx('level');X.store()}break}
      case'W':{const n=int(a[0],0,11,-1),ids=Array.isArray(a[1])?a[1].slice(0,4).map(v=>int(v,1,1e9)):[];if(n<0||X.boss||ids.length!=(X.BOSS[n].n||1))break;core.noDuel();if(X.mode=='menu')X.close();if(X.mode!='play')break;endT=0;X.wake(n,ids);if(X.control){X.control=null;X.film(false)}break}
      case'U':X.msg('','The fallen fox stands again',1.8);break;
      case'O':if(X.boss){if(!core.up(h)&&X.mode=='play'){endT=0;core.fallen()}else{endBoss();X.msg('','The machine goes back to sleep',2.4)}}break}}
  function endBoss(){for(const e of[...X.foes])if(e.pup)X.removeFoe(e);core.endBoss();core.clearShots()}

  // ---------- what the friend did, answered at once
  function action(q){const k=q[0],f=co.friend,h=X.hero;if(k==='D'){duelMsg(q);return}if(k==='v'){if(h.state=='down'){standUp(.4);X.sfx('bind');X.ring(h.x,h.y,h.z,2,'#ffc24a',.7);X.msg('Back on your feet','',1.6)}return}if(!co.host||!f)return;const e=X.foes.find(e=>e.id===q[1]);if(!e||e.noKill||e.pup||e.state=='dead'||(e.state=='duel'&&(!e.ms||X.duel))||e.state=='intro'||hyp(e.x-f.x,e.z-f.z)>95)return;
    if(k==='y'){if(!e.boss||e.state=='fight')X.stagger(e,num(q[2],0,40),true);return}
    if(k==='x'){if(!e.boss&&(e.state=='open'||X.time-(e.openAt||-9)<1.2)){e.hp=0;X.kill(e)}return}
    if(k!=='d'||e.hidden)return;const d=num(q[2],0,1500),s=num(q[3],0,250),b=int(q[4],0,127);if(b&8){e.guardUp=.35;X.stagger(e,s);return}if((b&4)&&e.fly)core.kunFly(e);e.hp-=d;e.flash=1;e.alert=true;X.num(e.x,e.y+Math.min(2.2,(e.h||1.9)*.62)+.8,e.z,Math.round(d),'#a8e4f0');core.wound(e,s,{heavy:!!(b&1),lift:!!(b&16),down:!!(b&32),juggle:!!(b&64),kb:num(q[5],0,12)||undefined},f)}

  // ---------- falling and helping up
  function standUp(k){const h=X.hero;h.hp=Math.max(1,h.max*k);h.state='move';h.t=0;h.hit=false;h.inv=1.8;h.push=null;h.guard=100;downT=endT=0}
  co.down=()=>{const h=X.hero;h.hp=0;h.state='down';h.t=0;h.block=false;h.want=null;h.spin=h.tip=h.hop=0;downT=HOLD;endT=0;raise=false;if(core.up(co.friend))X.msg('You are down','Your friend can help you up',3);return true};
  co.won=()=>{if(!core.up(X.hero))standUp(1);raise=false};
  co.near=()=>{const h=X.hero,f=co.friend;if(ask>X.time&&h.state=='move')return{label:'Accept the friendly duel',f:yes};if(f&&av&&f.state=='down'&&h.state=='move'&&!(X.horse&&X.horse.on)&&hyp(av.x-h.x,av.z-h.z)<2.8)return{label:'Help your friend up',f(){if(!av)return;h.yaw=Math.atan2(av.x-h.x,av.z-h.z);h.state='kneel';h.t=0;h.hit=false;raise=true}};return null};
  function falling(dt){const h=X.hero,f=co.friend;if(raise){if(h.state!='kneel')raise=false;else if(h.t>1){raise=false;act('v');X.sfx('bind');X.ring(av.x,av.y,av.z,2,'#ffc24a',.7)}}
    if(h.state=='down'){downT-=dt;if(!core.up(f)||(downT<=0&&!X.boss)){h.state='dead';h.t=0;endT=1.7}}
    else if(endT>0&&h.state=='dead'){endT=Math.max(.001,endT-dt);if(endT<=.001&&X.mode=='play'){endT=0;core.fallen()}}}

  // ---------- gestures
  const s_=Math.sin,own={ // used when anim.js has no pose of that name
    wave:t=>({...X.calm(X.time),armL:[-2.7,0,.35+s_(t*9)*.28],foreL:[-.35,0,s_(t*9)*.3],head:[0,.1,s_(t*4.5)*.06]}),
    bow:t=>{const k=clamp(Math.min(t*2.4,(2.2-t)*2.4),0,1);return{...X.calm(X.time),spine:[.02+.8*k,0,0],head:[.35*k,0,0],armL:[-.1-.5*k,0,.06],armR:[-.1-.5*k,0,-.06],foreL:[-.2,0,0],foreR:[-.2,0,0]}},
    cheer:t=>{const u=Math.abs(s_(t*6));return{...X.calm(X.time),lift:[-.04+u*.05],armL:[-2.7-.2*u,0,.3],foreL:[-.3-.4*(1-u),0,0],armR:[-2.7-.2*u,0,-.3],foreR:[-.3-.4*(1-u),0,0],wpn:[.3,0,0],head:[-.2,0,0]}},
    sit:()=>({lift:[-.74],spine:[.1+s_(X.time*1.7)*.015,0,0],head:[-.02,s_(X.time*.4)*.25,0],thighL:[-1.5,0,.55],shinL:[1.9,0,0],thighR:[-1.5,0,-.55],shinR:[1.9,0,0],armL:[-.5,0,.1],foreL:[-.6,0,0],armR:[-.5,0,-.1],foreR:[-.6,0,0],wpn:[2.2,0,0],two:0}),
    hug:t=>{const k=clamp(t*3,0,1);return{...X.calm(X.time),two:0,spine:[.1*k,.08,s_(t*2)*.03],head:[.1,.35*k,.12*k],armL:[-1.35*k,0,-.15*k+.12],foreL:[-1.0*k,0,-.5*k],armR:[-1.2*k,0,.15*k-.12],foreR:[-1.0*k,0,.5*k],wpn:[1.45+.9*k,0,0]}}};
  co.pose=h=>{const e=emo||EMO[0],t=h.t;if(e[0]=='hug'&&av&&t<.7&&hugAt){h.yaw+=ang(hugAt[2]-h.yaw)*.25;h.x+=(hugAt[0]-h.x)*.12;h.z+=(hugAt[1]-h.z)*.12}if(t>e[2])h.state='move';const p=X.POSE[{bow:'bowdeep'}[e[0]]||e[0]];if(typeof p=='function')return p(t);if(Array.isArray(p))return X.mix(p,Math.min(1,t/e[2]));if(p&&typeof p=='object'){if(e[0]=='wave'&&p.armL&&p.armR){const L=p.armL[0]<p.armR[0]?'armL':'armR',q=p[L];return{...p,[L]:[q[0],q[1],q[2]+s_(t*9)*.28]}}if(e[0]=='cheer')return{...p,lift:[(p.lift?p.lift[0]:0)+Math.abs(s_(t*6))*.05]};return p}return own[e[0]](t)};
  const canEmote=()=>{const h=X.hero;return co.on&&X.mode=='play'&&!X.control&&!X.duel&&(h.state=='move'||h.state=='emote')&&!(X.horse&&X.horse.on)&&!h.block};
  let hugAt=null;function pose(i){emo=EMO[i];const h=X.hero;h.state='emote';h.t=0;h.fightT=0;h.want=null;hugAt=null;if(i==4&&av){const x=av.x-h.x,z=av.z-h.z,d=hyp(x,z)||1,m=(d-.5)/2;hugAt=[h.x+x/d*m,h.z+z/d*m,Math.atan2(x,z)]}}
  function emote(i){const e=EMO[i];if(!e||!canEmote())return;if(e[0]=='hug'){if(!av||hyp(av.x-X.hero.x,av.z-X.hero.z)>1.6){X.feed('Stand closer to your friend for a hug.');return}outE.push([stamp(),0,'E','hug'])}pose(i);row(false)}
  function hugged(){const h=X.hero;if(canEmote()&&h.state=='move'&&!X.input.x&&!X.input.y&&hyp(av.x-h.x,av.z-h.z)<2.4)pose(4)}

  // ---------- a friendly duel: best of three, equal health for both, nothing lost
  const KIND=['Well fought, both of you.','The wind enjoyed that one.','Closer than it looked.','Again some time?'],DR=9;let pv=null,ask=0,asked=0,ringFx=null;
  const canDuel=()=>co.on&&!pv&&!X.boss&&!X.duel&&!X.control&&av&&core.up(X.hero)&&core.up(co.friend)&&!X.foes.some(e=>e.alert&&e.state!='dead'&&!e.noKill&&hyp(e.x-X.hero.x,e.z-X.hero.z)<28);
  function askDuel(){if(!canDuel()){X.feed(X.boss||pv?'Not now.':'Finish the fight nearby first.');return}if(hyp(av.x-X.hero.x,av.z-X.hero.z)>30){X.feed('Go to your friend first.');return}if(ask>X.time){yes();return}asked=X.time+25;act('D','ask');X.feed('You asked for a friendly duel.')}
  function yes(){ask=0;duelOk=X.time+10;if(!canDuel()){X.feed('Not now.');return}act('D','yes');if(co.host)arrange(0,0,1)}
  function arrange(h,g,r,at){const f=co.friend,H=X.hero,c=at||[(H.x+f.x)/2,(H.z+f.z)/2];act('D','go',r,c[0],c[1],h,g);round(r,c[0],c[1],h,g)}
  function round(r,x,z,h,g){const H=X.hero,first=!pv,s=co.host?-1:1;if(X.mode=='menu')X.close();pv={r,c:[x,z],host:h,guest:g,me:100,them:100,t:-2.6,over:false};co.pvp=true;ask=asked=0;if(H.bow)H.bow=H.aim=false;if(X.horse)X.horse.on=false;H.x=x+s*4;H.z=z;H.y=X.ground(H.x,H.z);H.yaw=s<0?Math.PI/2:-Math.PI/2;H.state='move';H.t=0;H.spin=H.tip=H.hop=0;H.push=null;H.guard=100;H.inv=0;H.fightT=9;X.lock=co.avatar;X.yaw=H.yaw+Math.PI;if(first){ringFx=X.warn(x,z,DR,0,0,'#ffc24a')}core.snap();X.msg('Round '+r,first?'First to win two rounds. No one loses anything.':'',2.2);X.sfx('bell')}
  function lost(host){if(!pv||!co.host||pv.over)return;pv.over=true;if(host)pv.guest++;else pv.host++;const {host:h,guest:g,r,c}=pv;act('D','pts',h,g);points(h,g);setTimeout(()=>{if(!pv||!co.on)return;if(h>1||g>1){act('D','end',h,g);finish(h,g)}else arrange(h,g,r+1,c)},2300)}
  function points(h,g){if(!pv)return;const won=co.host?h>pv.sh:g>pv.sg;pv.over=true;pv.host=h;pv.guest=g;X.msg(won?'Your round':friendMeta.name+' takes the round','',1.8);X.sfx(won?'level':'bell')}
  function finish(h,g){const mine=co.host?h:g,their=co.host?g:h;stopDuel();X.msg(mine>their?'You win':friendMeta.name+' wins',mine+' to '+their+'. '+KIND[(h*3+g+Math.round(X.time/9))%KIND.length],4);X.sfx('level');X.emit('friendlyDuel',{won:mine>their});setTimeout(()=>{if(co.on&&X.hero.state=='move'&&X.mode=='play')pose(1)},700)}
  function stopDuel(){pv=null;co.pvp=false;ask=asked=0;if(ringFx){X.dropFx(ringFx);ringFx=null}const h=X.hero;if(h){h.guard=100;h.counter=0;h.fightT=1;if(h.state=='hurt')h.state='move'}if(X.lock===av)X.lock=null;dbox.style.display='none'}
  function duelMsg(q){const k=q[1];if(k==='ask'){if(canDuel()){ask=X.time+22;X.msg('','Your friend asks for a friendly duel',3);X.sfx('bell')}}
    else if(k==='yes'){if(asked>X.time&&canDuel()&&co.host)arrange(0,0,1)}
    else if(k==='go'&&co.guest){if(X.boss||(!pv&&!(asked>X.time-30||duelOk>X.time)))return;round(int(q[2],1,5,1),px(q[3]),px(q[4]),int(q[5],0,2),int(q[6],0,2))}
    else if(k==='pts'&&co.guest)points(int(q[2],0,2),int(q[3],0,2));else if(k==='end'&&co.guest&&pv)finish(int(q[2],0,2),int(q[3],0,2));
    else if(k==='hp'&&pv)pv.them=num(q[2],0,100);else if(k==='lost'&&pv){if(co.host)lost(false)}
    else if(k==='par'&&pv){const h=X.hero;h.state='hurt';h.t=0;h.long=.7;h.spin=h.hop=0;h.want=null;X.num(h.x,h.y+2.1,h.z,'Parried','#ff9a88',true)}
    else if(k==='stop'&&pv){stopDuel();X.msg('','The duel is called off',2)}}
  let duelOk=0;
  co.swing=(R,arc,mul,o)=>{const h=X.hero;if(pv&&pv.t>0&&!pv.over)outE.push([stamp(),0,'H',r2(h.x),r2(h.z),r2(ang(h.yaw)),r2(R),r2(arc),r2(mul),o.heavy?1:0])};
  co.struck=s=>struck(s.moon?1.6:s.arrow?1.1:.6,s.moon);
  // a blow from the friend, judged here with our own dodge and guard
  function struck(mul,heavy){const h=X.hero;if(!pv||pv.t<0||pv.over||X.mode!='play'||!av)return;const to=Math.atan2(av.x-h.x,av.z-h.z);
    if(h.inv>0){if(h.state=='dash'&&h.t<.24&&!h.pd){h.pd=true;h.counter=1;X.ring(h.x,h.y+.8,h.z,2.4,'#d8e8ff',.45);X.num(h.x,h.y+2.1,h.z,'Perfect dodge','#e8f2ff');X.sfx('perfect')}return}
    if(h.block&&Math.abs(ang(to-h.yaw))<1.5){if(h.blockT<.21){h.parryT=.3;h.counter=1.1;h.guard=Math.min(100,h.guard+22);X.sfx('parry');X.bump(.35);X.spark(h.x+Math.sin(h.yaw)*.8,h.y+1.35,h.z+Math.cos(h.yaw)*.8,26,'#ffc24a',8,.16);X.num(h.x,h.y+2.1,h.z,'Parry','#ffc24a',true);act('D','par');return}
      h.guard-=heavy?46:18;h.guardT=1.1;X.sfx('block');X.spark(h.x+Math.sin(h.yaw)*.7,h.y+1.3,h.z+Math.cos(h.yaw)*.7,10,'#ffe2b0',5);h.push=[-Math.sin(to)*4,-Math.cos(to)*4];if(h.guard>0)return;h.guard=30;h.block=false;X.num(h.x,h.y+2.1,h.z,'Guard broken','#ff9a88',true);mul*=.5}
    const d=clamp(mul*8,3,24);pv.me=Math.max(0,pv.me-d);act('D','hp',pv.me);h.flash=1;h.inv=.42;h.push=[-Math.sin(to)*(heavy?8:4),-Math.cos(to)*(heavy?8:4)];h.state='hurt';h.t=0;h.long=heavy?.5:.3;h.block=false;h.spin=h.tip=h.hop=0;X.sfx('hurt');X.bump(.4);X.num(h.x,h.y+2,h.z,Math.round(d),'#ff8a78');X.combo.n=0;if(pv.me<=0)fallenRound()}
  function fallenRound(){act('D','lost');if(co.host)lost(true);else pv.over=true}
  function duelStep(dt){if(!pv)return;const h=X.hero,was=pv.t;pv.t+=dt;if(pv.sh==null){pv.sh=pv.host;pv.sg=pv.guest}if(X.boss){stopDuel();return}if(was<0&&pv.t>=0){X.msg('Begin','',.8);X.sfx('perfect')}
    const [x,z]=pv.c;if(pv.t<0){h.x=x+(co.host?-4:4);h.z=z}const d=hyp(h.x-x,h.z-z);if(d>DR-.4){h.x=x+(h.x-x)/d*(DR-.4);h.z=z+(h.z-z)/d*(DR-.4)}if(co.host&&pv.t>75&&!pv.over)lost(pv.me<pv.them||(pv.me==pv.them&&Math.random()<.5));if(pv.t>100)stopDuel()}

  // ---------- every step
  function advance(dt){if(!tl.on)return;const e=tl.new-tl.delay-tl.now;if(Math.abs(e)>.8)tl.now=tl.new-tl.delay;else tl.now+=dt*(1+clamp(e*1.3,-.3,.3));if(tl.now>tl.new)tl.delay=Math.min(.4,tl.delay+dt*.5);else tl.delay=Math.max(.14,tl.delay-dt*.004)}
  function friendStep(dt){aim();if(!av||!buf.length)return;const t=tl.now;while(buf.length>2&&buf[1].t<=t)buf.shift();const a=buf[0],b=buf[1]||a,k=b.t>a.t?clamp((t-a.t)/(b.t-a.t),0,1):0,ex=t>b.t?clamp(t-b.t,0,.2):0,far=hyp(b.x-a.x,b.z-a.z)>9,L=n=>far?b[n]:a[n]+(b[n]-a[n])*k,x0=av.x,z0=av.z;
    av.x=L('x')+b.vx*ex;av.z=L('z')+b.vz*ex;av.y=L('y');av.yaw=a.yaw+ang(b.yaw-a.yaw)*k;av.spin=Math.abs(b.spin-a.spin)>3?b.spin:L('spin');av.tip=Math.abs(b.tip-a.tip)>3?b.tip:L('tip');av.hop=L('hop');av.state=b.st;if(b.fl&16&&!(a.fl&16))av.flash=1;av.rides=!!(b.fl&1);
    const vx=(av.x-x0)/Math.max(dt,.001),vz=(av.z-z0)/Math.max(dt,.001),s=Math.sin(av.yaw),c=Math.cos(av.yaw);av.vf+=(clamp(vx*s+vz*c,-20,20)-av.vf)*.4;av.vr+=(clamp(-vx*c+vz*s,-20,20)-av.vr)*.4;lerpPose(av.pose,a.b,b.b,k);av.pose.hold=b.fl&256?0:undefined;core.bowShow(av.c,!!(b.fl&64),b.fl&128?1:0);X.setPose(av.c,av.pose,70,dt);X.cloth(av.c,av.vf,av.vr,0,0,.35+X.U.gust.value*.7,dt);
    if(b.fl&2){if(!fh){fh=X.makeMachine('horse');X.scene.add(fh.g)}const hf=!(a.fl&2)||hyp(b.hx-a.hx,b.hz-a.hz)>9,H=n=>hf?b[n]:L(n),x=H('hx'),z=H('hz'),w=a.hyaw+ang(b.hyaw-a.hyaw)*k,S=Math.sin(w),C=Math.cos(w);fh.g.visible=true;fh.g.position.set(x,H('hy'),z);fh.g.rotation.order='YXZ';fh.g.rotation.set(-Math.atan(X.ground(x+S*.9,z+C*.9)-X.ground(x-S*.9,z-C*.9))*.55,w,0);fh.anim(dt,{v:L('hv')})}else if(fh)fh.g.visible=false;
    const n=net.friend;n.x=av.x;n.y=av.y;n.z=av.z;n.yaw=av.yaw;n.c=av.c;n.state=b.st;n.hp=b.hp;n.max=b.max}
  let lastC=null,lastTint=-1;
  function step(dt){const h=X.hero;if(h.c!==lastC||prefs.tint!=lastTint){lastC=h.c;lastTint=prefs.tint;tintOn(h.c,prefs.tint);tintFriend()}if(!co.on)return;
    advance(dt);evq.sort((a,b)=>a.t-b.t);let n=0;while(co.on&&evq.length&&(evq[0].t<=tl.now||evq[0].t>tl.new+40)&&n++<120){const e=evq.shift();play(e.q,tl.now-e.t>.6)}
    if(!co.on)return;if(co.guest)syncFoes();friendStep(dt);falling(dt);duelStep(dt);if(!co.on)return;
    if(co.host)for(const e of X.foes)if(e.state=='open')e.openAt=X.time;
    if((tP+=dt)>=1/15){tP%=1/15;sendHero()}if(co.host&&co.friend.last&&(tS+=dt)>=1/11){tS%=1/11;sendFoes()}
    if(outE.length)wire({k:'e',l:outE.splice(0,200)});if(outA.length)wire({k:'a',l:outA.splice(0,60)});
    if((tI+=dt)>=1){tI=0;sendInfo()}}

  // ---------- joining and leaving
  const me=()=>({v:VER,name:cleanName(prefs.name),body:prefs.body,tint:prefs.tint,tok});
  const meta=m=>({name:cleanName(m.name),body:m.body=='she'?'she':'he',tint:int(m.tint,0,TINTS.length-1),tok:typeof m.tok=='string'?m.tok.slice(0,40):''});
  function link(c,m,host){if(co.on)unlink('swap');conn=c;fast=null;try{const pc=c.peerConnection;if(pc){fast=pc.createDataChannel('fast',{negotiated:true,id:100,ordered:false,maxRetransmits:0});fast.onmessage=e=>hear(c,e.data)}}catch(e){fast=null}
    friendMeta=m;clearTimeout(retry);retry=null;retryN=0;lastRx=performance.now();buf=[];snaps=[];evq.length=outE.length=outA.length=0;ones.clear();dead.clear();lastSnap=0;Object.assign(tl,{now:0,new:0,delay:.16,on:false});rtt=0;downT=endT=0;waitFirst=true;
    if(X.mode=='title'){$('panel').classList.add('hide');X.begin(X.save.x==null)}else if(panelOpen()&&X.mode=='menu')X.close();
    co.host=host;co.guest=!host;co.friend={x:X.hero.x,y:X.hero.y,z:X.hero.z,yaw:0,pvx:0,pvz:0,state:'move',hp:1,max:1,R:.4,h:1.8,busy:true,remote:true,done:new Set()};co.on=true;net.on=true;net.host=host;net.name=m.name;net.friend={x:X.hero.x,y:X.hero.y,z:X.hero.z,yaw:0,name:m.name,c:null,state:'move',hp:1,max:1,body:m.body};
    if(!host){core.noDuel();if(X.boss)core.endBoss();for(const e of[...X.foes])if(!e.noKill)X.removeFoe(e);core.calmSites();core.clearShots()}
    else if(X.boss&&X.boss.list.some(b=>b.state!='dead')){for(const b of X.boss.list){b.hp*=1.7;b.max*=1.7}outE.push([stamp(),X.boss.list[0].id,'W',X.boss.n,X.boss.list.map(b=>b.id)])}
    phase='on';note='';quiet=false;tP=tS=tI=1;X.feed('You are together. The island keeps moving in menus.');X.emit('friend',true);dress();draw();hidden()}
  function beside(){const f=co.friend,p=f&&f.last;if(!p||X.boss)return;const h=X.hero,hp=h.hp,sp=h.spirit;for(let i=0;i<10;i++){const a=p.yaw+Math.PI/2+i*.7,x=p.x+Math.sin(a)*1.7,z=p.z+Math.cos(a)*1.7;if(X.waterAt(x,z)>X.ground(x,z)+.6&&i<9)continue;X.place(x,z);h.yaw=Math.atan2(p.x-x,p.z-z);X.yaw=h.yaw+Math.PI;core.snap();break}h.hp=Math.min(h.max,hp);h.spirit=sp}
  function unlink(why){if(!co.on)return;const guest=co.guest,boss=X.boss;co.on=false;net.on=false;net.host=false;net.friend=null;co.host=co.guest=false;const c=conn;conn=null;fast=null;setTimeout(()=>{try{c&&c.close()}catch(e){}},300);
    for(const e of[...X.foes])if(e.pup)X.removeFoe(e);if(pv)stopDuel();co.friend=null;dropAvatar();dead.clear();if(guest){if(boss)core.endBoss();core.clearShots();core.calmSites()}else if(boss)for(const b of boss.list){b.hp/=1.7;b.max/=1.7}
    if(X.hero.state=='down'||endT>0)standUp(.4);if(X.hero.state=='emote')X.hero.state='move';endT=0;raise=false;row(false);mark.style.display=box.style.display='none';X.emit('friend',false);
    if(why=='swap')return;if(guest){phase='idle';if(why=='lost'){note='The connection dropped. Trying to join again.';again()}else{drop();note=why=='me'?'':'Your friend left.'}}else phase=peer&&!peer.destroyed?'host':'idle';if(why!='me')X.msg(why=='lost'?'Connection lost':'Your friend left',guest&&why=='lost'?'Trying to join again':guest?'You are back on your own island':'Your room stays open for the same code',3);draw()}
  function again(){clearTimeout(retry);if(retryN++>14){note='Could not reach your friend again. Ask if the room is still open.';phase='idle';draw();return}retry=setTimeout(()=>{if(!co.on)join(prefs.code,true)},retryN>1?5000:1500)}
  function drop(){clearTimeout(retry);retry=null;if(pend)clearTimeout(pend.t);const p=peer;peer=null;pend=null;if(p){p.gone=true;setTimeout(()=>{try{p.destroy()}catch(e){}},350)}}
  function quit(){wire({k:'bye'});if(co.on)unlink('me');drop();retryN=0;phase='idle';note='';draw()}
  addEventListener('pagehide',()=>{try{if(conn&&conn.open)conn.send('{"k":"bye"}')}catch(e){}if(peer)try{peer.destroy()}catch(e){}});

  const NEED='Online play needs the Windows or Android version.',OFF='The meeting server could not be reached. Check your internet connection and try again.',OLD='You and your friend have different versions of the game. Both of you need the newest one.';
  let barred=false;addEventListener('securitypolicyviolation',e=>{if(/connect/i.test(e.violatedDirective||'')&&/peerjs/.test(e.blockedURI||'')&&!co.on){barred=true;if(phase!='idle')fail(NEED)}});
  function able(){try{if(typeof RTCPeerConnection!='function'||typeof WebSocket!='function')return false;const p=new RTCPeerConnection();p.createDataChannel('x');p.close();return true}catch(e){return false}}
  function fail(t){drop();phase='idle';note=t;draw()}
  async function start(){if(barred||!able()){fail(NEED);return false}if(!Peer)try{Peer=(await import('./peer.js')).Peer}catch(e){fail(navigator.onLine===false?OFF:NEED);return false}return true}
  async function host(){if(X.boss){note='Finish this fight first.';draw();return}clearTimeout(retry);phase='opening';note='';draw();if(!await start()||phase!='opening')return;code=rand(6,ABC);openRoom(0)}
  function openRoom(tries){drop();const p=peer=new Peer(PRE+code,{debug:0});let ok=false,tm=setTimeout(()=>{if(!ok&&peer===p)fail(OFF)},15000);
    p.on('open',()=>{clearTimeout(tm);ok=true;p.back=0;if(peer!==p)return;if(phase=='opening'){phase='host';draw()}});
    p.on('connection',c=>{if(peer!==p){c.close();return}const t=setTimeout(()=>{if(c!==conn)c.close()},25000);c.on('data',d=>{if(c===conn)hear(c,d);else greet(c,d,()=>clearTimeout(t))});c.on('close',()=>{clearTimeout(t);if(c===conn)unlink('lost')});c.on('error',()=>{})});
    p.on('disconnected',()=>{if(peer!==p||p.gone||p.destroyed)return;p.back=(p.back||0)+1;setTimeout(()=>{if(peer===p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},Math.min(20000,1500*p.back))});
    p.on('error',e=>{if(peer!==p||ok)return;clearTimeout(tm);if(e.type=='unavailable-id'&&tries<4){code=rand(6,ABC);openRoom(tries+1)}else fail(e.type=='browser-incompatible'||barred?NEED:OFF)})}
  // host: the first words of someone at the door
  function greet(c,raw,okay){if(typeof raw!='string'||raw.length>2000||c.met)return;let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||m.k!=='hi')return;c.met=true;okay();const no=r=>{try{c.send(JSON.stringify({k:'no',r}))}catch(e){}setTimeout(()=>c.close(),900)};
    if(m.v!==VER){no('version');return}const q=meta(m);if(co.on){if(q.tok&&q.tok===friendMeta.tok)unlink('swap');else{no('full');return}}try{c.send(JSON.stringify({k:'ok',...me()}))}catch(e){return}link(c,q,true)}
  function shake(c,m){if(phase!='join'||!pend||pend.c!==c)return;if(m.k==='no'){fail(m.r==='full'?'That room already has two hunters.':m.r==='version'?OLD:'The host said no.');return}
    if(m.k==='ok'){if(m.v!==VER){fail(OLD);return}clearTimeout(pend.t);pend=null;prefs.code=code;keep();link(c,meta(m),false)}}
  async function join(v,again_){v=cleanCode(v);if(v.length!=6){note='A room code has 6 letters and numbers.';draw();return}if(X.boss){note='Finish this fight first.';draw();return}clearTimeout(retry);retry=null;if(!again_)retryN=0;prefs.code=code=v;keep();phase='join';note='';draw();if(!await start()||phase!='join')return;drop();
    const p=peer=new Peer({debug:0}),bad=t=>{if(peer!==p||co.on)return;if(again_){drop();phase='idle';note='Trying to join again.';again();draw()}else fail(t)},tm=setTimeout(()=>bad(OFF),15000);
    p.on('open',()=>{clearTimeout(tm);if(peer!==p||pend||co.on)return;const c=p.connect(PRE+v,{reliable:true,serialization:'raw'});pend={c,t:setTimeout(()=>bad('Your friend was found, but the two networks would not connect. Try another network, such as a phone hotspot.'),22000)};
      c.on('open',()=>{try{c.send(JSON.stringify({k:'hi',...me()}))}catch(e){}});c.on('data',d=>hear(c,d));c.on('close',()=>{if(c===conn)unlink('lost');else if(phase=='join'&&pend&&pend.c===c)bad('Your friend closed the room.')});c.on('error',()=>{})});
    p.on('error',e=>{if(peer!==p||co.on)return;clearTimeout(tm);if(e.type=='browser-incompatible'||barred)fail(NEED);else bad(e.type=='peer-unavailable'?'No room has that code. Check it with your friend.':OFF)})}
  setInterval(()=>{if(!co.on)return;const s=(performance.now()-lastRx)/1000,pc=conn&&conn.peerConnection;if(s>14||!conn||!conn.open||(pc&&pc.connectionState=='failed'))unlink('lost');else quiet=s>4},500);
  // a hidden window gets no animation frames, so the island is stepped from a worker while two people play
  let ticker=null,tickAt=0;function hidden(){if(!document.hidden||!co.on){if(ticker){ticker();ticker=null}return}if(ticker)return;tickAt=performance.now();const beat=()=>{if(!document.hidden||!co.on){hidden();return}if(window.game.hold)return;const n=performance.now();let r=Math.min(1,(n-tickAt)/1000);tickAt=n;window.game.blind=true;try{while(r>.004){const q=Math.min(.05,r);window.game.tick(q);r-=q}}finally{window.game.blind=false}},slow=()=>{const i=setInterval(beat,200);ticker=()=>clearInterval(i)};
    try{const u=URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),40)'],{type:'text/javascript'})),w=new Worker(u);w.onmessage=beat;w.onerror=()=>{if(ticker)slow()};ticker=()=>{w.terminate();URL.revokeObjectURL(u)}}catch(e){slow()}}
  document.addEventListener('visibilitychange',hidden);
  net.send=(kind,data)=>{if(!co.on||typeof kind!='string'||kind.length>24)return false;const s=JSON.stringify(data??null);if(s.length>4000)return false;wire({k:'x',n:kind,d:data??null});return true};
  Object.defineProperty(net,'lag',{get:()=>lagMs,set:v=>{lagMs=clamp(+v||0,0,1000)}});Object.defineProperty(net,'rtt',{get:()=>Math.round(rtt)});

  // ---------- what the player sees
  const css=document.createElement('style');css.textContent=`
#coop_f{position:absolute;left:var(--l);top:calc(var(--t) + 158px);width:min(200px,42vw);display:none;font-size:14px}#coop_f b{display:block;font:400 19px/1.15 Title,serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#coop_f .bar{height:7px}#coop_f .bar i{background:var(--blue)}#coop_f .low i{background:var(--red)}
#coop_f .coop_l{display:flex;gap:6px;margin-top:5px}#coop_f button{min-width:44px;min-height:44px;padding:0 12px;background:#0a0608a8;font-weight:700;font-size:14px}
#coop_r{position:absolute;left:50%;top:62%;transform:translateX(-50%);display:none;gap:6px;flex-wrap:wrap;justify-content:center;width:max-content;max-width:94vw}#coop_r button{min-height:48px;min-width:64px;padding:6px 14px;background:#0e090be0;font-weight:700;font-size:15px}#coop_r kbd{font:700 13px Body;color:var(--gold);margin-right:7px}
#coop_m{position:absolute;left:0;top:0;display:none;text-align:center;font-weight:700;font-size:14px;line-height:1.15;white-space:nowrap;will-change:transform;color:#c8f2fa}#coop_m i{display:block;width:0;height:0;margin:3px auto 0;border:6px solid #0000;border-top:9px solid var(--blue);border-bottom:0}#coop_m.down{color:#ffb0a0}#coop_m.down i{border-top-color:var(--red)}
#coop_d{position:absolute;left:50%;top:calc(var(--t) + 40px);transform:translateX(-50%);width:min(620px,54vw);display:none;gap:28px}#coop_d>div{flex:1}#coop_d>div:last-child{text-align:right}#coop_d b{font:400 21px/1.1 Title,serif}#coop_d .bar{height:12px}#coop_d>div:last-child .bar i{background:var(--blue);transform-origin:right}#coop_d span{font-size:14px;color:var(--gold)}@media(max-width:620px){#coop_d{top:calc(var(--t) + 178px);width:86vw}}
#comp .fr{color:var(--blue)}
.coop_b input{user-select:text;-webkit-user-select:text;touch-action:manipulation;font:700 18px Body;color:var(--ink);background:var(--paper);border:0;padding:11px 14px;min-height:46px;border-radius:0;width:100%}.coop_b input:focus-visible{outline:3px solid var(--gold);outline-offset:2px}#coop_c{text-transform:uppercase;letter-spacing:.18em}#coop_c::placeholder{letter-spacing:0;text-transform:none}
.coop_b label,.coop_b .lab{display:block;font-size:15px;margin:0 0 5px}.coop_g{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:18px 32px;margin:12px 0 18px}.coop_t{display:flex;gap:8px;flex-wrap:wrap}.coop_t button{min-height:46px;min-width:46px;padding:0 16px;background:#0a0608b8;font-weight:700;box-shadow:inset 0 0 0 1px #f3e8d244}.coop_t [aria-pressed=true]{box-shadow:inset 0 0 0 3px var(--gold)}.coop_t .sw{padding:0;width:46px;display:grid;place-items:center}.coop_t .sw i{width:24px;height:24px;border-radius:50%;background:var(--c)}
.coop_code{font:400 clamp(44px,12vmin,88px)/1.05 Title,serif;letter-spacing:.12em;color:var(--gold);user-select:text;-webkit-user-select:text;margin:4px 0 12px}.coop_two{display:flex;gap:8px;align-items:stretch}.coop_two .go{margin:0;white-space:nowrap}
.coop_say{color:#ffd0a0;font-weight:700;min-height:1.45em}.coop_sep{border-top:1px solid #f3e8d226;padding-top:16px}
@media(max-width:620px){#coop_f{top:calc(var(--t) + 236px)}}`;document.head.append(css);
  const el=(t,id,cls)=>{const e=document.createElement(t);if(id)e.id=id;if(cls)e.className=cls;return e},box=el('div','coop_f'),nm=el('b'),hb=el('div','','bar'),hi=el('i'),ds=el('span'),lb=el('div','','coop_l'),eb=el('button','coop_e');eb.textContent=X.TOUCH?'Gesture':'Gesture (B)';hb.append(hi);const db=el('button');db.textContent='Duel';db.onclick=()=>pv?(act('D','stop'),stopDuel(),X.msg('','The duel is called off',2)):askDuel();lb.append(eb,db);box.append(nm,hb,ds,lb);
  const bar=el('div','coop_r');EMO.forEach((e,i)=>{const b=el('button');if(!X.TOUCH){const k=el('kbd');k.textContent=i+1;b.append(k)}b.append(e[1]);b.onclick=()=>emote(i);bar.append(b)});const mark=el('div','coop_m'),mt=el('span');mark.append(mt,el('i'));$('hud').append(box,bar,mark);let open=false;
  function row(v){open=v&&co.on;bar.style.display=open?'flex':'none'}eb.onclick=()=>row(!open);
  addEventListener('keydown',e=>{if(X.mode!='play'||e.repeat||X.control)return;if(!co.on){if(e.code=='KeyB'&&!X.boss&&!X.duel)screen();return}if(e.code=='KeyB'){row(!open);return}if(open&&/^Digit[1-5]$/.test(e.code)){e.stopImmediatePropagation();e.preventDefault();emote(+e.code[5]-1)}},true);
  const v3=new T.Vector3(),put=(e,p)=>{if(e._t!==p){e._t=p;e.textContent=p}};
  function hud(){if(!co.on||!friendMeta)return;duelHud();const f=co.friend,h=X.hero,d=av?hyp(av.x-h.x,av.z-h.z):0;box.style.display='block';put(nm,friendMeta.name);hi.style.transform=`scaleX(${clamp(f.hp/f.max,0,1).toFixed(3)})`;hb.classList.toggle('low',f.hp/f.max<.3);
    put(ds,quiet?'Waiting for their connection':!f.last?'Arriving':f.state=='down'?'Down. Go and help':f.state=='dead'?'Defeated':(f.last.fl&32?'In a menu, ':'')+Math.round(d)+' m');
    if(!av){mark.style.display='none';return}mark.style.display='block';v3.set(av.x,av.y+2.25+(av.rides?.3:0)+(av.hop||0),av.z).project(X.cam);const W=X.W(),H=X.H(),back=v3.z>1;let x=v3.x,y=v3.y;if(back){x=-x;y=-y}const off=back||Math.abs(x)>.94||Math.abs(y)>.9;if(off){const m=Math.max(Math.abs(x)/.68,Math.abs(y)/.62)||1;x/=m;y/=m}mark.classList.toggle('down',f.state=='down');put(mt,friendMeta.name+(d>12||off?' '+Math.round(d)+' m':''));const a=mark.lastChild;a.style.transform=off?`rotate(${(Math.atan2(-x*W,-y*H)*180/Math.PI).toFixed(0)}deg)`:'';mark.style.opacity=!off&&d<3.5&&f.state!='down'?.35:1;mark.style.transform=`translate(${((x*.5+.5)*W).toFixed(1)}px,${((-y*.5+.5)*H).toFixed(1)}px) translate(-50%,${off?'-50%':'-100%'})`}
  const dbox=el('div','coop_d'),side=()=>{const d=el('div'),n=el('b'),b=el('div','','bar'),i=el('i'),p=el('span');b.append(i);d.append(n,b,p);dbox.append(d);return{n,i,p}},Lh=side(),Rh=side();$('hud').append(dbox);
  function duelHud(){const v=pv?'flex':'none';if(dbox.style.display!=v)dbox.style.display=v;put(db,pv?'Stop duel':'Duel');if(!pv)return;put(Lh.n,cleanName(prefs.name));put(Rh.n,friendMeta.name);Lh.i.style.transform=`scaleX(${pv.me/100})`;Rh.i.style.transform=`scaleX(${pv.them/100})`;const w=n=>n?n+(n>1?' rounds':' round'):'';put(Lh.p,w(co.host?pv.host:pv.guest));put(Rh.p,w(co.host?pv.guest:pv.host))}
  co.goal=()=>X.hero.state=='down'?X.boss&&downT<=0?'<b>Hold on</b>Your friend fights on':`<b>You are down</b>${Math.max(0,Math.ceil(downT))} s for your friend to reach you`:'';

  // ---------- the Play together screen
  const panelOpen=()=>!!document.getElementById('coop_x')&&!$('panel').classList.contains('hide');
  function dress(){const b=prefs.body;if(X.save.body!=b){X.save.body=b;X.store()}if(!X.hero)return;X.emit('body',b)}
  function out(){if(X.mode=='title')$('panel').classList.add('hide');else X.close()}
  const typed=()=>{const n=$('coop_n'),c=$('coop_c');if(n)prefs.name=n.value.trim()?cleanName(n.value):'';if(c)prefs.code=cleanCode(c.value);keep()};
  function draw(){if(panelOpen())screen()}
  function screen(){let h='',b={};const say=`<p class="coop_say" id="coop_s" role="status"></p>`,busy=phase=='opening'||phase=='join';
    if(phase=='on'){h=`<h2>Together</h2><p>You and <b id="coop_w"></b> share this island. ${co.host?'You are the host, so you wake the machines.':'Your friend is the host, so they wake the machines.'} Each of you keeps your own blade, coins and progress.</p>${co.host?`<p>Room code: <b>${code}</b></p>`:''}<button class="go" id="ok">Keep playing</button>${X.boss?'':'<button class="go alt" id="coop_go">Go to friend</button>'}<button class="go alt" id="coop_q">Leave</button>`;b={ok:out,coop_go:()=>{out();beside()},coop_q:()=>{quit();screen()}}}
    else if(phase=='host')h=`<h2>Your room is open</h2><p>Give this code to your friend. They choose Play together, then type it in.</p><div class="coop_code" id="coop_k">${code}</div><button class="go" id="coop_y">Copy code</button><button class="go alt" id="ok">${X.mode=='title'?'Play while you wait':'Keep playing'}</button><button class="go alt" id="coop_q">Close room</button>${say}<p>Your friend will appear beside you when they join.</p>`,b={coop_y:copy,ok:()=>{out();if(X.mode=='title')X.begin(X.save.x==null)},coop_q:()=>{quit();screen()}};
    else if(busy)h=`<h2>${phase=='join'?'Looking for your friend':'Opening your room'}</h2><p>${phase=='join'?`Room ${code}. This can take a few seconds.`:'This can take a few seconds.'}</p>${say}<button class="go alt" id="ok">Cancel</button>`,b={ok:()=>{drop();phase='idle';note='';screen()}};
    else{h=`<h2>Play together</h2><p>Share one island with a friend, wherever they are. One of you hosts, the other joins with a code.</p><div class="coop_g"><div><label for="coop_n">Your name</label><input id="coop_n" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Hunter"></div><div><div class="lab">Hunter</div><div class="coop_t"><button id="coop_he" aria-pressed="${prefs.body=='he'}">He</button><button id="coop_she" aria-pressed="${prefs.body=='she'}">She</button></div></div><div><div class="lab">Colour</div><div class="coop_t">${TINTS.map((t,i)=>`<button class="sw" id="coop_t${i}" aria-label="${t[0]}" title="${t[0]}" aria-pressed="${prefs.tint==i}"><i style="--c:${t[2]}"></i></button>`).join('')}</div></div></div>${say}<div class="coop_g coop_sep"><div><div class="lab">Start a room and get a code</div><button class="go" id="coop_h">Host</button></div><div><label for="coop_c">Friend's code</label><div class="coop_two"><input id="coop_c" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="6 characters"><button class="go" id="coop_j">Join</button></div></div></div><button class="go alt" id="ok">Back</button>`;
      const bod=v=>()=>{typed();prefs.body=v;keep();dress();screen()};b={ok:()=>{typed();out()},coop_h:()=>{typed();host()},coop_j:()=>{typed();join($('coop_c').value)},coop_he:bod('he'),coop_she:bod('she'),...Object.fromEntries(TINTS.map((t,i)=>['coop_t'+i,()=>{typed();prefs.tint=i;keep();tintOn(X.hero.c,i);screen()}]))}}
    h=`<div class="coop_b" id="coop_x">${h}</div>`;if(X.mode=='title')X.panel(h,b);else X.menu(h,b);const s=$('coop_s');if(s)s.textContent=note;const w=$('coop_w');if(w)w.textContent=friendMeta.name;const n=$('coop_n'),c=$('coop_c');if(n){n.value=prefs.name;c.value=prefs.code;for(const i of[n,c]){for(const t of['keydown','keyup'])i.addEventListener(t,e=>{e.stopPropagation();if(t=='keydown'&&e.key=='Enter'){if(i===c)$('coop_j').click();else i.blur()}if(t=='keydown'&&e.key=='Escape')i.blur()});i.addEventListener('change',typed)}}}
  function copy(){const ok=()=>{const b=$('coop_y');if(b)b.textContent='Copied'},old=()=>{const t=el('textarea');t.value=code;t.style.position='fixed';t.style.opacity=0;document.body.append(t);t.select();try{if(document.execCommand('copy'))ok()}catch(e){}t.remove()};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(code).then(ok,old);else old()}
  const tb=el('button','coop_o','go alt');tb.textContent='Play together';tb.onclick=()=>{core.A.sfx('ui');screen()};$('how').before(tb);
  window.game.coop={askDuel,yes,get pv(){return pv},host,join,quit,emote,beside,get s(){return{phase,note,code,on:co.on,host:co.host,friend:co.friend,av,tl,rtt,fast:fast&&fast.readyState,downT,evq:evq.length}}};
  return{step,hud,menu:()=>co.on?[...(X.boss||!core.up(X.hero)?[]:[{label:'Go to friend',fn:beside},...(pv?[]:[{label:'Friendly duel',fn:askDuel}])]),{label:'Together',fn:screen}]:[{label:phase=='host'?'Room '+code:'Play together',fn:screen}]}};
