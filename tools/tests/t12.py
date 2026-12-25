from ms import *
os.chdir('/home/claude/game')
with sync_playwright() as p:
    b,pg,er=boot(p,480,270,q=0,save={'x':-55,'z':470,'met':1,'diffChosen':True,'missions':None});pg.click('#start');pg.evaluate(STEP,[10,True])
    for g in('archery','axe'):
        print(g,pg.evaluate("""g=>{const X=game.X,M=X.missions;const ok=M.start(`q:${g}:77:0:2:1`),m=M.mission(`q:${g}:77:0:2:1`),t=m.steps[0].score;X.fun.start(g);for(let i=0;i<5;i++)game.tick(1/60);const on=X.fun.playing();X.fun.quit();M.event(g,{score:t-1});const a=!!M.active();M.event(g,{score:t});return[ok,on,t,a,M.active(),M.data.n]}""",g))
    s=pg.evaluate("()=>{const c={};for(let i=0;i<60;i++){game.X.missions.data.offers=null;for(const o of game.X.missions.offers()){const k=o.split(':')[1];c[k]=(c[k]||0)+1}}return c}");print(s,er[:4]);b.close()
