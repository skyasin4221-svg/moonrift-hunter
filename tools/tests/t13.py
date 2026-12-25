from ms import *
with sync_playwright() as p:
    b,pg,er=boot(p,480,270,q=0,save={'x':-175,'z':580,'done':{'0':1,'1':1,'2':1,'3':1},'met':1,'diffChosen':True,'training':{'done':3,'open':1,'said':{}}});pg.click('#start');pg.evaluate(STEP,[20,True])
    for k in ['camp','beast','hunt','rescue','waves','escort','vigil','treasure','ladder','gather','steal','courier','race','echo']:
      for s in (1,3):
        ok=pg.evaluate("i=>game.X.missions.start(i)",f'q:{k}:{40+s}:{s}:{s}:4');a=pg.evaluate('()=>game.X.missions.active()');r=play(pg,400,8);print(k,s,ok,a and a['id'],'ok' if r.get('done') else json.dumps(r)[:500],len(er),flush=True)
        if not r.get('done'):pg.evaluate("()=>game.X.missions.stop&&game.X.missions.stop()")
    print(er[:4]);b.close()
