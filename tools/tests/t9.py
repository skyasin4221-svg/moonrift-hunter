from ms import *
SV={'x':-175,'z':580,'met':1,'diffChosen':True,'blade':4,'armor':4,'training':{'done':3,'open':1,'said':{}}}
with sync_playwright() as p:
    A,a,ea=boot(p,480,270,q=0,save=SV);c=A.new_context(viewport={'width':844,'height':390});B=c.new_page();eb=[]
    B.on('pageerror',lambda e:eb.append(str(e)[:300]));B.on('console',lambda m:eb.append(m.text[:300]) if m.type=='error' else None)
    B.add_init_script("if(!localStorage['%s'])localStorage['%s']=JSON.stringify(%s);let _g;Object.defineProperty(window,'game',{get(){return _g},set(v){v.hold=true;_g=v}})"%(KEY,KEY,json.dumps({**SV,'q':0})));B.goto(url);B.wait_for_function("()=>game&&game.mods&&!document.getElementById('load')",timeout=90000)
    J="h=>{const n=game.X.net;window.Q=[];n.on=true;n.host=h;n.name='Pal<b>';n.friend={x:-170,y:5,z:575,yaw:0};n.send=(k,d)=>{Q.push([k,JSON.parse(JSON.stringify(d??null))]);return true}}"
    for q,h in((a,True),(B,False)):q.click('#start');q.evaluate(STEP,[3,True]);q.evaluate(J,h)
    def sync(n=1,t=10):
        for _ in range(n):
            for q in(a,B):q.evaluate(STEP,[t,True])
            for q,r in((a,B),(B,a)):
                m=q.evaluate("()=>{const h=game.s.hero,o=[Q.splice(0),{x:h.x,y:h.y,z:h.z,yaw:h.yaw}];return o}");r.evaluate("([m,f])=>{Object.assign(game.X.net.friend,f);for(const[k,d]of m)game.X.net.hear(k,d)}",m)
    act="()=>game.X.missions.active()";sy=lambda:(a.evaluate(act),B.evaluate(act))
    a.evaluate("()=>game.X.missions.begin('s2',0)");sync(6);print('shared',[x and (x['id'],x['step']) for x in sy()])
    B.evaluate("()=>{const p=game.X.missions.peek().p;game.place(p.x+1.5,p.z+1)}");sync(2);print('guest near',B.evaluate("()=>game.s.near&&game.s.near.label"));B.evaluate("()=>game.s.near.f()");sync(2);print('host caption',a.evaluate("()=>document.getElementById('ms-sub').innerText"),'guest talk',B.evaluate("()=>!!game.X.missions.talk"))
    B.evaluate("()=>{const M=game.X.missions;let g=0;while(M.talk&&g++<40)M.talk.ch?M.choose(0):M.say()}");sync(3);print('after guest talk',[x['step'] for x in sy()])
    a.evaluate("()=>game.X.missions.begin('s2',2)");sync(4)
    for i in range(3):
        B.evaluate("i=>{const p=game.X.missions.peek().pts[i];game.place(p.x+1.8,p.z+1)}",i);sync(2,20);B.evaluate("()=>{for(const e of[...game.X.foes])game.X.removeFoe(e);game.tick(.01);game.s.near&&game.s.near.f()}");sync(5,14)
    sync(8,15);print('cages by guest',[x['step'] for x in sy()])
    a.evaluate("()=>game.X.missions.begin('a2',1)");sync(4);B.evaluate("()=>{const p=game.X.missions.peek().a;game.place(p.x+1,p.z+1)}");sync(2);B.evaluate("()=>{for(const e of[...game.X.foes])game.X.removeFoe(e);game.tick(.01);game.s.near.f()}");sync(4);print('carry',a.evaluate("()=>game.X.missions.peek().q"));B.evaluate("()=>game.press('dash')");sync(4);print('spill',a.evaluate("()=>game.X.missions.peek().q"));B.screenshot(path=OUT+'v-guest.png')
    B.evaluate("()=>{const p=game.X.missions.peek().b;game.place(p.x,p.z)}");sync(4);print('delivered',[x['step'] for x in sy()]);
    c0=[q.evaluate("()=>game.X.save.coins") for q in(a,B)];a.evaluate("()=>game.X.missions.finish()");sync(4);print('coins',c0,[q.evaluate("()=>[game.X.save.coins,!!game.X.missions.data.done.a2]") for q in(a,B)],sy())
    B.evaluate("()=>game.X.missions.board()");B.screenshot(path=OUT+'v-guestboard.png');B.evaluate("()=>{document.getElementById('msbo0').click()}");sync(3);print('ask',a.evaluate("()=>document.getElementById('ms-ask').innerText"));a.screenshot(path=OUT+'v-ask.png');a.keyboard.press('y');sync(5);print('accepted',sy())
    for q in(a,B):
        for k in('mss','msu','msd','msr','mso','msf','msn'):
            q.evaluate("k=>{for(const d of[null,1,'x',[],{},{id:'__proto__'},{id:'q:hunt:1:99:1:1'},{id:'q:echo:1:0:3:NaN'},{id:'s2',i:1e9,q:{g:'zz',n:Infinity,constructor:{}},p:[NaN,2]},{id:'s1',i:0,k:'said',d:{'<img>':1}},{id:'s4',k:9e9}])game.X.net.hear(k,d)}",k);
    sync(5);print('after junk',sy(),ea[:4],eb[:4])
    for q in(a,B):q.evaluate("()=>{game.X.net.on=false;game.X.net.friend=null}")
    for q in(a,B):q.evaluate(STEP,[20,True])
    print('apart',sy(),ea[:4],eb[:4]);A.close()
