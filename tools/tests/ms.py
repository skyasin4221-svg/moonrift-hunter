import sys,os,time;sys.path.insert(0,'/home/claude/game');os.chdir('/tmp/ms' if os.path.isdir('/tmp/ms') and not os.environ.get('REAL') else '/home/claude/game')
from g1 import *
OUT='/home/claude/game/shots/missions/'
BOT="""([budget])=>{const g=game,X=g.X,S=()=>g.s,M=X.missions;g.blind=true;const $=i=>document.getElementById(i),log=[];
 const T=n=>{for(let i=0;i<n;i++)g.tick(1/30)},go=p=>{if(!p)return;const h=S().hero;if(Math.hypot(h.x-p.x,h.z-p.z)>.8)g.place(p.x+.3,p.z+.3)},killAll=()=>{let n=0;for(const e of[...X.foes])if(e.state!='dead'&&(e.ms||e.site||e.alert)&&!e.noKill){X.kill(e);n++}return n},use=re=>{T(2);const n=S().near;if(n&&re.test(n.label)){n.f();return true}return false};
 const id0=M.active()&&M.active().id;let last='';
 for(let t=0;t<budget;t++){const s=S();s.hero.hp=s.hero.max;const a=M.active();if(!a||a.id!=id0){g.blind=false;return{done:true,log}}
  if(X.ren&&X.ren.busy){X.ren.skip();T(3);continue}
  if(M.talk){if(M.talk.ch)M.choose(t%M.talk.ch.length);else M.say();T(1);continue}
  if(s.mode=='menu'){const b=$('ok')||$('msRe');log.push('menu '+$('pb').innerText.slice(0,60).replace(/\\n/g,' '));if(b)b.click();T(1);continue}
  const p=M.peek(),tag=p.id+'.'+p.i+' '+p.k;if(tag!=last){log.push(tag+' d='+(p.p?Math.round(Math.hypot(p.p.x-s.hero.x,p.p.z-s.hero.z)):'-'));last=tag}
  if(s.boss){for(const e of s.boss.list)if(e.state!='dead'){X.kill(e)}T(4);if(s.boss)return{wait:3,log};continue}
  switch(p.k){
   case'goto':case'scene':go(p.p);T(4);if(killAll())T(100);break;
   case'talk':go(p.p);T(5);if(killAll()){T(100);break}if(!use(/^Speak/))T(5);break;
   case'ride':if(!s.horse||!s.horse.on)g.callHorse();T(20);break;
   case'lesson':X.save.training.done=1;T(2);break;
   case'race':if(s.horse)s.horse.on=false;go(p.pts[p.q.n]);T(3);break;
   case'collect':{const i=p.pts.findIndex((q,i)=>!(p.q.g>>i&1));go(p.pts[i]);T(3);killAll();break}
   case'camp':case'defeat':case'duel':case'ladder':case'defend':case'survive':go(p.p);T(12);killAll();T(6);break;
   case'use':{const i=p.pts.findIndex((q,i)=>!(p.q.g>>i&1));if(i<0){T(10);break}go(p.pts[i]);T(4);if(killAll()){T(110)}use(/./);T(90);break}
   case'give':X.save.bamboo=X.save.iron=X.save.silk=60;go(p.p);T(4);killAll();use(/./);T(100);break;
   case'find':go(p.h);T(4);if(killAll())T(100);use(/./);T(80);break;
   case'carry':if(!p.q.c){go(p.a);T(3);killAll();use(/./);T(2)}else{const m={x:(p.a.x+p.b.x)/2,z:(p.a.z+p.b.z)/2};go(p.b);T(4);killAll();T(100)}break;
   case'steal':go(p.p);T(4);killAll();T(110);use(/./);T(4);break;
   case'escort':case'follow':if(p.p)go(p.p);T(12);killAll();T(2);break;
   case'boss':{const n=X.sites.find(q=>Math.abs(q.x-p.p.x)<1&&q.n!=null).n;g.wake(n);T(80);break}
   case'echo':go(p.p);T(3);if(killAll())T(100);use(/echo/);T(80);break;
   case'shrines':{const q=X.sites.filter(q=>q.kind=='shrine'&&!X.save.shrines[q.x|0])[0];go({x:q.x+1.9,z:q.z+1.4});T(5);if(killAll())T(100);use(/Pray/);if(S().mode=='menu')$('ok').click();T(2);break}
   default:return{stuck:p.k,log}}
 }g.blind=false;const p=M.peek();return{timeout:p&&[p.id,p.i,p.k,JSON.stringify(p.q)],near:S().near&&S().near.label,mode:S().mode,h:[S().hero.x|0,S().hero.z|0,S().hero.state],p:p&&p.p,foes:X.foes.map(e=>[e.type,e.state,e.alert]).slice(0,6),log}}"""
boot0=boot
def boot(*a,**k):
    b,pg,er=boot0(*a,**k)
    try:pg.wait_for_function("()=>game.mods",timeout=60000)
    except Exception:print('MODULES DID NOT LOAD',er[:5]);raise
    return b,pg,er
def play(pg,budget=260,tries=8):
    log=[]
    for _ in range(tries):
        r=pg.evaluate(BOT,[budget]);log+=r.get('log',[])
        if r.get('wait'):pg.wait_for_timeout(r['wait']*1000);pg.evaluate(STEP,[70,True]);continue
        r['log']=log;return r
    return {'gaveup':1,'log':log}
def shot(pg,n):pg.screenshot(path=OUT+n+'.png')
