from ms import *
import sys
def run(p,tag,w,h,touch):
    b,pg,er=boot(p,w,h,touch=touch,q=1);pg.evaluate("()=>{game.askDiff=true}");(pg.tap if touch else pg.click)('#start');pg.evaluate(STEP,[1,True]);shot(pg,tag+'-diff');pg.click('#msd1')
    pg.evaluate(STEP,[5,True]);pg.evaluate("()=>{if(game.X.ren.busy)game.X.ren.skip()}");pg.evaluate(STEP,[30,True]);shot(pg,tag+'-hud0')
    pg.evaluate("()=>{const p=game.X.missions.peek().p;game.place(p.x+2.4,p.z+1.6);game.X.yaw=.6}");pg.evaluate(STEP,[40,True]);shot(pg,tag+'-near')
    pg.evaluate("()=>{game.s.near.f()}");pg.evaluate(STEP,[45,True]);shot(pg,tag+'-talk1')
    pg.evaluate("()=>{const M=game.X.missions;let g=0;while(M.talk&&!M.talk.ch&&g++<30)M.say()}");pg.evaluate(STEP,[10,True]);shot(pg,tag+'-talk2')
    pg.evaluate("()=>{game.X.missions.choose(0);const M=game.X.missions;let g=0;while(M.talk&&g++<30)M.say()}");pg.evaluate(STEP,[70,True]);shot(pg,tag+'-hud')
    pg.keyboard.press('n');pg.evaluate(STEP,[1,True]);
    if not pg.evaluate("()=>game.s.mode=='menu'"):print('N did not open')
    shot(pg,tag+'-journal');pg.click('#mst2');shot(pg,tag+'-board');print(tag,er[:4]);b.close()
with sync_playwright() as p:
    for a in [('w',1100,620,False),('l',844,390,True),('p',390,844,True)]:
        if len(sys.argv)<2 or a[0] in sys.argv[1]:run(p,*a)
