// The player's own base: founding, building, farming, gathering, bag, charms, raids and the shared base in co-op.
// Data in base-data.js, shapes in base-geo.js, screens in base-ui.js, item pictures in base-icons.js. Saved under save.base and save.bag.
import {CORE,ITEMS,RECIPES,PIECES,PIX,STONE,XP,CAP,REACH,CROPS,GOALS} from './base-data.js';
import {geo,bake,H,CROP} from './base-geo.js';
import {surf} from './props.js';
import {SIZE} from './isle.js';
import {makeUI} from './base-ui.js';
import {makeWild} from './base-wild.js';
import {makeRaids} from './base-raid.js';
import {makeNet} from './base-net.js';
import {makeBuild} from './base-build.js';

export default X=>{
  const {T,scene,clamp,hyp,ang,rnd}=X,PI=Math.PI,gnd=X.ground,K={X,H,pieces:PIECES};X.SIZEX=SIZE[0];X.SIZEZ=SIZE[1];
  const mat=K.mat=surf(),FRESH=()=>({site:null,p:[],lv:1,xp:0,n:1,cut:[],hi:{},did:{},made:{},goal:0,fav:[null,null,null,null],star:[],charms:[null,null],buff:{},last:Date.now(),next:420,seed:'grain',sh:STONE.hp});
  const own=K.own=()=>{const s=X.save;if(!s.base||typeof s.base!='object'||!Array.isArray(s.base.p))s.base=FRESH();else if(!s.base._ok){const f=FRESH();for(const k in f)if(s.base[k]===undefined)s.base[k]=f[k];Object.defineProperty(s.base,'_ok',{value:1,enumerable:false,configurable:true})}return s.base};
  K.gnd=gnd;K.press=n=>window.game.press(n);K.guest=()=>X.net.on&&!X.net.host;K.remote=null;
  const base=K.base=()=>K.guest()?K.remote:own(); // the base that stands in this world. Null for a guest until the host has sent it
  let saveT=0;K.touch=()=>{saveT=Math.max(saveT,2)};

  // ---------- the bag
  const bagOf=()=>{const s=X.save;if(!s.bag||typeof s.bag!='object')s.bag={};return s.bag},n0=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0;
  const bag=K.bag=X.bag={
    count:id=>CORE.includes(id)?n0(X.save[id]):n0(bagOf()[id]),
    has:(id,n=1)=>bag.count(id)>=n,
    add(id,n=1){n=n0(n);if(!n||typeof id!='string'||/^(__proto__|constructor|prototype)$/.test(id))return 0;if(CORE.includes(id))X.save[id]=n0(X.save[id])+n;else bagOf()[id]=n0(bagOf()[id])+n;K.touch();K.ui&&K.ui.changed(id);return n},
    take(id,n=1){n=n0(n);if(!bag.has(id,n))return false;if(CORE.includes(id))X.save[id]-=n;else{const b=bagOf();b[id]-=n;if(b[id]<=0)delete b[id]}K.touch();K.ui&&K.ui.changed(id);return true}};
  const can=K.can=(c,k=1)=>Object.keys(c).every(i=>bag.has(i,c[i]*k)),pay=K.pay=(c,k=1)=>{if(!can(c,k))return false;for(const i in c)bag.take(i,c[i]*k);return true};
  const nm=K.nm=id=>ITEMS[id]?ITEMS[id].name:id;
  K.short=c=>Object.keys(c).filter(i=>!bag.has(i,c[i])).map(i=>`${c[i]-bag.count(i)} ${nm(i).toLowerCase()}`).join(', ');
  K.gain=(o,quiet)=>{const s=[];for(const i in o)if(o[i]>0){bag.add(i,o[i]);s.push(`${o[i]} ${nm(i).toLowerCase()}`)}if(s.length&&!quiet){X.feed('+ '+s.join(', '));X.sfx('pick')}};

  // ---------- charms and meals
  const charm=k=>{let v=0;for(const id of own().charms){const q=id&&ITEMS[id]&&ITEMS[id].charm;if(q&&q[k])v+=q[k]}return v};K.charm=charm;
  const buff=k=>{let v=0;const b=own().buff;for(const n of['food','tonic'])if(b[n]&&b[n].t>0)v+=b[n][k]||0;return v};let dodgeT=0;
  K.use=id=>{const q=ITEMS[id],u=q&&q.use,h=X.hero,b=own();if(!u||!bag.has(id)||h.state=='dead'||h.state=='down')return false;const ok=t=>{bag.take(id);if(t)X.feed(t);return true};
    if(u.heal){if(h.hp>=h.max){X.feed('You are at full health.');return false}h.hp=Math.min(h.max,h.hp+h.max*u.heal);X.sfx('bind');X.ring(h.x,h.y,h.z,1.7,'#9adf5a',.6);return ok()}
    if(u.spirit){const m=X.pipsMax();if(h.spirit>=m-.01){X.feed('Your spirit is already full.');return false}h.spirit=Math.min(m,h.spirit+u.spirit);X.sfx('bind');X.ring(h.x,h.y,h.z,1.7,'#4ad8ee',.6);return ok()}
    for(const n of['food','tonic'])if(u[n]){b.buff[n]={...u[n],id};h.max=X.maxHp();if(u[n].hp)h.hp=Math.min(h.max,h.hp+u[n].hp);X.sfx('level');X.ring(h.x,h.y,h.z,1.7,'#ffc24a',.6);return ok(q.name+': '+q.desc)}
    if(u.smoke){let n=0;for(const e of X.foes)if(!e.boss&&!e.noKill&&!e.pup&&e.state!='dead'&&hyp(e.x-h.x,e.z-h.z)<6){X.stagger(e,34,true);n++}for(let i=0;i<46;i++)X.parts.add(h.x+rnd(-1,1),h.y+rnd(.1,1.6),h.z+rnd(-1,1),rnd(-4,4),rnd(0,2),rnd(-4,4),rnd(.6,1.4),rnd(.4,.9),'#5a5468',-.5,1.6);X.sfx('slam');h.inv=Math.max(h.inv,.6);return ok(n?'':'The smoke drifts away.')}
    if(u.kit){const s=base();if(!s||!s.site||!K.inside(h.x,h.z,6)){X.feed('Use it at your base.');return false}const L=s.p.filter(p=>p.hp<PIECES[p.i].hp&&hyp(p.x+s.site.x-h.x,p.z+s.site.z-h.z)<12);if(!L.length){X.feed('Nothing here needs mending.');return false}for(const p of L)K.mend(p);X.sfx('level');return ok(`Mended ${L.length}`)}
    if(u.feed){const pt=X.pets&&X.pets.t,c=pt&&pt.C;if(c&&c.r&&pt.bond&&hyp(c.x-h.x,c.z-h.z)<14){pt.bond(c.r,u.feed*3);X.sfx('pick');X.ring(c.x,c.y,c.z,1.2,'#ff9cc0',.6);return ok(`${c.r.name} eats happily`)}const s=base(),p=s&&s.site&&s.p.find(p=>PIECES[p.i].id=='pen'&&hyp(p.x+s.site.x-h.x,p.z+s.site.z-h.z)<5&&p.hp>0);if(p){K.act(p,'feed');return ok('The trough is full. Eggs and feathers come sooner.')}X.feed('Give it to a companion, or fill the trough in an animal pen.');return false}
    return false};

  // ---------- progress
  K.did=(k,n=1)=>{const b=own();b.did[k]=(b.did[k]||0)+n;K.touch()};
  K.addXp=n=>{const b=own();if(K.guest()||b.lv>=10)return;b.xp+=n;while(b.lv<10&&b.xp>=XP[b.lv+1]){b.lv++;X.sfx('level');const L=PIECES.filter(p=>p.lv==b.lv).map(p=>p.name),R=RECIPES.filter(r=>r.lv==b.lv).map(r=>nm(r.id));X.msg(`Base level ${b.lv}`,'New: '+[...L,...R].slice(0,6).join(', '),4);K.net.level()}K.touch()};
  const Q={get s(){return own()},count:id=>own().p.reduce((n,p)=>n+(PIECES[p.i].id==id&&p.hp>0?1:0),0),upper:()=>own().p.reduce((n,p)=>n+(PIECES[p.i].id=='floor'&&p.l>0?1:0),0),did:k=>own().did[k]||0,made:id=>own().made[id]||0,worn:()=>own().charms.filter(Boolean).length};
  K.goal=()=>{const b=own();if(!b.site)return{t:'Found your base',s:'Open the menu and choose Found a base',n:0,m:1};const g=GOALS[b.goal];return g?{t:g[0],s:g[1],n:Math.min(g[2],g[3](Q)),m:g[2],r:g[4]}:null};
  K.next=()=>{const b=own();return b.lv>=10?'The highest base level':`${Math.max(0,XP[b.lv+1]-b.xp)} more to level ${b.lv+1}`};
  let goalT=0;function goals(dt){if((goalT-=dt)>0||K.guest())return;goalT=.7;const b=own();if(!b.site)return;const g=GOALS[b.goal];if(g&&g[3](Q)>=g[2]){b.goal++;const r=Object.entries(g[4]).map(([k,v])=>`${v} ${nm(k).toLowerCase()}`).join(', ');for(const k in g[4])bag.add(k,g[4][k]);X.sfx('level');X.feed(`Done: ${g[0]}. You got ${r}`);K.addXp(14)}}

  // ---------- where the base stands
  const inside=K.inside=(x,z,m=0)=>{const b=base();return !!(b&&b.site)&&hyp(x-b.site.x,z-b.site.z)<REACH(b.lv)+m};
  // reason a Founding Stone cannot stand here, or ''
  K.siteBad=(x,z)=>{const y=gnd(x,z);if(X.waterAt(x,z)>y-.3||y<2.2)return'Too close to the water';for(const s of X.sites){const d=hyp(s.x-x,s.z-z);if(s.kind=='lake'){if(d<s.R*1.18+5)return'Too close to the water';continue}const m={boss:20,secret:20,village:13,camp:16,dojo:15,festival:15,grove:7}[s.kind]??9;if(d<s.r+m)return s.kind=='boss'||s.kind=='secret'?'Too close to a boss ring':`Too close to ${s.name}`}
    for(let a=0;a<6.28;a+=.524)for(const r of[2.5,5,7])if(X.pathAt(x+Math.cos(a)*r,z+Math.sin(a)*r)>.42)return'Too close to the road';let lo=y,hi=y;for(let a=0;a<6.28;a+=.524)for(const r of[3.5,7]){const g=gnd(x+Math.cos(a)*r,z+Math.sin(a)*r);lo=Math.min(lo,g);hi=Math.max(hi,g);if(X.waterAt(x+Math.cos(a)*r,z+Math.sin(a)*r)>g)return'Too close to the water'}return hi-lo>3?'The ground is too steep':''};
  let spots=null;K.spots=()=>{if(spots)return spots;spots=[];const at=(name,cx,cz,r0,r1)=>{let b=null;for(let r=r0;r<r1;r+=4)for(let a=0;a<6.28;a+=3/r){const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(K.siteBad(x,z))continue;let f=0,m=0;for(let q=0;q<6.28;q+=.524)for(const k of[5,10,15,20]){const X_=x+Math.cos(q)*k,Z_=z+Math.sin(q)*k,g=gnd(X_,Z_);if(X.waterAt(X_,Z_)>g-.1||g<2||X.pathAt(X_,Z_)>.45||X.sites.some(c=>c.kind!='lake'&&hyp(c.x-X_,c.z-Z_)<c.r+1.5))f+=k>12?5:9;if(k>12){m+=X.pathAt(X_,Z_)*.3;continue}f+=Math.abs(g-gnd(x,z));m+=X.pathAt(x+Math.cos(q)*k,z+Math.sin(q)*k)}for(const c of X.sites)if(c.kind=='camp'&&hyp(c.x-x,c.z-z)<55)f+=(55-hyp(c.x-x,c.z-z))*.5;const s=f*.6+m*1.5+r*.04+K.wild.crowd(x,z,11)*.35;if(!b||s<b.s)b={s,x,z}}if(b)spots.push({kind:'secret',name,x:b.x,z:b.z,r:8})},v=X.sites.find(s=>s.name=='Mill Hollow'),l=X.sites.find(s=>s.name=='Heron Lake');
    if(v)at('The meadow by Mill Hollow',v.x,v.z,40,135);if(l)at('The shore of Heron Lake',l.x,l.z,(l.R||l.r)*1.2+5,95);return spots};
  K.found=(x,z)=>{const b=own();if(b.site){if(!pay({coins:40,wood:10}))return false;const y0=b.site.y;b.site={x,z,y:gnd(x,z)};replant(b,y0)}else{b.site={x,z,y:gnd(x,z)};b.sh=STONE.hp;K.gain({wood:26,stone:14,clay:4,fibre:12,bamboo:8},true);K.addXp(10);X.feed('+ timber, stone, clay, reeds and bamboo to begin with')}
    b.cut=[];X.sfx('slam');X.sfx('bind');X.bump(.5);X.ring(x,gnd(x,z),z,6,'#58d8e8',.9);X.msg('Your land',`Build within ${REACH(b.lv)} metres of the Founding Stone`,3.4);all();X.store();K.net.full();return true};
  // after a move: keep the plan, set every piece on the new ground, and pack away what no longer fits
  function replant(b){const old=b.p,rank=p=>{const q=PIECES[p.i];return(p.l||0)*10+(q.id=='floor'?0:q.snap=='roof'?9:q.snap=='edge'||q.snap=='corner'?1:2)};b.p=[];index();let packed=0;for(const p of old.sort((a,c)=>rank(a)-rank(c))){const q=PIECES[p.i],n=K.fit(q,{x:p.x,z:p.z,r:p.r,l:p.l||0,w:p.w,d:p.d},b);if(n&&!K.bad(q,n,b,true)){Object.assign(p,{y:n.y,o:n.o});b.p.push(p);index()}else{packed++;for(const k in q.c)bag.add(k,q.c[k]*(q.snap=='roof'?p.w*p.d:1))}}if(packed)X.feed(`${packed} pieces did not fit here. Their materials are back in your bag.`)}

  // ---------- pieces: index for heights, collisions, lamps; meshes in chunks
  const cells=new Map(),cols=new Map(),EMPTY=[];let lampV=[],leaves=[],roofs=[],plots=[],marks=[],stamp=0;
  const ck=(i,j)=>i*4096+j,put=(m,k,v)=>{const l=m.get(k);if(l)l.push(v);else m.set(k,[v])};
  K.at=(i,j)=>cells.get(ck(i,j))||EMPTY;K.floor=(i,j,l)=>K.at(i,j).find(q=>q.id=='floor'&&q.p.l==l);
  const stoneCol={x:0,z:0,c:1,s:0,hx:.62,hz:.42,y0:0,y1:2.2,p:null};
  function index(){const b=base();cells.clear();cols.clear();leaves=[];roofs=[];plots=[];marks=[];stamp++;const W=X.world;if(W&&lampV.length){const L=W.lampPos;for(let i=L.length-1;i>=0;i--)if(lampV.includes(L[i]))L.splice(i,1)}lampV=[];if(!b||!b.site)return;const S=b.site;
    const col=(x,z,c,s,hx,hz,y0,y1,p,foe)=>{const o={x,z,c,s,hx,hz,y0,y1,p,foe},r=hyp(hx,hz)+1;for(let i=Math.floor((x-r)/4);i<=Math.floor((x+r)/4);i++)for(let j=Math.floor((z-r)/4);j<=Math.floor((z+r)/4);j++)put(cols,ck(i,j),o)};
    col(S.x,S.z,1,0,.62,.45,S.y-1,S.y+2.2,null);
    for(const p of b.p){const q=PIECES[p.i],a=p.r*PI/4,c=Math.cos(a),s=Math.sin(a),x=S.x+p.x,z=S.z+p.z,y=p.o?gnd(x,z):S.y+p.y,up=p.hp>0||!q.hp;if(q.st||q.make||['well','bed','drum','ward','tower','chest','seat','pen'].includes(q.id))marks.push(p);
      if(q.id=='plot'){plots.push(p);marks.push(p)}if(q.snap=='roof'){roofs.push(p);continue}
      if(q.snap=='cell'){const i=Math.floor(p.x/2),j=Math.floor(p.z/2);if(q.id=='stairs'){const dx=Math.round(s),dz=Math.round(c);for(const e of[-1,1])put(cells,ck(Math.floor((p.x+dx*e)/2),Math.floor((p.z+dz*e)/2)),{id:q.id,p,x,z,y,c,s})}else put(cells,ck(i,j),{id:q.id,p,x,z,y,c,s});if(q.id=='floor'&&up)col(x,z,1,0,1,1,p.l?y-.2:y-3,y,p)}
      if(up&&q.box)for(const[bx,bz,hx,hz,h]of q.box)col(x+bx*c+bz*s,z-bx*s+bz*c,c,s,hx,hz,y-1.2,y+h,p);
      if(q.leaf){leaves.push({p,q,x,y,z,a,c,s,o:0});if(up)col(x+q.leaf[0]*c,z-q.leaf[0]*s,c,s,q.leaf[1],.12,y-1,y+2.2,p,1)}
      if(q.lamp&&up&&W){const v=new T.Vector3(x,y+q.lamp,z);if(q.id=='kitchen'||q.id=='forge'){v.x+=s*.8;v.z+=c*.8}lampV.push(v);W.lampPos.push(v)}}}
  K.index=index;K.cols=cols;K.cells=cells;
  // the highest thing to stand on at x,z for feet at y
  const surface=K.surface=(x,z,y=1e9)=>{const b=base();if(!b||!b.site)return-1e9;const L=cells.get(ck(Math.floor((x-b.site.x)/2),Math.floor((z-b.site.z)/2)));if(!L)return-1e9;let t=-1e9;for(const q of L){let v=-1e9;if(q.p.hp<=0)continue;if(q.id=='floor'||q.id=='tatami')v=q.y+(q.id=='tatami'?.05:0);else if(q.id=='steps'||q.id=='stairs'){const dx=x-q.x,dz=z-q.z,u=dx*q.c-dz*q.s,w=dx*q.s+dz*q.c;if(q.id=='steps'){if(Math.abs(u)<.85)v=q.y-.03-Math.max(0,Math.floor((w+1.05)/.4))*.21}else if(Math.abs(u)<.72)v=q.y+H*clamp((1.95-w)/3.8,0,1)}if(v>t&&(v<=y+.82||q.id=='floor'&&!q.p.l&&y>v-3&&y<v+.1))t=v}return t};
  X.ground=(x,z)=>{const g=gnd(x,z);if(!inside(x,z,4))return g;const f=surface(x,z,g+1.6);return f>g?f:g};
  const foe=p=>p.stag!=null&&p.type&&!p.noKill;
  function collide(p,r){const b=base();if(!b||!b.site||hyp(p.x-b.site.x,p.z-b.site.z)>REACH(b.lv)+8)return;const L=cols.get(ck(Math.floor(p.x/4),Math.floor(p.z/4)));if(!L)return;const y=p.y??gnd(p.x,p.z),F=foe(p);
    for(const o of L){if(o.foe&&!F)continue;if(y>o.y1-(o.p&&K.pieces[o.p.i].id=='floor'?.82:.06)||y+1.6<o.y0)continue;const dx=p.x-o.x,dz=p.z-o.z,u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c,q=r*.85,ex=o.hx+q-Math.abs(u),ez=o.hz+q-Math.abs(v);if(ex<=0||ez<=0)continue;let nu=u,nv=v;if(ex<ez)nu+=(u<0?-1:1)*ex;else nv+=(v<0?-1:1)*ez;p.x=o.x+nu*o.c+nv*o.s;p.z=o.z-nu*o.s+nv*o.c;if(F&&o.p)p.bump=o.p}}
  // inside a house: lift the roof and the floors above, and look in from over the walls
  let indoor=-1;function cutaway(){const b=base(),S=b&&b.site,h=X.hero;let hl=-1;if(S&&inside(h.x,h.z,2)){const x=h.x-S.x,z=h.z-S.z,y=h.y-S.y,i=Math.floor(x/2),j=Math.floor(z/2);for(let l=0;l<3;l++){const f=K.floor(i,j,l);if(f&&Math.abs(f.p.y-y)<.9)hl=l}if(hl>=0&&!K.floor(i,j,hl+1)&&!roofs.some(p=>p.l==hl+1&&Math.abs(x-p.x)<p.w&&Math.abs(z-p.z)<p.d))hl=-1}indoor=hl;for(const m of chunks.values())m.visible=hl<0||m.userData.l<=hl;for(const[p,m]of roofM)m.visible=hl<0||p.l<=hl||hyp(p.x+S.x-h.x,p.z+S.z-h.z)>14}
  function blocked(a,b,k){if(indoor>=0){const d=hyp(b.x-a.x,b.z-a.z),q=Math.min(1,2.2/Math.max(d,.1));b.x=a.x+(b.x-a.x)*q;b.z=a.z+(b.z-a.z)*q;b.y=Math.max(b.y,a.y+3.3);return 1}const s=base();if(!s||!s.site||hyp(a.x-s.site.x,a.z-s.site.z)>REACH(s.lv)+12)return k;const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,seen=new Set();for(const[x,z]of[[a.x,a.z],[(a.x+b.x)/2,(a.z+b.z)/2],[b.x,b.z]])for(const o of cols.get(ck(Math.floor(x/4),Math.floor(z/4)))||EMPTY){if(seen.has(o)||o.y1-o.y0<2.6&&!(o.y1-a.y>1.5)||o.foe)continue;seen.add(o);const X0=a.x-o.x,Z0=a.z-o.z,u=X0*o.c-Z0*o.s,v=X0*o.s+Z0*o.c,du=dx*o.c-dz*o.s,dv=dx*o.s+dz*o.c;let t0=0,t1=1;for(const[p,d,e]of[[u,du,o.hx+.1],[v,dv,o.hz+.1],[a.y-(o.y0+o.y1)/2,dy,(o.y1-o.y0)/2]]){if(Math.abs(d)<1e-6){if(Math.abs(p)>e)t0=2;continue}const q0=(-e-p)/d,q1=(e-p)/d;t0=Math.max(t0,Math.min(q0,q1));t1=Math.min(t1,Math.max(q0,q1))}if(t0>.02&&t0<=t1&&t0<k)k=t0}return k}

  const chunks=new Map(),dirty=new Set(),CH=16,chunkOf=p=>Math.floor(p.x/CH)*64+Math.floor(p.z/CH)+(p.l||0)*1e5;let stoneMesh=null,allDirty=true,stampDirty=true,stampT=0,scar=null;
  const pieceGeo=K.pieceGeo=(q,p)=>q.id=='roof'||q.id=='thatch'?geo(q.id=='roof'?'rooft':'roofh',p.w>=p.d?p.w*2:p.d*2,p.w>=p.d?p.d*2:p.w*2):geo(q.id,p.l||0,p.f||0);
  const roofTurn=p=>p.w>=p.d?0:PI/2,foot=p=>{if(PIECES[p.i].snap!='edge'&&PIECES[p.i].snap!='corner')return 0;return K.beside(p)?1:0};
  // floors next to an edge or corner piece, on its own level
  K.beside=p=>{for(const[a,c]of[[.5,.5],[-.5,.5],[.5,-.5],[-.5,-.5]]){const f=K.floor(Math.floor((p.x+a)/2),Math.floor((p.z+c)/2),p.l||0);if(f)return f}return null};
  function chunk(k){const o=chunks.get(k);if(o){scene.remove(o);o.geometry.dispose();chunks.delete(k)}const b=base();if(!b||!b.site)return;const S=b.site,L=[];for(const p of b.p){const q=PIECES[p.i];if(q.snap=='roof'||chunkOf(p)!=k)continue;p.f=foot(p);L.push({g:pieceGeo(q,p),x:S.x+p.x,y:p.o?0:S.y+p.y,z:S.z+p.z,r:p.r*PI/4,conform:p.o,broken:q.hp>0&&p.hp<=0,ox:S.x,oy:S.y,oz:S.z})}if(!L.length)return;const m=new T.Mesh(bake(L,gnd),mat);m.position.set(S.x,S.y,S.z);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;m.updateMatrix();m.userData.l=Math.round(k/1e5);scene.add(m);chunks.set(k,m)}
  const roofM=new Map();
  function roofMeshes(){const b=base(),S=b&&b.site,live=new Set();if(S)for(const p of roofs){live.add(p);const k=[p.x,p.y,p.z,p.w,p.d,p.hp>0,S.x,S.z].join();let m=roofM.get(p);if(m&&m.userData.k==k)continue;if(m){scene.remove(m)}m=new T.Mesh(pieceGeo(PIECES[p.i],p),mat);m.userData.k=k;m.position.set(S.x+p.x,S.y+p.y,S.z+p.z);m.rotation.y=roofTurn(p);if(p.hp<=0){m.scale.y=.3;m.rotation.z=.12}m.castShadow=m.receiveShadow=true;scene.add(m);roofM.set(p,m)}for(const[p,m]of roofM)if(!live.has(p)){scene.remove(m);roofM.delete(p)}}
  // trodden earth under the buildings also keeps grass from growing through the floor
  function earth(){const c=X.U.sm&&X.U.sm.value&&X.U.sm.value.image,x=c&&c.getContext&&c.getContext('2d');if(!x)return;const k=c.width/(2*SIZE[0]),b=base(),S=b&&b.site;x.save();x.globalAlpha=1;x.globalCompositeOperation='source-over';if(scar)x.putImageData(scar.d,scar.x,scar.y);
    if(S){const R=30,ox=Math.floor((S.x-R+SIZE[0])*k),oz=Math.floor((S.z-R+SIZE[1])*k),n=Math.ceil(R*2*k);if(!scar||scar.x!=ox||scar.y!=oz)scar={x:ox,y:oz,d:x.getImageData(ox,oz,n,n)};x.globalCompositeOperation='lighter';x.fillStyle='#0000ff';const R_=(px,pz,h,a)=>{x.globalAlpha=a;x.fillRect((S.x+px-h+SIZE[0])*k,(S.z+pz-h+SIZE[1])*k,h*2*k,h*2*k)};
      const g=x.createRadialGradient((S.x+SIZE[0])*k,(S.z+SIZE[1])*k,1,(S.x+SIZE[0])*k,(S.z+SIZE[1])*k,4.6*k);g.addColorStop(0,'rgba(0,0,255,.85)');g.addColorStop(1,'rgba(0,0,255,0)');x.globalAlpha=1;x.fillStyle=g;x.fillRect((S.x-5+SIZE[0])*k,(S.z-5+SIZE[1])*k,10*k,10*k);x.fillStyle='#0000ff';
      for(const p of b.p){const q=PIECES[p.i];if((p.l||0)>0||q.snap=='roof')continue;if(q.id=='floor'||q.id=='plot'||q.id=='steps')R_(p.x,p.z,1.15,1);else if(q.id=='path')R_(p.x,p.z,1.1,.34);else if(q.id=='pen')R_(p.x,p.z,2.0,.55);else if(q.box&&q.snap=='free')R_(p.x,p.z,(q.r||.5)+.5,.5)}}
    else scar=null;x.restore();X.U.sm.value.needsUpdate=true}
  const all=K.all=()=>{index();allDirty=stampDirty=true;K.wild.mask()};K.dirt=p=>{dirty.add(chunkOf(p));for(const[a,c]of[[2,0],[-2,0],[0,2],[0,-2]])dirty.add(chunkOf({x:p.x+a,z:p.z+c,l:p.l}));stampDirty=true};
  function meshes(){const b=base();if(allDirty){allDirty=false;dirty.clear();for(const k of[...chunks.keys()])dirty.add(k);if(b&&b.site)for(const p of b.p)dirty.add(chunkOf(p));if(!stoneMesh){stoneMesh=new T.Mesh(geo('stone'),mat);stoneMesh.castShadow=stoneMesh.receiveShadow=true;scene.add(stoneMesh)}stoneMesh.visible=!!(b&&b.site);if(b&&b.site)stoneMesh.position.set(b.site.x,b.site.y,b.site.z);roofMeshes();crops()}
    if(dirty.size){for(const k of dirty)chunk(k);dirty.clear();roofMeshes();crops()}}
  // doors that slide and crops that grow are drawn many at a time
  const inst=new Map(),m4=new T.Matrix4(),m5=new T.Matrix4(),qt=new T.Quaternion(),UPV=new T.Vector3(0,1,0),vp=new T.Vector3(),vs=new T.Vector3();
  const many=K.many=(name,g,n,sh=true)=>{let m=inst.get(name);if(m&&m.userData.cap<n){scene.remove(m);m.dispose();m=null}if(!m&&n){const cap=Math.max(8,Math.ceil(n*1.5));m=new T.InstancedMesh(g,mat,cap);m.userData.cap=cap;m.castShadow=sh;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);inst.set(name,m)}if(m){m.count=n;m.visible=n>0}return m};
  function crops(){const b=base(),S=b&&b.site,by={};for(const k in CROP)by[k]=[];if(S)for(const p of plots)if(p.c&&p.hp>0){const g=clamp(p.g||0,0,1);by[g>=1?p.c+'2':p.c].push([p,g>=1?1:.18+g*.82])}for(const k in by){const L=by[k],m=many('crop_'+k,L.length?geo(k):null,L.length);if(!m||!L.length)continue;L.forEach(([p,s],i)=>m.setMatrixAt(i,m4.compose(vp.set(S.x+p.x,gnd(S.x+p.x,S.z+p.z)+.08,S.z+p.z),qt.setFromAxisAngle(UPV,p.r*PI/4),vs.set(.8+s*.2,s,.8+s*.2))));m.instanceMatrix.needsUpdate=true}}
  const LEAF=['door','gate','wargate'];
  function doors(dt){if(!leaves.length){for(const n of LEAF)if(inst.has('leaf_'+n))many('leaf_'+n,null,0);return}const F=[X.hero];if(X.net.on&&X.net.friend)F.push(X.net.friend);for(const n of LEAF){let c=0;for(const l of leaves)if(l.q.id==n)c++;const m=many('leaf_'+n,geo(n+'_leaf'),c);if(!m||!c)continue;let i=0;for(const l of leaves){if(l.q.id!=n)continue;const near=F.some(f=>hyp(f.x-l.x,f.z-l.z)<2.3&&Math.abs(f.y-l.y)<2);if(near!=l.near){l.near=near;if(near&&l.p.hp>0)X.sfx('dash')}l.o+=((near?1:0)-l.o)*Math.min(1,dt*9);const u=l.q.leaf[0]-l.o*l.q.leaf[1]*1.82,w=n=='door'?.09:.16;m4.compose(vp.set(l.x+u*l.c+w*l.s,l.y,l.z-u*l.s+w*l.c),qt.setFromAxisAngle(UPV,l.a),vs.setScalar(l.p.hp>0?1:1e-3));m.setMatrixAt(i++,m4)}m.instanceMatrix.needsUpdate=true}}

  // ---------- growing things, and what pieces do when used
  const speed=p=>{const q=PIECES[p.i];if(q.id=='plot')return p.wt>0?1.7:1;if(q.id=='hive'){const b=base();return 1+Math.min(1,b.p.filter(o=>PIECES[o.i].id=='plot'&&o.c=='flower'&&hyp(o.x-p.x,o.z-p.z)<10).length*.25)}return p.wt>0?2:1},span=p=>PIECES[p.i].id=='plot'?CROPS[p.c]?CROPS[p.c].T:1e9:PIECES[p.i].make[1];
  function grow(dt,b=base()){if(!b)return;for(const p of b.p){const q=PIECES[p.i];if(p.hp<=0||!(q.id=='plot'&&p.c||q.make))continue;const g=p.g||0;if(g<1)p.g=Math.min(1,g+dt/span(p)*speed(p));if(p.wt>0)p.wt=Math.max(0,p.wt-dt)}}
  const harvest=p=>{const q=PIECES[p.i],o={};if(q.id=='plot'){const c=CROPS[p.c];o[p.c]=c.n+(p.wt>0?1:0);if(Math.random()<.7)o[c.seed]=1+(Math.random()<.35?1:0);p.c=null;p.g=0}else{o[q.make[0]]=(q.n||1);if(q.id=='pen')o.feather=1+(Math.random()*2|0);p.g=0}return o};K.harvest=harvest;
  // a: plant, water, pick, feed. who is 'me' or 'friend'. Only the owner's side changes the base
  K.act=(p,a,arg)=>{const b=base(),h=X.hero;if(K.guest()){K.net.use(p,a,arg);return null}const q=PIECES[p.i],x=b.site.x+p.x,z=b.site.z+p.z;
    if(a=='plant'&&q.id=='plot'&&!p.c&&CROPS[arg]){p.c=arg;p.g=0;p.wt=0}else if(a=='water'){p.wt=q.id=='plot'?200:p.wt}else if(a=='feed'&&q.id=='pen')p.wt=260;else if(a=='pick'&&(p.g||0)>=1&&(q.id!='plot'||p.c)){const o=harvest(p);K.addXp(q.id=='plot'?3:2);dirty.add(chunkOf(p));crops();K.net.piece(p);K.touch();return o}else return null;
    crops();K.net.piece(p);K.touch();return{}};
  const pickUp=p=>{const x=base().site.x+p.x,z=base().site.z+p.z,q=PIECES[p.i],o=K.act(p,'pick');X.st(X.hero,'kneel');for(let i=0;i<14;i++)X.parts.add(x+rnd(-.7,.7),gnd(x,z)+rnd(.2,.9),z+rnd(-.7,.7),0,rnd(1,2),0,.7,.1,'#ffe07a',1);if(o){K.reap(o,q.id)}};
  K.reap=(o,id)=>{const g=charm('gather');if(g){const k=Object.keys(o)[0];o[k]+=g}K.gain(o);if(id=='plot')K.did('harvest')};
  const waterAll=()=>{const b=base(),L=b.p.filter(p=>PIECES[p.i].id=='plot'&&p.hp>0);if(!L.length){X.feed('There are no plots to water yet.');return}for(const p of L){K.act(p,'water');const x=b.site.x+p.x,z=b.site.z+p.z,y=gnd(x,z);for(let i=0;i<8;i++)X.parts.add(x+rnd(-.8,.8),y+rnd(1,1.8),z+rnd(-.8,.8),0,-1,0,.6,.09,'#7ad0f0',6)}X.sfx('wave');X.st(X.hero,'kneel');X.feed(`Watered ${L.length} plot${L.length>1?'s':''}`)};
  const plant=p=>{const o=own(),have=Object.keys(CROPS).filter(c=>bag.has(CROPS[c].seed));if(!have.length)return;if(!have.includes(o.seed))o.seed=have[0];if(!bag.take(CROPS[o.seed].seed))return;K.act(p,'plant',o.seed);K.did('plant');X.st(X.hero,'kneel');X.sfx('pick')};
  const sleep=()=>{const h=X.hero;h.hp=h.max;h.spirit=X.pipsMax();if(!K.guest()&&!X.net.on)X.setTod(.02);own().buff.tonic={hp:10,pow:.04,t:360,id:'bed'};X.sfx('bell');X.msg('Morning','Well rested: 10 more health and stronger blows for 6 minutes',3);X.store()};
  function near(add){const b=base(),h=X.hero;if(K.build.on)return;K.wild.near(add);if(!b||!b.site||!inside(h.x,h.z,4))return;const S=b.site,at=(p,label,fn,r)=>{if(Math.abs((p.o?gnd(S.x+p.x,S.z+p.z):S.y+p.y)-h.y)<1.7)add(S.x+p.x,S.z+p.z,label,fn,r)};
    add(S.x,S.z,K.guest()?'Look at the Founding Stone':'Open your base',()=>K.ui.base(),2.3);const seed=()=>{const o=own();const c=bag.has(CROPS[o.seed].seed)?o.seed:Object.keys(CROPS).find(k=>bag.has(CROPS[k].seed));return c};
    for(const p of marks){if(p.hp<=0||hyp(S.x+p.x-h.x,S.z+p.z-h.z)>4)continue;const q=PIECES[p.i],rd=(p.g||0)>=1;
      if(q.id=='plot'){if(p.c&&rd)at(p,'Harvest '+CROPS[p.c].name.toLowerCase(),()=>pickUp(p),2.1);else if(!p.c){const c=seed();if(c)at(p,`Plant ${CROPS[c].name.toLowerCase()}, ${bag.count(CROPS[c].seed)} left`,()=>plant(p),1.9)}else if(!(p.wt>0))at(p,'Water the '+CROPS[p.c].name.toLowerCase(),()=>{K.act(p,'water');X.st(h,'kneel');X.sfx('wave')},1.7)}
      else if(q.st)at(p,{kitchen:'Cook',bench:'Use the workbench',forge:'Use the forge'}[q.id],()=>K.ui.open('craft',q.st),2.5);
      else if(q.make)rd?at(p,{hive:'Take the honey',teabush:'Pick tea leaves',pen:'Gather eggs and feathers'}[q.id],()=>pickUp(p),q.id=='pen'?3:2.2):0;
      else if(q.id=='well')at(p,'Water every plot',waterAll,2.6);else if(q.id=='bed')at(p,'Sleep until morning',sleep,2.1);else if(q.id=='chest')at(p,'Open your bag',()=>K.ui.open('bag'),1.9);
      else if(q.id=='drum'&&!K.guest())at(p,'Strike the war drum',()=>K.raid.ask(),2.3);else if(q.id=='seat')at(p,'Sit and rest',()=>{X.st(h,'kneel');h.hp=h.max;X.sfx('bind');X.feed('You feel rested.')},1.8)}}

  // ---------- damage and mending
  K.hurtPiece=(p,d,x,z)=>{const q=PIECES[p.i];if(!q.hp||p.hp<=0)return;p.hp=Math.max(0,Math.round(p.hp-d));const b=base(),X_=b.site.x+p.x,Z_=b.site.z+p.z,y=gnd(X_,Z_)+1;X.spark(x??X_,y,z??Z_,9,'#d8a468',4);X.num(X_,y+1.2,Z_,Math.round(d),'#ffb48a');if(p.hp<=0){index();K.dirt(p);X.sfx('slam');X.bump(.25);X.feed(`${q.name} broken. Mend it in build mode.`);K.net.piece(p)}else K.net.hp(p);K.touch()};
  K.mend=p=>{const was=p.hp;if(K.guest()){K.net.use(p,'mend');return}p.hp=PIECES[p.i].hp;if(was<=0){index();K.dirt(p)}K.net.piece(p);K.touch()};
  K.mendCost=L=>{const o={};let w=0,s=0;for(const p of L){const q=PIECES[p.i],k=(1-p.hp/q.hp)*.5*(q.snap=='roof'?p.w*p.d:1);for(const i in q.c){if(['stone','clay','tile','iron','nails','jade'].includes(i))s+=q.c[i]*k;else w+=q.c[i]*k}}if(w>.2)o.wood=Math.ceil(w);if(s>.2)o.stone=Math.ceil(s);return o};
  K.hurtList=()=>{const b=base();return b?b.p.filter(p=>PIECES[p.i].hp&&p.hp<PIECES[p.i].hp):[]};

  // ---------- parts of this module that live in their own files
  K.wild=makeWild(K);K.net=makeNet(K);K.raid=makeRaids(K);K.build=makeBuild(K);K.ui=makeUI(K);
  let hooked=null,seen=null,wasGuest=false,growT=0,penOn=false;
  function hook(){const w=X.world;if(!w||hooked===w)return;hooked=w;const c=w.collide,b=w.blocked,u=w.update;w.collide=(p,r)=>{c.call(w,p,r);collide(p,r)};w.blocked=(a,q)=>blocked(a,q,b.call(w,a,q));w.update=(...a)=>{u.apply(w,a);K.wild.hide()};K.wild.init()}
  const now=()=>base(),stand=e=>{const s=surface(e.x,e.z,e.y);if(s>gnd(e.x,e.z)+.02){if(e.y<s||e.y-s<.3){e.y=s;if(e.vy<0)e.vy=0}e.rides=e.bsUp=true;return true}if(e.bsUp){e.rides=e.bsUp=false}return false};
  function step(dt,edt){hook();const g=K.guest(),b=own();if(b!==seen||g!=wasGuest){if(b!==seen){seen=b;if(b.site){const away=clamp((Date.now()-(b.last||Date.now()))/1000,0,86400*3);if(away>20)grow(away,b)}}wasGuest=g;if(!g)K.remote=null;all()}
    const h=X.hero;stand(h);if(base()&&base().site)for(const e of X.foes)if(!e.boss&&e.state!='dead'&&inside(e.x,e.z,4))stand(e);
    if((growT+=dt)>1){const v=K.guest()?K.remote:b;grow(growT,v);growT=0;crops();b.last=Date.now()}
    dodgeT=Math.max(0,dodgeT-dt);for(const n of['food','tonic']){const f=b.buff[n];if(f&&f.t>0&&(f.t-=dt)<=0){b.buff[n]=null;X.feed(`${f.id=='bed'?'Well rested':nm(f.id)} has worn off`)}}const up=h.state!='dead'&&h.state!='down',rg=buff('regen');if(up&&rg&&h.hp<h.max)h.hp=Math.min(h.max,h.hp+rg*dt);const sp=buff('spirit');if(up&&sp)h.spirit=Math.min(X.pipsMax(),h.spirit+sp*dt);
    if(!penOn&&X.pets&&X.pets.penSpot){penOn=true;X.pets.penSpot(()=>X.base.pen())}K.wild.step(dt);K.net.step(dt);K.raid.step(dt,edt);K.build.step(dt);K.load(dt);goals(dt);if(saveT>0&&(saveT-=dt)<=0)X.store()}
  function draw(dt){hook();if(X.mode=='title'&&own()!==seen){seen=own();all()}if(X.world){meshes();if(stampDirty&&(stampT-=dt)<=0){stampDirty=false;stampT=.4;earth();K.wild.mask()}}doors(dt);cutaway();K.wild.draw(dt);K.raid.draw(dt);K.build.draw(dt)}
  const night=()=>{const t=X.world?X.world.tod%1:0;return t>.6&&t<.96};
  X.base={get site(){const b=base();return b&&b.site},get level(){const b=base();return b?b.lv:0},inside,surface,get raid(){return K.raid.on},pen(){const b=base(),p=b&&b.site&&b.p.find(p=>PIECES[p.i].id=='pen'&&p.hp>0);return p?{x:b.site.x+p.x,z:b.site.z+p.z,r:1.7}:null},open:t=>K.ui.open(t),build:()=>K.build.start(),K};
  return{step,draw,near,hud:dt=>{K.ui.hud(dt);K.build.hud(dt);K.raid.hud(dt)},hp:()=>charm('hp')+buff('hp'),
    power:(e,o)=>1+buff('pow')+(o&&o.heavy?charm('heavy'):0)+(dodgeT>0?charm('dodge'):0)+(night()?charm('night'):0),
    menu:()=>[{label:'Bag',fn:()=>K.ui.open('bag')},...(K.guest()?[]:own().site?[{label:'Your base',fn:()=>K.ui.base()}]:[{label:'Found a base',fn:()=>K.ui.found()}])],fallen(){K.raid.fell()},
    on:{perfectDodge(){if(charm('dodge'))dodgeT=4},parry(){const v=charm('parry'),h=X.hero;if(v){h.hp=Math.min(h.max,h.hp+v);h.guard=Math.min(100,h.guard+12)}},kill(e){if(!e||e.noKill)return;const v=charm('leech'),m=charm('ember'),h=X.hero;if(v&&h.state!='dead')h.hp=Math.min(h.max,h.hp+v);if(m&&!e.boss)X.save.embers+=m;K.raid.killed(e)},wake(){K.build.stop();K.raid.stop()}}}};
