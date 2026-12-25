// The shared base in co-op. The host owns it. The friend asks, the host checks and tells both. Every field that arrives is checked.
import {PIECES,CROPS,ITEMS,STONE} from './base-data.js';
export function makeNet(K){const {X}=K,{net,hyp}=X,N={},W=new Map();let tag=0,askT=0,was=0,raidT=0;
  const f=(v,a,b)=>{v=+v;return Number.isFinite(v)&&v>=a&&v<=b?v:null},i_=(v,a,b)=>{v=f(v,a,b);return v===null?null:Math.round(v)},r2=v=>Math.round(v*100)/100,CK=Object.keys(CROPS),host=()=>net.on&&net.host,send=(k,d)=>net.on&&net.send(k,d);
  // one piece as a short line of numbers
  const enc=N.enc=p=>[p.id||0,p.i,r2(p.x),r2(p.z),r2(p.y),p.r,p.l||0,Math.round(p.hp),p.w||0,p.d||0,r2(p.g||0),p.c?CK.indexOf(p.c)+1:0,p.o?1:0,Math.round(p.wt||0)].join(',');
  const dec=N.dec=s=>{if(typeof s!='string'||s.length>140)return null;const a=s.split(',').map(Number);if(a.length!=14||a.some(v=>!Number.isFinite(v)))return null;const q=PIECES[a[1]];if(!q||!Number.isInteger(a[0])||a[0]<0||Math.abs(a[2])>32||Math.abs(a[3])>32||Math.abs(a[4])>60)return null;const n=(v,lo,hi)=>Math.min(hi,Math.max(lo,Math.round(v))),p={id:a[0],i:a[1],x:a[2],z:a[3],y:a[4],r:n(a[5],0,7),l:n(a[6],0,2),hp:n(a[7],0,q.hp||0)};if(q.snap=='roof'){p.w=n(a[8],1,5);p.d=n(a[9],1,5)}p.g=Math.min(1,Math.max(0,a[10]));if(q.id=='plot')p.c=CK[a[11]-1]||null;if(a[12])p.o=1;p.wt=n(a[13],0,300);return p};
  N.full=()=>{if(!host())return;const b=K.own(),S=b.site;send('b.s',S?{x:r2(S.x),z:r2(S.z),y:r2(S.y),lv:b.lv,n:b.p.length,sh:b.sh}:{none:1});if(!S)return;const L=b.p.map(enc);for(let i=0;i<L.length;i+=44)send('b.p',L.slice(i,i+44));for(let i=0;i<(b.cut||[]).length;i+=90)send('b.c',b.cut.slice(i,i+90).map(c=>c[0]+','+c[1]))};
  N.piece=p=>{if(host())send('b.a',enc(p))};N.gone=p=>{if(host())send('b.r',p.id)};N.hp=p=>{if(host())send('b.h',[p.id,p.hp])};N.level=()=>{if(host())send('b.l',K.own().lv)};N.felled=(e,a)=>send('b.f',[r2(e.x),r2(e.z),r2(a)]);N.raid=(k,d={})=>{if(host())send('b.w',{k,...d})};
  // the friend's requests: the answer comes back with the same tag. Without an answer the cost is returned
  const ask=(k,d,yes,no)=>{const t=++tag;W.set(t,{t:X.time+6,yes,no});if(!send(k,{t,...d})){W.delete(t);no('You are not connected.')}};
  N.place=(p,cost)=>ask('b.q',{s:enc(p)},()=>{X.sfx('slam')},why=>{for(const k in cost)K.bag.add(k,cost[k]);X.feed(why+' Your materials are back.')});
  N.remove=(p,cost)=>ask('b.d',{id:p.id},m=>{if(m.mine)for(const k in cost)K.bag.add(k,cost[k]);X.sfx('dash');X.feed(m.mine?'Taken down. The materials are yours.':'Taken down. The materials went to your friend.')},why=>X.feed(why));
  N.move=(p,n)=>ask('b.m',{id:p.id,s:enc({...p,...n})},()=>X.sfx('slam'),why=>X.feed(why));
  N.use=(p,a,arg)=>ask('b.u',{id:p.id,a,c:arg?CK.indexOf(arg):-1},m=>{if(m.o&&typeof m.o=='object'){const o={};for(const k of Object.keys(m.o).slice(0,4)){const n=i_(m.o[k],1,12);if(ITEMS[k]&&n)o[k]=n}K.reap(o,PIECES[p.i].id)}},()=>{if(a=='plant'&&arg)K.bag.add(CROPS[arg].seed,1)});
  const on=(k,fn)=>net.listen(k,d=>{if(X.world)fn(d)}),find=(b,id)=>b&&b.p.find(p=>p.id===id);
  // ---- on the host
  const near=()=>{const q=net.friend,s=K.own().site;return q&&s&&hyp(q.x-s.x,q.z-s.z)<60},rep=(t,ok,o={})=>send('b.k',{t,ok:ok?1:0,...o}),tg=d=>d&&typeof d=='object'?i_(d.t,1,1e9):null;
  on('b.hi',()=>{if(host())N.full()});
  on('b.q',d=>{const t=tg(d);if(!host()||!t)return;const b=K.own(),p=dec(d.s);if(!p||!b.site)return rep(t,0,{w:'That cannot be built here.'});const q=PIECES[p.i];p.hp=q.hp||0;p.g=0;p.c=null;p.wt=0;if(!near())return rep(t,0,{w:'Too far away.'});const n=K.fit(q,p,b),bad=n?K.bad(q,n,b):'Nothing to build it on';if(bad)return rep(t,0,{w:bad+'.'});const done=K.add({...p,...n},true);done.by=1;rep(t,1)});
  on('b.d',d=>{const t=tg(d);if(!host()||!t)return;const b=K.own(),p=find(b,d.id);if(!p||!near())return rep(t,0,{w:'It is already gone.'});const mine=!!p.by;K.drop(p,!mine);rep(t,1,{mine:mine?1:0})});
  on('b.m',d=>{const t=tg(d);if(!host()||!t)return;const b=K.own(),p=find(b,d.id),q=p&&dec(d.s);if(!p||!q||q.i!=p.i||!near())return rep(t,0,{w:'It cannot go there.'});const why=K.shift(p,q);rep(t,!why,{w:(why||'')+'.'})});
  on('b.u',d=>{const t=tg(d);if(!host()||!t)return;const p=find(K.own(),d.id),c=CK[d.c];if(!p||!near()||!['plant','water','pick','feed','mend'].includes(d.a))return rep(t,0);if(d.a=='mend'){if(p.hp<(PIECES[p.i].hp||0))K.mend(p);return rep(t,1)}const o=K.act(p,d.a,c);rep(t,!!o,o&&d.a=='pick'?{o}:{})});
  // ---- on the friend's side
  let left=0;const G=fn=>d=>{if(K.guest())fn(d)};
  on('b.s',G(d=>{if(!d||typeof d!='object')return;if(d.none){K.remote={site:null,p:[],lv:1,cut:[],sh:0};K.all();return}const x=f(d.x,-400,400),z=f(d.z,-700,700),y=f(d.y,-5,120);if(x===null||z===null||y===null)return;K.remote={site:{x,z,y},p:[],lv:i_(d.lv,1,10)||1,cut:[],sh:i_(d.sh,0,STONE.hp)??STONE.hp,buff:{},fav:[]};left=i_(d.n,0,400)||0;K.all()}));
  on('b.p',G(L=>{const b=K.remote;if(!b||!b.site||!Array.isArray(L))return;for(const s of L.slice(0,60)){const p=dec(s);if(p&&b.p.length<300&&!find(b,p.id))b.p.push(p)}K.all()}));
  on('b.c',G(L=>{const b=K.remote;if(!b||!Array.isArray(L))return;for(const s of L.slice(0,100)){const c=String(s).split(',').map(Number);if(c.length==2&&c.every(v=>Number.isFinite(v)&&Math.abs(v)<32)&&b.cut.length<260)b.cut.push(c)}K.all()}));
  on('b.a',G(s=>{const b=K.remote,p=dec(s);if(!b||!b.site||!p)return;const o=find(b,p.id);if(o){K.dirt(o);const mv=o.x!=p.x||o.z!=p.z||o.r!=p.r||(o.hp>0)!=(p.hp>0);Object.assign(o,p);if(!mv)K.dirt(o)}else if(b.p.length<300)b.p.push(p);K.index();K.dirt(p)}));
  on('b.r',G(id=>{const b=K.remote,p=find(b,id);if(!p)return;b.p.splice(b.p.indexOf(p),1);K.index();K.dirt(p)}));
  on('b.h',G(d=>{if(!Array.isArray(d))return;const p=find(K.remote,d[0]),h=i_(d[1],0,900);if(p&&h!==null){p.hp=Math.min(h,PIECES[p.i].hp);const S=K.remote.site;X.spark(S.x+p.x,S.y+p.y+1,S.z+p.z,8,'#d8a468',4)}}));
  on('b.l',G(v=>{const l=i_(v,1,10);if(l&&K.remote){K.remote.lv=l;X.feed(`The base is now level ${l}`)}}));
  on('b.k',G(d=>{const t=tg(d),w=W.get(t);if(!w)return;W.delete(t);d.ok?w.yes(d):w.no(typeof d.w=='string'?d.w.slice(0,80):'That did not work.')}));
  on('b.f',d=>{if(!Array.isArray(d))return;const x=f(d[0],-400,400),z=f(d[1],-700,700),a=f(d[2],-20,20);if(x===null||z===null||a===null||!net.friend||hyp(net.friend.x-x,net.friend.z-z)>30)return;K.wild.fellAt(x,z,a)});
  on('b.w',G(d=>{if(!d||typeof d!='object')return;const R=K.raid,n=i_(d.n,1,4)||1,w=i_(d.w,1,4)||1;if(d.k=='warn'||d.k=='start'){X.sfx('roar');X.sfx('bell');X.msg('A war horn',d.k=='start'?'Raiders are coming for the base':'Your friend decides whether to fight',2.6);if(d.k=='start')R.view={w:1,n:w,l:0,ph:'wait'}}else if(d.k=='wave'){R.view={w,n,l:0,ph:'fight'};X.msg(`Wave ${w} of ${n}`,'',1.8)}else if(d.k=='tick'){if(R.view){R.view.l=i_(d.l,0,12)||0;R.view.ph=d.p?'wait':'fight';R.view.s=i_(d.s,0,STONE.hp)||0}}
    else if(d.k=='win'){R.view=null;const T=i_(d.T,1,3)||1;K.gain({coins:20+T*25,iron:1+T,embers:3+T*2,...(T>1?{silk:1}:{})});X.sfx('level');X.msg('The base holds','You share the spoils',3.4);K.did('raid')}else if(d.k=='lost'){R.view=null;X.msg('The raiders leave','The base will be mended',2.6)}else if(d.k=='paid')X.feed('Your friend paid the raiders off.')}));
  N.step=dt=>{const s=net.on?net.host?1:2:0;if(s!=was){was=s;W.clear();K.raid.view=null;askT=0;if(s==1)N.full();if(s!=1)for(const p of K.own().p)delete p.by}
    if(s==2&&!K.remote&&(askT-=dt)<0){askT=2.5;send('b.hi',1)}for(const[t,w]of W)if(X.time>w.t){W.delete(t);w.no('No answer.')}if(s==1&&K.raid.on&&(raidT-=dt)<0){raidT=.5;N.raid('tick',{l:K.raid.left,p:K.raid.phase=='wait'?1:0,s:Math.round(K.own().sh)})}};
  return N}
