from ms import *
with sync_playwright() as p:
    b,pg,er=boot(p,480,270,q=0,save={'met':1,'diffChosen':True,'training':{'done':3,'open':1,'said':{}}});pg.click('#start');pg.evaluate(STEP,[20,True])
    ids=sys.argv[1:] or ['auto']
    if ids==['auto']:
        for i in range(30):
            a=pg.evaluate("()=>game.X.missions.active()")
            if not a:pg.evaluate(STEP,[260,True]);a=pg.evaluate("()=>game.X.missions.active()")
            if not a:print('nothing active');break
            t=time.time();r=play(pg,400,12);print(a['id'],round(time.time()-t),'ok' if r.get('done') else json.dumps(r)[:1500],len(er),flush=True)
            if not r.get('done'):break
            if a['id'] in('s23','s24'):pg.wait_for_timeout(1500);pg.evaluate("()=>{if(game.X.ren.busy)game.X.ren.skip()}");pg.evaluate(STEP,[5,True]);print(pg.evaluate("()=>document.getElementById('pb').innerText.slice(0,500)"));pg.evaluate("()=>{const o=document.getElementById('ok');o&&o.click()}")
        for i in ['x1','x2','s24']+['a%d'%k for k in range(1,13)]:
            print(i,pg.evaluate("i=>game.X.missions.start(i)",i),end=' ');r=play(pg,400,12);print('ok' if r.get('done') else json.dumps(r)[:1500],len(er),flush=True)
            pg.evaluate("()=>{game.X.missions.data.nx=null}")
            if i=='s24':pg.wait_for_timeout(1500);pg.evaluate("()=>{if(game.X.ren.busy)game.X.ren.skip()}");pg.evaluate(STEP,[5,True]);print(pg.evaluate("()=>document.getElementById('pb').innerText.slice(0,300)"));pg.evaluate("()=>{const o=document.getElementById('ok');o&&o.click()}")
    print(pg.evaluate("()=>JSON.stringify(game.X.save.missions)"));print(er[:6]);b.close()
