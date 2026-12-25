from ms import *
T=sys.argv[1:] or ['hunt','race','courier','rescue','waves','treasure','ladder','gather','escort','steal','vigil','echo']
FAIL="""([k])=>{const g=game,X=g.X,M=X.missions,S=()=>g.s;g.blind=true;const T=n=>{for(let i=0;i<n;i++)g.tick(1/30)};let p=M.peek();const far=()=>{const h=S().hero;h.inv=9};
 if(p.k=='ride'){g.callHorse();for(let i=0;i<20&&M.peek().k=='ride';i++)T(20);p=M.peek()}
 if(p.k=='goto'){g.place(p.p.x,p.p.z);T(5);p=M.peek()}
 const step=p.i;
 if(p.k=='race'){g.place(p.pts[0].x,p.pts[0].z);T(4)}
 if(p.k=='collect'){g.place(p.pts[0].x,p.pts[0].z);T(4)}
 if(p.k=='carry'){g.place(p.a.x+.4,p.a.z);T(5);const n=S().near;if(n)n.f();T(2);if(p.q.s!=null&&!p.q.t){for(let i=0;i<14&&S().mode=='play';i++){g.press('dash');T(34)}}}
 if(['defend','escort','ladder'].includes(p.k)){g.place(p.p.x+2,p.p.z);T(150);if(p.k=='escort')for(let i=0;i<60&&!M.peek().foes.some(r=>!r.dead);i++){const e=M.peek().p,h=S().hero;h.x=e.x+4;h.z=e.z;h.inv=9;T(20)}if(p.k!='ladder')g.place(p.p.x+45,p.p.z)}
 if(['defeat','steal','survive','find','echo','use'].includes(p.k)){g.place((p.p.x)+3,p.p.z);T(30);const n=S().near;if(p.k=='echo'&&n)n.f();T(90);S().hero.inv=0;X.save.met=1;X.harm(99999,{x:S().hero.x+1,z:S().hero.z,type:'raider'});T(20);g.blind=false;return{died:S().hero.state,k:p.k}}
 for(let i=0;i<260&&S().mode=='play'&&M.active();i++){const h=S().hero,q=M.peek();if(q.k=='escort'&&!q.foes.some(r=>!r.dead)){const e=q.p;h.x=e.x+4;h.z=e.z;}h.hp=h.max;h.inv=9;T(30)}
 g.blind=false;return{mode:S().mode,k:p.k,q:M.peek()&&M.peek().q,txt:document.getElementById('pb').innerText.slice(0,90)}}"""
with sync_playwright() as p:
    b,pg,er=boot(p,480,270,q=0,save={'x':-175,'z':580,'met':1,'diffChosen':True,'blade':4,'armor':3,'done':{'0':1,'1':1,'2':1},'training':{'done':3,'open':1,'said':{}}});pg.click('#start');pg.evaluate(STEP,[5,True])
    for k in T:
      for st in (1,3):
        i=f'q:{k}:{4242+st*17}:1:{st}:2'
        ok=pg.evaluate("i=>game.X.missions.start(i)",i);t=time.time()
        f=pg.evaluate(FAIL,[k])
        if 'died' in f:pg.wait_for_timeout(2400);f['after']=pg.evaluate("()=>[game.s.mode,document.getElementById('pb').innerText.slice(0,80)]")
        print(k,st,ok,'FAIL->',json.dumps(f)[:330],flush=True)
        if pg.evaluate("()=>!!document.getElementById('msRe')&&game.s.mode=='menu'"):pg.evaluate("()=>document.getElementById('msRe').click()")
        else:print('   no retry panel')
        pg.evaluate(STEP,[3,True]);print('   retry at',pg.evaluate("()=>game.X.missions.active()&&game.X.missions.active().kind"))
        r=play(pg,400,10);print('   WIN',round(time.time()-t),'ok' if r.get('done') else json.dumps(r)[:1200],len(er),flush=True);pg.evaluate("()=>{game.X.missions.data.nx=null;game.X.missions.data.back=null}")
        if not r.get('done'):pg.evaluate("()=>{const o=document.getElementById('ok')||document.getElementById('msLv');if(game.s.mode=='menu'&&o)o.click()}")
    print(pg.evaluate("()=>{const d=game.X.missions.data;return[d.n,d.streak,d.best,d.offers]}"));print(er[:6]);b.close()
