// Swords and polearms to find and compare, and skill points to spend.
// Saved in save.arms {own:{id:temper 0..5}, cur, camp, seen} and save.skill {xp, lv, pt, n:{id:rank}}.
import {toon,ink,merge,blade,M,cyl} from './kit.js';
export const TIER=['Common','Good','Fine','Rare','Heirloom'],TC=['#cfc4ac','#7fc25a','#4ea4e0','#b07af0','#f0b040'];
// how each family handles. Moves are [move, seconds, damage, side, tilt, finisher], one list for all stances except the katana, which keeps the stance's own.
const FAM={
 katana:{n:'Katana',d:'Balanced. Follows the moves of your stance.',dmg:1,speed:1,reach:1,weight:1},
 great:{n:'Great blade',d:'Slow and huge. Breaks guards fast.',dmg:1.30,speed:.80,reach:1.22,weight:1.4,L:[['s3',.52,1.25,1,1.45],['sp',.58,1.25,-1,.05],['s1',.52,1.3,-1,.55],['s3',.70,1.9,1,1.45,'quake']]},
 short:{n:'Short blade',d:'Very quick, short reach, finds weak points.',dmg:.80,speed:1.26,reach:.90,weight:.8,crit:.10,L:[['s2',.32,.8,1,-.4],['s1',.32,.8,-1,.5],['th',.32,.9,1,1.5],['s2',.32,.85,1,-.2],['up',.36,.95,-1,1.3],['th',.58,.7,1,1.5,'flurry']]},
 pole:{n:'Naginata',d:'Long reach and wide sweeps for crowds.',dmg:.94,speed:.94,reach:1.38,weight:1.05,L:[['th',.38,.95,1,1.5],['sp',.48,.95,-1,.05],['s2',.40,.95,1,-.2],['th',.36,.95,1,1.5],['sp',.64,.95,-1,.05,'whirl']]},
 twin:{n:'Twin blades',d:'Every cut lands twice. Light on guards.',dmg:.74,speed:1.12,reach:.95,weight:.75,echo:.38,L:[['s1',.34,.8,-1,.55],['s2',.32,.8,1,-.45],['sp',.42,.9,-1,.05],['up',.34,.9,-1,1.2],['s1',.32,.8,-1,.3],['sp',.60,.9,-1,.05,'whirl']]}};
// id: [name, family, tier, steel, grip, words, trait, trait text]
const A={
 cove:['Cove Katana','katana',0,'#dfe6ee','#8e2f2a','Washed ashore with you.'],
 reed:['Reedcutter','short',1,'#dce8e0','#4c7a48','A farmer kept rats and raiders off with it.'],
 ash:['Ash Naginata','pole',1,'#e4e2da','#7a5a3a','Straight ash, straight edge, straight answer.'],
 gull:['Gull Wings','twin',2,'#eef2f6','#3c6a94','Two sisters forged them and never agreed which was better.','flow','Spirit fills 25% faster'],
 dusk:['Dusk Heron','katana',2,'#c8b4d8','#4a3a72','Waits, waits, then does not.','beat','Rhythm cuts hit 25% harder'],
 oxb:['Oxbreaker','great',2,'#b8bcc6','#a8482a','Made from the axle of a broken machine.','stag','Breaks guards 25% faster'],
 ember:['Ember Tongue','katana',3,'#ffb27a','#7a2418','It has never quite cooled down.','burn','Cuts set foes alight'],
 frost:['First Frost','pole',3,'#a8e0f4','#2c5a7a','The lake froze the night it was finished.','slow','Cuts slow foes for a moment'],
 needle:['Crane Needle','short',3,'#f4f0ff','#c8504a','Small enough to be underestimated once.','counter','Counters after a parry or close dodge hit 50% harder'],
 bell:['Bell Ringer','great',3,'#d8b46a','#5a3a22','Every fifth blow, the valley hears it.','ring','Every fifth hit sends out a ring of force'],
 foxes:['Fox Sisters','twin',3,'#ff9a5a','#f0e2d0','One steals, the other gives.','leech','Each fallen foe gives back 9% health'],
 moon:['Moonrift Edge','katana',4,'#9ae8ff','#2a2f66','Cut the moon once. Wants to do it again.','moon','Spirit fills 40% faster and Moon Cut hits 40% harder'],
 spine:["Dragon's Spine",'great',4,'#5a5468','#c83a2a','Still warm along one side.','bane','20% more damage to machines, and sets foes alight'],
 crown:['Hollow Crown','pole',4,'#f0dca0','#1c1a24','The Shogun carried it. It does not miss him.','reap','Each foe you fell adds 5% damage, up to 40%, until you are hit']};
