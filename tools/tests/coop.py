from g1 import *
SV=dict(x=-175,z=580,met=1,diffChosen=True,training={'done':3,'open':1,'said':{}},blade=3,armor=3)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);P=[];ER=[]
    for n in 'AB':
        c=b.new_context(viewport={'width':640,'height':360},ignore_https_errors=True);g=c.new_page();er=[];ER.append(er)
        g.on('pageerror',lambda e,er=er:er.append('PAGE '+str(e)[:300]+(e.stack or '')[:300]));g.on('console',lambda m,er=er:er.append(m.text[:300]) if m.type=='error' else None)
        g.add_init_script("if(!localStorage['%s'])localStorage['%s']=JSON.stringify(%s);let _g;Object.defineProperty(window,'game',{get(){return _g},set(v){v.hold=true;_g=v}})"%(KEY,KEY,json.dumps({**SV,'q':0})))
        g.goto(url);g.wait_for_function("window.game&&!document.getElementById('load')",timeout=90000);P.append(g)
    A,B=P;T=lambda q,n:q.evaluate('n=>{game.blind=true;for(let i=0;i<n;i++){if(game.X.ren&&game.X.ren.busy)game.X.ren.skip();game.tick(1/30)}}',n)
    for q in P:q.click('#start');T(q,30)
    opn="()=>{const m=game.mods?game.mods:[];for(const x of m)if(x&&x.menu)for(const i of x.menu())if(/together/i.test(i.label)){i.fn();return i.label}return'none'}"
    print(A.evaluate(opn));A.click('#coop_h');A.wait_for_timeout(9000);t=A.locator('#pb').inner_text();print(t[:400].replace('\n','|'));import re
    code=re.search(r'\b([A-HJ-NP-Z2-9]{6}|[A-HJ-NP-Z2-9]{3} [A-HJ-NP-Z2-9]{3})\b',t);code=code and code[1].replace(' ','');print('code',code)
    print(B.evaluate(opn));B.fill('#coop_c',code);B.click('#coop_j')
    def go(n,k=4):
        for _ in range(n):
            for q in P:T(q,k)
            A.wait_for_timeout(25)
    go(120);st="()=>[game.X.net.on,game.X.net.host,!!game.X.net.friend,game.s.mode]"
    print(A.evaluate(st),B.evaluate(st))
    for q in P:q.evaluate("()=>{const o=document.getElementById('ok');if(game.s.mode=='menu'&&o)o.click();game.noStore()}")
    go(20)
    # build one base together
    print('coins sync / base',B.evaluate("()=>!!game.X.base"),A.evaluate("()=>JSON.stringify(Object.keys(game.X.base||{}))"))
    # one short mission together
    print('mission',A.evaluate("()=>game.X.missions.start('q:camp:43:1:2:2')"));go(30);print(B.evaluate("()=>game.X.missions.active()"))
    a=A.evaluate("()=>{const p=game.X.missions.peek().p;game.place(p.x+3,p.z);return [p.x,p.z]}");B.evaluate("a=>game.place(a[0]-3,a[1])",a);go(40)
    print('foes',A.evaluate("()=>game.s.foes.length"),B.evaluate("()=>[game.s.foes.length,game.s.foes.filter(f=>f.pup).length]"))
    KILL="()=>{const h=game.s.hero;h.hp=h.max;const f=game.s.foes.filter(f=>f.state!='dead').sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z))[0];if(f){h.x=f.x+1.6;h.z=f.z;game.press('atk')}}"
    for i in range(150):
        for q in P:q.evaluate(KILL)
        go(1,5)
        if i%30==29:print(i,A.evaluate("()=>[game.X.missions.active()?.step,game.s.foes.length]"),B.evaluate("()=>[game.X.missions.active()?.step,game.s.foes.length]"))
        if not A.evaluate("()=>game.X.missions.active()&&game.X.missions.active().id=='q:camp:43:1:2:2'"):break
    print('done?',A.evaluate("()=>game.X.missions.active()"),B.evaluate("()=>game.X.missions.active()"),'coins',A.evaluate("game.X.save.coins"),B.evaluate("game.X.save.coins"))
    # boss together
    A.evaluate("()=>{game.set({embers:50});game.wake(0)}");go(60);print('boss',A.evaluate("()=>game.s.boss&&game.s.boss.list[0].hp"),B.evaluate("()=>game.s.boss&&game.s.boss.list[0].hp"))
    for i in range(260):
        for q in P:q.evaluate(KILL)
        go(1,5)
        if not A.evaluate("()=>!!game.s.boss"):break
    go(80);print('rounds',i,'won',A.evaluate("()=>[game.X.save.done,!!game.s.boss]"),B.evaluate("()=>[game.X.save.done,!!game.s.boss]"))
    print(ER);b.close()
