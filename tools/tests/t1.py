from ms import *
with sync_playwright() as p:
    b,pg,er=boot(p,480,270,q=0);pg.evaluate("()=>{game.askDiff=true}");pg.click('#start');pg.evaluate("()=>{game.blind=true;game.tick(1/30);game.blind=false}")
    print('mode',pg.evaluate("()=>[game.s.mode,document.getElementById('pb').innerText.slice(0,200)]"));pg.click('#msd1');pg.evaluate(STEP,[50,True])
    print(pg.evaluate("()=>[game.X.missions.active(),game.X.save.diff,game.X.save.diffChosen,game.X.ren.busy]"))
    for i in range(5):
        t=time.time();r=play(pg);print(i,round(time.time()-t),json.dumps(r)[:900]);pg.evaluate(STEP,[200,True])
        if not r.get('done'):break
    print(pg.evaluate("()=>JSON.stringify(game.X.save.missions)"));print(er[:6]);b.close()
