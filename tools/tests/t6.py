from ms import *
WALK="""([secs])=>{const g=game,X=g.X,M=X.missions,S=()=>g.s;const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);g.blind=true;let t=0,log=[],last='',st=0,lx=0,lz=0,side=0,falls=0;const K=(window.__k??={});
 const tk=()=>{g.tick(1/30);t+=1/30};
 while(t<secs){const s=S(),h=s.hero,a=M.active();g.input.b.block=false;g.input.x=0;g.input.y=0;g.input.sprint=false;
  if(a&&a.id=='s5')return{end:a.id,t,log};if(!a){tk();continue}
  if(X.ren&&X.ren.busy){X.ren.skip();tk();continue}if(M.talk){if(M.talk.ch)M.choose(0);else M.say();tk();continue}
  if(s.mode=='menu'){const b=document.getElementById('msRe')||document.getElementById('ok');log.push('menu:'+document.getElementById('pb').innerText.slice(0,40));falls++;if(!b)return{nomenu:1,log};b.click();tk();continue}
  if(h.state=='dead')return{dead:1,t,log,wait:1};
  const tag=a.id+'.'+a.step+' '+a.kind;if(tag!=last){log.push(tag+'@'+Math.round(t)+' hp'+Math.round(h.hp));last=tag;st=t}
  const p=M.peek();if(a.kind=='lesson'){X.save.training.done=1;tk();continue}
  if(a.kind=='boss'&&!s.boss){for(const k of['embers'])X.save[k]=Math.max(X.save[k],0);if(!X.save.woken[p.p.n]&&X.save.embers<X.BOSS[p.p.n].embers)return{short:[X.save.embers,X.save.blade],log};}
  const fo=s.foes.filter(e=>e.state!='dead'&&(e.alert||e.boss)&&D(e,h)<(e.boss?99:16)).sort((x,y)=>D(x,h)-D(y,h));
  if(fo.length){if(s.horse&&s.horse.on)g.press('atk');const b=fo[0],q=D(b,h)-(b.R||.45);g.look(Math.atan2(h.x-b.x,h.z-b.z),.15);let act=null;
   for(const e of s.foes){if(e.boss&&e.warn&&e.warn.m){const w=e.warn,k=w.k||0,col=w.m.material.uniforms?w.m.material.uniforms.c.value:null;if(!col){if((e.t*1e3|0)%3==0)act='dash';continue}const gold=col.g>.3;if(Math.hypot(w.m.position.x-h.x,w.m.position.z-h.z)<w.m.scale.x+1&&k>.86)act=gold?'block':'dash'}if(!e.boss&&e.att&&D(e,h)<4)act=e.redAtk?(Math.random()<.2?'dash':null):(Math.random()<.5?'block':null)}
   if((b.v||0)>14&&q<4.5)act='dash';for(const o of s.shots)if(!o.mine&&Math.hypot(o.x-h.x,o.z-h.z)<2.6)act='block';
   if(act=='dash'){g.input.x=Math.random()<.5?1:-1;g.press('dash')}else if(act=='block')g.input.b.block=true;else if(h.hp<h.max*.4&&q>1.5)g.press('heal');else if(q>2.2)g.input.y=1;else if(b.state=='open')g.press('heavy');else g.press('atk');tk();continue}
  let T=p.p;if(p.k=='race')T=p.pts[Math.min(p.q.n,p.pts.length-1)];if(p.k=='collect'||p.k=='use'){const L=p.pts.filter((q,i)=>!(p.q.g>>i&1));T=L.sort((x,y)=>D(x,h)-D(y,h))[0]||p.p}if(p.k=='find')T=p.h;
  if(p.k=='defeat'||p.k=='camp'){const r=s.foes.filter(e=>e.state!='dead');if(r.length&&D(h,p.p)<30)T=r.sort((x,y)=>D(x,h)-D(y,h))[0]}
  if(p.k=='ride'){if(!s.horse||!s.horse.on)if(!K.c||t-K.c>8||t<K.c){K.c=t;g.callHorse()}tk();continue}
  if(D(T,h)>45&&!(s.horse&&s.horse.on)&&p.k!='talk'&&(!K.c||t-K.c>9||t<K.c)&&h.state=='move'&&!s.boss){K.c=t;g.callHorse()}
  const near=s.near,want=/^(Speak|Light|Break|Wake|Face|Free)/;if(near&&want.test(near.label)&&D(T,h)<6){near.f();if(S().mode=='menu'&&document.getElementById('ok')){const ok=document.getElementById('ok');if(a.kind=='boss'){if(ok.disabled)return{blocked:document.getElementById('pb').innerText,log};ok.click()}}for(let i=0;i<4;i++)tk();continue}
  if(s.horse&&s.horse.on&&D(T,h)<6&&p.k!='race'){g.press('dash');tk();continue}
  g.look(Math.atan2(h.x-T.x,h.z-T.z)+side,.15);g.input.y=1;g.input.sprint=D(T,h)>8;if((t*30|0)%60==0){if(Math.hypot(h.x-lx,h.z-lz)<1.2&&h.state=='move')side=(Math.random()<.5?1:-1)*(.8+Math.random());else side*=.3;if(Math.abs(side)<.2)side=0;lx=h.x;lz=h.z}
  if(D(T,h)<1&&p.k!='use'&&p.k!='talk')g.input.y=0;if((p.k=='use')&&h.state=='kneel'){g.input.y=0}
  if(t-st>150&&!s.boss)return{stuck:tag,h:[h.x|0,h.z|0],T:[T.x|0,T.z|0],near:near&&near.label,log};tk()}
 g.blind=false;return{t,log,more:1,h:[S().hero.x|0,S().hero.z|0]}}"""
with sync_playwright() as p:
    b,pg,er=boot(p,480,270,q=0);pg.evaluate("()=>{game.askDiff=true}");pg.click('#start');pg.evaluate("()=>{game.blind=true;game.tick(1/30);game.blind=false}");pg.click('#msd'+(sys.argv[1] if len(sys.argv)>1 else '1'))
    tot=0;re=False
    for i in range(40):
        r=pg.evaluate(WALK,[120]);tot+=r.get('t',0);print(json.dumps(r)[:900],flush=True)
        if r.get('wait'):pg.evaluate(STEP,[70,True]);pg.wait_for_timeout(2300);continue
        if not r.get('more'):break
        a=pg.evaluate("()=>[game.X.missions.active(),Object.keys(game.X.save.missions.done)]")
        if not re and a[1] and a[0]['step']>0:
            re=True;pg.evaluate("()=>game.X.store()");print('RELOAD at',a);pg.reload();pg.wait_for_function("()=>game.mods&&!document.getElementById('load')",timeout=60000);pg.click('#start');pg.evaluate(STEP,[10,True]);print('after',pg.evaluate("()=>[game.X.missions.active(),Object.keys(game.X.save.missions.done),game.s.mode]"))
    print('game seconds',tot,pg.evaluate("()=>[game.X.save.embers,game.X.save.coins,game.X.save.iron,game.X.save.bamboo,game.X.save.done]"),er[:5]);b.close()
