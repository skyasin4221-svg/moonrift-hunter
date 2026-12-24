from g1 import *
import sys
BOT="""([n,skill,secs])=>{const g=game,S=()=>g.s,log={};g.noStore();const B=[[1,1],[2,1],[2,2],[3,2],[3,3],[4,3],[4,4],[5,4],[5,5],[6,5],[3,3],[5,5]][n];g.set({blade:B[0],armor:B[1],embers:999,kunai:99,rice:4,met:1,spirit:Math.min(3,n/3|0),pouch:3,done:Object.fromEntries([...Array(Math.min(n,n>9?6:9)).keys()].map(i=>[i,1])),stance:n==7?1:0});
 if(!S().boss)g.wake(n);g.blind=true;let t=0,hits=0,hp=S().hero.hp,parries=0,last=9,hold=0,deaths=0,used={};const h=S().hero;
 while(t<secs){const s=S();if(s.mode!='play')break;const L=s.boss?s.boss.list.filter(b=>b.state!='dead'):[];if(!s.boss||!L.length)break;const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);let b=L.sort((x,y)=>D(x,h)-D(y,h))[0];const q=D(b,h)-b.R;if(s.lock!==b&&s.lock&&!L.includes(s.lock))0;g.input.b.block=false;g.input.x=0;g.input.y=0;
  g.look(Math.atan2(h.x-b.x,h.z-b.z),.15);if(b.last)used[b.last[0]]=1;let act=null;
  for(const e of s.foes){if(!e.warn||!e.warn.m)continue;const w=e.warn,k=w.k||0,col=w.m.material.uniforms?w.m.material.uniforms.c.value:null;if(!col)continue;const gold=col.g>.3,near=Math.hypot(w.m.position.x-h.x,w.m.position.z-h.z)<w.m.scale.x+1;if(near&&k>.86)act=gold?'block':'dash'}
  if(!act&&(b.v||0)>14&&q<4.5)act='dash';for(const r of s.rings){const d=Math.hypot(r.x-h.x,r.z-h.z);if(!r.hit&&d-r.r>0&&d-r.r<1.7)act='dash'}for(const o of s.shots)if(!o.mine&&Math.hypot(o.x-h.x,o.z-h.z)<2.6)act='block';
  for(const e of s.foes)if(!e.boss&&e.gen&&D(e,h)<3.5&&e.pose&&Math.random()<.2)act='block';
  if(act&&Math.random()>skill&&hold<=0){act=null;hold=.4}hold-=1/30;
  if(act=='dash'){g.input.x=Math.random()<.5?1:-1;g.press('dash')}else if(act=='block')g.input.b.block=true;else if(h.hp<h.max*.42&&q>2)g.press('heal');else if(b.fly)g.press('kunai');else if(b.hidden){g.input.x=1;g.input.sprint=true}else if(q>2.2)g.input.y=1;else if(b.state=='open'||b.soft||b.shell)g.press('heavy');else if(!b.gen||b.k>.55||Math.random()<.5)g.press('atk');
  if(h.hp<hp-.5){hits++}hp=h.hp;g.tick(1/30);t+=1/30;if(![h.x,h.z,h.y,b.x,b.z].every(isFinite))return'NaN at '+t}
 g.blind=false;g.input.b.block=false;const s=S(),l=s.boss?s.boss.list:[];return{t:Math.round(t),hp:Math.round(h.hp)+'/'+h.max,hits,left:Math.round(100*l.reduce((a,b)=>a+Math.max(0,b.hp),0)/Math.max(1,l.reduce((a,b)=>a+b.max,0)))+'%',state:h.state,used:Object.keys(used).join(' ')}}"""
if __name__=='__main__':
  sk=float(sys.argv[1]);ns=[int(x) for x in sys.argv[2].split(',')]
  with sync_playwright() as p:
    for n in ns:
      b,pg,er=boot(p,480,270,q=0);pg.click('#start')
      try:print(n,pg.evaluate(BOT,[n,sk,300]),flush=True)
      except Exception as e:print(n,'CRASH',str(e)[:700],flush=True)
      if er:print('   ERR',er[:2])
      b.close()