export const ARMS=Object.fromEntries(Object.entries(A).map(([id,q])=>[id,{id,name:q[0],fam:q[1],tier:q[2],steel:q[3],grip:q[4],desc:q[5],tr:q[6],tx:q[7]}]));
const TMUL=[1,1.03,1.06,1.10,1.15],CAMPS=['reed','ash','gull','dusk','oxb','frost','ember','foxes'],BOSSW={0:'oxb',2:'dusk',4:'foxes',5:'needle',6:'gull',7:'bell',8:'frost',9:'crown',10:'moon',11:'spine'};
// ---- skills: [name, words per rank, ranks]
const SK={
 Blade:{edge:['Keen edge','4% more damage',3],reach:['Long cut','5% more reach',3],stag:['Guard breaker','10% faster guard breaks',3],exec:['Finish it','12% more damage to broken foes',3]},
 Wind:{feet:['Light feet','4% faster on foot',3],nimble:['Quick step','10% shorter wait between dodges',3],rhythm:['Sword song','8% stronger rhythm cuts',3],second:['Second wind','A close dodge gives back 4% health',3]},
 Spirit:{vigour:['Vigour','10 more health',3],deep:['Deep breath','10% faster spirit',3],sense:['Ember sense','15% more coins and embers from foes',3],last:['Last stand','Survive one killing blow in each fight',1]}};
const RANKS=Object.fromEntries(Object.values(SK).flatMap(o=>Object.entries(o).map(([k,v])=>[k,v[2]]))),MAXL=1+Object.values(RANKS).reduce((a,b)=>a+b,0);
export const need=l=>Math.round(55*Math.pow(l,1.32)/5)*5;

export const armIcon=(q,z='')=>{const g=q.grip,s=q.steel,O='#2b1a20',gl=q.tier>2?`<circle cx="24" cy="24" r="20" fill="${TC[q.tier]}" opacity=".22" stroke="none"/>`:'',
  one=(l,w,c='')=>`<g ${c}><path d="M13 35 ${13+l} ${35-l}" stroke="${O}" stroke-width="${w+3.4}"/><path d="M13 35 ${13+l} ${35-l}" stroke="${s}" stroke-width="${w}"/><path d="M15 32 ${12+l} ${35-l}" stroke="#fff" stroke-width="1" opacity=".8"/><path d="M6 42 14 34" stroke="${O}" stroke-width="7"/><path d="M6 42 14 34" stroke="${g}" stroke-width="3.8"/><path d="M10 30l9 9" stroke="${O}" stroke-width="5"/><path d="M10 30l9 9" stroke="#e6b04a" stroke-width="2.2"/></g>`;
  const body={katana:one(27,3.6),great:one(28,7),short:one(17,4.4),twin:one(24,3)+one(24,3,'transform="translate(48 0) scale(-1 1)"'),pole:`<path d="M6 42 30 18" stroke="${O}" stroke-width="6.4"/><path d="M6 42 30 18" stroke="${g}" stroke-width="3.2"/><path d="M27 17l4 4 11-9 1-8-8 2z" fill="${s}" stroke="${O}" stroke-width="2"/><path d="M25 19l4 4" stroke="#e6b04a" stroke-width="4"/>`}[q.fam];
  return`<svg viewBox="0 0 48 48" aria-hidden="true" ${z}><g fill="none" stroke-linecap="round" stroke-linejoin="round">${gl}${body}</g></svg>`};

