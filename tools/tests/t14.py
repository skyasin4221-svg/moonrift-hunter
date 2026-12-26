from g1 import *
import g1
g1.url='file:///home/claude/game/dist/Moonrift%20Hunter.html'
OLD=dict(x=-175,z=580,met=1,diffChosen=True,blade=4,armor=4,coins=500,done={'0':1,'1':1},q=1,training={'done':3,'open':1,'said':{}},bag=dict(stew=2))
RUN="n=>{game.blind=true;for(let i=0;i<n;i++){if(game.X.ren&&game.X.ren.busy)game.X.ren.skip();game.tick(1/60)}}"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=b.new_context(viewport={'width':891,'height':411},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(90000);er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' else None)
    pg.add_init_script("window.PADS=[];Object.defineProperty(navigator,'getGamepads',{value:()=>window.PADS});if(!localStorage['%s'])localStorage['%s']=JSON.stringify(%s);let _g;Object.defineProperty(window,'game',{get(){return _g},set(v){v.hold=true;v.blind=true;_g=v}})"%(KEY,KEY,json.dumps(OLD)))
    pg.goto(g1.url);pg.wait_for_function("window.game&&!document.getElementById('load')");J=pg.evaluate;J("document.getElementById('start').click()");J(RUN,200)
    print('old save',J("[game.X.save.blade,game.X.save.coins,JSON.stringify(game.X.arms.data),game.X.power()]"))
    print('chest',J("""()=>{const X=game.X,s=X.world.spots.filter(s=>s.kind=='chest')[0];X.save.camps[s.s.name]=1;for(const e of[...X.foes])X.removeFoe(e);game.place(s.x+1,s.z+1);X.hero.fightT=0;return s.s.name}"""));J("()=>{for(const e of[...game.X.foes])game.X.removeFoe(e)}");J(RUN,4);J("()=>{for(const e of[...game.X.foes])game.X.removeFoe(e)}");J("()=>game.tick(1/60)");print('prompt',J("document.getElementById('act').textContent"));J("()=>game.use()");pg.wait_for_timeout(900);J(RUN,200);print(J("[game.X.save.coins,JSON.stringify(game.X.arms.data.own),JSON.stringify(game.X.arms.skill)]"))
    P="b=>{const m=x=>({connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===x,value:i===x?1:0}))});PADS=[m(b)];game.X.padTest(1/60);PADS=[m(-1)];game.X.padTest(1/60);return [document.querySelector('#bsScr .tb.on')?.textContent,document.activeElement?.textContent?.slice(0,24)||document.activeElement?.getAttribute('aria-label')]}"
    J("document.getElementById('bsBg').click()");print('pad',[J(P,x) for x in (5,13,13,0,5,13,15,0,4,1)],J("game.X.mode"))
    print('talk',J("""()=>{const X=game.X,n=X.world.npcs.find(n=>n.title=='Daichi');game.place(n.x+Math.sin(n.yaw)*1.8,n.z+Math.cos(n.yaw)*1.8);return 1}"""));J(RUN,30);print(J("document.getElementById('act').textContent"));J("()=>game.use()");J(RUN,30);print(J("document.getElementById('ms-talk').innerText"))
    for i in range(6):J("()=>{const c=document.querySelector('#ms-talk .c button');if(c)c.click();else document.getElementById('ms-talk').click()}");J(RUN,40)
    print(J("document.getElementById('pb').innerText.slice(0,120)"));print(er);b.close()