export default X=>{
  const {T,hyp,rnd}=X,D=()=>X.save.arms??={own:{cove:0},cur:'cove',camp:0},SD=()=>X.save.skill??={xp:0,lv:1,pt:0,n:{}},cur=()=>ARMS[D().cur]||ARMS.cove,rk=k=>SD().n[k]||0;
  let hits=0,reap=0,lastUsed=false,fightT=0,parT=0;const dots=new Map(),slows=new Map();
  // ---- numbers the fight reads
  function tune(){const q=cur(),f=FAM[q.fam],x=X.tn;x.speed=f.speed;x.reach=f.reach*(1+.05*rk('reach'));x.weight=f.weight;x.crit=f.crit||0;x.light=f.L?()=>f.L:null;x.stag=(1+.10*rk('stag'))*(q.tr=='stag'?1.25:1);x.beat=(1+.08*rk('rhythm'))*(q.tr=='beat'?1.25:1);x.flow=(1+.10*rk('deep'))*(q.tr=='flow'?1.25:q.tr=='moon'?1.4:1);x.fleet=1+.04*rk('feet');x.nimble=1-.10*rk('nimble');const h=X.hero;if(h){const m=X.maxHp();if(h.max!=m&&!X.boss){h.hp=Math.min(m,h.hp+Math.max(0,m-h.max));h.max=m}}}
  const mulOf=q=>FAM[q.fam].dmg*TMUL[q.tier]*(1+.05*(D().own[q.id]||0));
  // ---- getting them
  function gain(id,at){const q=ARMS[id],d=D();if(!q)return;if(d.own[id]==null){d.own[id]=0;X.msg(q.name,`${TIER[q.tier]} ${FAM[q.fam].n.toLowerCase()}. Open your bag to try it.`,4);X.sfx('perfect');X.emit('weapon',q)}
    else if(d.own[id]<5){d.own[id]++;X.feed(`${q.name} tempered to +${d.own[id]}`);X.sfx('level')}else{X.give({coins:60+q.tier*50},true);X.feed(`Another ${q.name}. Sold for ${60+q.tier*50} coins`)}
    if(X.co.on===false&&at&&X.lootBeam)X.lootBeam(at,TC[q.tier]);d.news=1;tune();X.store()}
  const roll=(lo=0)=>{const r=Math.random(),b=X.beaten(),t=r<.03+b*.008?4:r<.14+b*.02?3:r<.45?2:1,L=Object.values(ARMS).filter(q=>q.tier==Math.max(lo,t)&&q.id!='crown'&&(q.tier<4||b>5));return(L.length?L[Math.random()*L.length|0]:ARMS.reed).id};
  function equip(id){const d=D();if(d.own[id]==null)return;d.cur=id;reap=hits=0;tune();X.sfx('bind');X.store()}
  // ---- the model in the hand: laid over the katana the hunter is sculpted with
  const geos={},out=ink(.010);
  function shape(q){if(geos[q.id])return geos[q.id];const S=q.steel,g=q.grip,G='#e6b04a',P=[],ry=(b,x=0,y=0,z=0,roll=0)=>b.applyMatrix4(M([x,y,z],[0,-Math.PI/2,roll]))&&b,put=(b,c,e=1,mt=3)=>P.push([null,b,c,null,e,mt]),glow=q.tier>2?1.5:1.08,stick=(r,a,b,c)=>{const y=cyl(r,r,b-a,8);y.applyMatrix4(M([0,0,(a+b)/2],[Math.PI/2,0,0]));put(y,c,1,0)};
    if(q.fam=='pole'){stick(.017,-.62,1.02,g);stick(.026,.96,1.06,G);stick(.024,-.64,-.56,G);put(ry(blade([[0,-.028],[.24,-.040,.50,.085],[.34,.055,.24,.050],[.10,.034,0,.030]],.012),0,0,1.05),S,glow)}
    else{const L={katana:.98,great:1.42,short:.66,twin:.80}[q.fam],w={katana:.030,great:.070,short:.034,twin:.028}[q.fam];put(ry(blade([[.02,-w],[L*.55,-w*1.2,L,w*1.5],[L*.9,w*1.35,L*.82,w*1.05],[L*.45,w*.55,.02,w*.8]],q.fam=='great'?.020:.012),0,0,.10),S,glow);if(q.fam=='great')for(const z of[.35,.6,.85]){const r=cyl(.018,.018,.05,8);r.applyMatrix4(M([0,.0,z],[0,0,Math.PI/2]));put(r,G)}
      const gd=cyl(w*1.7+.018,w*1.7+.018,.016,q.tier>1?6:16);gd.applyMatrix4(M([0,0,.11],[Math.PI/2,0,0]));put(gd,G);stick(.021,-.17,.10,g);for(let i=0;i<5;i++){const r=cyl(.0235,.0235,.012,8);r.applyMatrix4(M([0,0,-.13+i*.05],[Math.PI/2,0,0]));put(r,G)}}
    const m=merge(P),mt=[];for(const p of P)for(let i=0;i<p[1].attributes.position.count;i++)mt.push(p[5]);m.setAttribute('mt',new T.Float32BufferAttribute(mt,1));return geos[q.id]=m}
  let mat=null;const mk=q=>{mat??=toon();const g=new T.Group(),m=new T.Mesh(shape(q),mat),o=new T.Mesh(shape(q),out);m.castShadow=true;g.add(m,o);g.userData.q=q.id;return g};
  function show(h,q){const c=h.c;if(!c||!c.b)return;if(c.arm&&c.arm.userData.q!=q.id){c.arm.removeFromParent();c.off&&c.off.removeFromParent();c.arm=c.off=null}if(q.id=='cove')return;
    if(!c.arm){c.arm=mk(q);c.b.wpn.add(c.arm);if(q.fam=='twin'){c.off=mk(q);c.b.foreL.add(c.off);c.off.position.set(0,-.29,0);c.off.rotation.set(1.25,0,0)}}const on=!c.sheathed&&!(h.bow);c.arm.visible=on;if(c.off)c.off.visible=on}
  // ---- experience
  function xp(n){if(!(n>0))return;const s=SD();s.xp+=Math.round(n);let up=0;while(s.lv<MAXL&&s.xp>=need(s.lv)){s.xp-=need(s.lv);s.lv++;s.pt++;up++}if(s.lv>=MAXL)s.xp=0;if(up){const h=X.hero;X.sfx('level');X.ring(h.x,h.y,h.z,3.2,'#ffd36a',.8);X.num(h.x,h.y+2.4,h.z,`Level ${s.lv}`,'#ffd36a',true);X.feed(`Level ${s.lv}. You have ${s.pt} skill point${s.pt>1?'s':''} to spend in your bag.`);X.store()}}
  // ---- the two pages in the bag
  const css=document.createElement('style');css.textContent=`#arXp{height:3px;width:min(180px,36vw);margin-top:5px;background:#f3e8d226}#arXp i{display:block;height:100%;transform-origin:left;background:#ffd36a}#bsScr .cmp{display:grid;grid-template-columns:auto auto auto;gap:2px 12px;margin:8px 0 10px;font-size:15px;justify-content:start}#bsScr .cmp b{font-weight:700}#bsScr .cmp .u{color:#2f7a2a}#bsScr .cmp .w{color:#b8321e}#bsScr .skc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}#bsScr .skc h4{margin:0 0 6px}#bsScr .sk{display:block;width:100%;text-align:left;padding:10px 12px;margin-bottom:6px;background:#f3e8d212;min-height:44px}#bsScr .sk.on{background:#e6b04a2e;box-shadow:inset 3px 0 0 var(--gold)}#bsScr .sk.sel{box-shadow:inset 0 0 0 2px var(--paper)}#bsScr .sk b{display:block;font-size:16px}#bsScr .sk i{display:inline-block;width:18px;height:6px;margin:6px 4px 0 0;background:#f3e8d230}#bsScr .sk i.f{background:var(--gold)}#bsScr .nw{position:absolute;left:5px;top:4px;font-size:14px;color:#ffd36a}@media(max-width:620px){#bsScr .skc{grid-template-columns:1fr}}`;document.head.append(css);
  const line=(t,a,b,u='')=>{const d=Math.round((a-b)*100)/100;return`<span>${t}</span><b>${a}${u}</b><span class="${d>0?'u':d<0?'w':''}">${d>0?'better, +':d<0?'worse, ':'the same'}${d?d+u:''}</span>`},pct=v=>Math.round(v*100);
  const fig=q=>{const f=FAM[q.fam];return{dmg:Math.round(X.save&&BL(q)),sp:pct(f.speed),re:Math.round(27.5*f.reach)/10,gb:pct(f.weight*(q.tr=='stag'?1.25:1)),cr:pct(f.crit||0)}},BL=q=>X.power()*mulOf(q);
  X.bagTabs.push({id:'arms',name:'Weapons',view(S,u){const d=D(),L=Object.values(ARMS).filter(q=>d.own[q.id]!=null).sort((a,b)=>b.tier-a.tier||a.name.localeCompare(b.name));d.news=0;if(d.own[S.arm]==null)S.arm=d.cur;const q=ARMS[S.arm],c=cur(),a=fig(q),b=fig(c),on=q===c,t=d.own[q.id];
      return{l:`<p style="margin:0 0 10px">${L.length} of ${Object.keys(ARMS).length} found. Camp chests, machines and rare drops hold the rest. Finding one you own tempers it.</p><div class="gr">${L.map(w=>`<button class="it r${w.tier}${w===q?' sel':''}" data-arm="${w.id}" aria-label="${w.name}">${armIcon(w)}${w===c?'<em>held</em>':d.own[w.id]?`<em>+${d.own[w.id]}</em>`:''}</button>`).join('')}</div>`,
        n:`<div class="pc">${armIcon(q)}<span class="sl">${FAM[q.fam].n}</span></div><h3>${q.name}${t?` +${t}`:''}</h3><span class="rar r${q.tier}">${TIER[q.tier]}</span><span style="font-size:14px">${FAM[q.fam].n}</span><p>${q.desc} ${FAM[q.fam].d}</p>${q.tx?`<p><b>${q.tx}.</b></p>`:''}<div class="cmp">${line('Damage',a.dmg,b.dmg)}${line('Speed',a.sp,b.sp,'%')}${line('Reach',a.re,b.re,' m')}${line('Guard break',a.gb,b.gb,'%')}${a.cr||b.cr?line('Weak point',a.cr,b.cr,'%'):''}</div><button class="go" data-hold ${on?'disabled':''}>${on?'In your hand':'Take it in hand'}</button>`}},
    click(d,S){if(d.arm){S.arm=d.arm;return true}if('hold'in d){equip(S.arm);return true}}});
  const all=Object.values(SK).reduce((a,o)=>({...a,...o}),{});
  X.bagTabs.push({id:'skills',name:'Skills',view(S){const s=SD();S.sk=all[S.sk]?S.sk:'edge';const q=all[S.sk],r=rk(S.sk),full=r>=q[2];
      return{l:`<p style="margin:0 0 4px"><b>Level ${s.lv}</b>${s.lv>=MAXL?', the highest there is':`, ${s.xp} of ${need(s.lv)} experience`}. <b>${s.pt}</b> point${s.pt==1?'':'s'} to spend.</p><div class="bar" style="height:7px;background:#f3e8d226;margin-bottom:12px"><i style="display:block;height:100%;background:var(--gold);transform-origin:left;transform:scaleX(${s.lv>=MAXL?1:s.xp/need(s.lv)})"></i></div><div class="skc">${Object.entries(SK).map(([b,o])=>`<div><h4>${b}</h4>${Object.entries(o).map(([k,v])=>`<button class="sk${rk(k)?' on':''}${k==S.sk?' sel':''}" data-sk="${k}"><b>${v[0]}</b>${Array.from({length:v[2]},(_,i)=>`<i class="${i<rk(k)?'f':''}"></i>`).join('')}</button>`).join('')}</div>`).join('')}</div>`,
        n:`<h3>${q[0]}</h3><p>${q[1]}${q[2]>1?' for each rank':''}.</p><p><b>Rank ${r} of ${q[2]}</b></p><button class="go" data-learn ${full||!s.pt?'disabled':''}>${full?'Mastered':s.pt?'Spend 1 point':'No points yet'}</button><button class="go alt" data-forget ${Object.keys(s.n).length?'':'disabled'}>Take all points back</button>`}},
    click(d,S){const s=SD();if(d.sk){S.sk=d.sk;return true}if('learn'in d){if(s.pt>0&&rk(S.sk)<RANKS[S.sk]){s.pt--;s.n[S.sk]=rk(S.sk)+1;tune();X.sfx('level');X.store()}return true}if('forget'in d){let n=0;for(const k in s.n)n+=s.n[k];s.pt+=n;s.n={};tune();X.sfx('bind');X.store();return true}}});
  const bar=document.createElement('div');bar.id='arXp';bar.innerHTML='<i></i>';X.$('me').insertBefore(bar,X.$('purse'));let bx=-1;
  X.arms={ARMS,gain,equip,roll,cur,xp,tune,get data(){return D()},get skill(){return SD()},rank:rk,mulOf};tune();
  let saveRef=null;
  return{
    hp:()=>10*rk('vigour'),
    power(e,o){if(o.kun||o.quietArm)return 1;const q=cur();let m=o.moon?1:mulOf(q);m*=1+.04*rk('edge');if(e.state=='open')m*=1+.12*rk('exec');if(q.tr=='bane'&&e.boss)m*=1.2;if(q.tr=='moon'&&o.moon)m*=1.4;if(q.tr=='counter'&&X.hero.mv&&X.hero.mv.rip&&!o.moon)m*=1.5;if(q.tr=='reap')m*=1+Math.min(.4,reap*.05);return m},
    saveHero(){if(rk('last')&&!lastUsed&&X.hero.fightT>0){lastUsed=true;X.num(X.hero.x,X.hero.y+2.3,X.hero.z,'Last stand','#ffd36a',true);X.slow(.8,.3);X.hero.inv=1.4;return true}},
    step(dt){if(saveRef!==X.save){saveRef=X.save;tune()}const h=X.hero;if(h.fightT<=0&&!X.boss){lastUsed=false}
      for(const[e,d]of dots){d.t-=dt;d.n-=dt;if(e.state=='dead'||d.t<=0||!X.foes.includes(e)){dots.delete(e);continue}if(d.n<=0&&!e.pup){d.n=.5;const v=d.v;if(e.hp>v+1){e.hp-=v;X.num(e.x+rnd(-.3,.3),e.y+(e.h||1.9)*.8,e.z,Math.round(v),'#ff9a4a')}}if(Math.random()<dt*16)X.parts.add(e.x+rnd(-.3,.3),e.y+rnd(.3,1.6),e.z+rnd(-.3,.3),0,1.4,0,.5,.16,'#ff8a3a',.1,.2)}
      for(const[e,t]of slows){const n=t-dt;if(n<=0||e.state=='dead'){slows.delete(e);continue}slows.set(e,n);if(!e.boss&&e.gen==null)e.cd=Math.max(e.cd,.12);if(Math.random()<dt*10)X.parts.add(e.x+rnd(-.4,.4),e.y+rnd(.1,1.6),e.z+rnd(-.4,.4),0,-.3,0,.7,.11,'#c8f0ff')}},
    draw(){show(X.hero,cur())},
    hud(){const s=SD(),v=s.lv>=MAXL?1:s.xp/need(s.lv);if(v!=bx){bx=v;bar.firstChild.style.transform=`scaleX(${v})`}},
    on:{
      hit({e,d,o}){if(o.kun||o.moon||o.arm||e.state=='dead')return;const q=cur(),f=FAM[q.fam];if(f.echo&&!e.pup&&e.hp>0){const v=d*f.echo;if(e.hp>v+1){e.hp-=v;X.num(e.x+.35,e.y+(e.h||1.9)*.75,e.z,Math.round(v),'#d8e8ff')}}
        if((q.tr=='burn'||q.tr=='bane')&&!e.noKill)dots.set(e,{t:3,n:.3,v:Math.max(1,X.power()*(e.boss?.10:.16))});if(q.tr=='slow')slows.set(e,1.6);
        if(q.tr=='ring'&&++hits%5==0){const h=X.hero;X.ring(h.x,h.y,h.z,5,'#ffd36a',.6);X.sfx('slam');X.bump(.35);for(const w of[...X.foes])if(w!==e&&w.state!='dead'&&!w.hidden&&hyp(w.x-h.x,w.z-h.z)<5.2+(w.R||.4))X.hurt(w,.9,{stag:18,kb:7,heavy:1,quiet:1,arm:1,sp:0})}},
      kill(e){if(e.noKill)return;const q=cur();if(q.tr=='leech'){const h=X.hero;h.hp=Math.min(h.max,h.hp+h.max*.09);X.num(h.x,h.y+2.2,h.z,'+'+Math.round(h.max*.09),'#8ae87a')}if(q.tr=='reap')reap++;if(!e.boss)xp({raider:9,archer:10,lancer:12,brute:24}[e.type]||9)},
      hurt(){reap=0},perfectDodge(){const r=rk('second'),h=X.hero;if(r){h.hp=Math.min(h.max,h.hp+h.max*.04*r)}xp(1)},parry(){xp(2)},
      bossDown({n,last}){if(!last)return;xp(130+Math.min(n,10)*45);const id=BOSSW[n];if(id)setTimeout(()=>gain(id,X.hero),5600)},
      mission(m){xp(m.short?45:90)},
      chest(p){const d=D(),id=CAMPS[d.camp%CAMPS.length];d.camp++;xp(40);setTimeout(()=>gain(d.own[id]==null?id:roll(2),p),700)}}}};
