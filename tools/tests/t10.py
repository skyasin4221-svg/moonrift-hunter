from ms import *
with sync_playwright() as p:
    b,pg,er=boot(p,1100,620,q=1,save={'x':-175,'z':580,'met':1,'diffChosen':True,'blade':4,'done':{str(i):1 for i in range(10)},'training':{'done':3,'open':1,'said':{}}});pg.click('#start');pg.evaluate(STEP,[5,True])
    w=[]
    for i,s in [('s13',0),('s11',1),('s11',3),('s20',1)]:
        t=pg.evaluate("""([i,s])=>{const X=game.X,M=X.missions;M.begin(i,s);const p=M.peek().p;game.place(p.x+1.4,p.z+1.8);for(const e of[...X.foes])X.removeFoe(e);game.blind=true;for(let k=0;k<20;k++)game.tick(1/30);if(!M.talk&&game.s.near&&/^Speak/.test(game.s.near.label))game.s.near.f();window.lb=game.s.near&&game.s.near.label;const a=performance.now();for(let k=0;k<30;k++)game.tick(1/30);game.blind=false;game.tick(1/60);game.tick(1/60);return[!!M.talk,lb,Math.round(performance.now()-a)]}""",[i,s]);print(i,s,t);shot(pg,'d-'+i);w.append(i);pg.evaluate("()=>{const M=game.X.missions;let g=0;while(M.talk&&g++<60){M.talk.ch?M.choose(0):M.say()}}")
    pg.evaluate("()=>game.pause()");shot(pg,'v-pause');print(er[:4]);b.close()
from PIL import Image
S=Image.new('RGB',(1980,372*4))
for k,n in enumerate(['d-'+i for i in w]+['p-talk2','l-hud','v-pause']):
    i=Image.open(OUT+n+'.png').convert('RGB');i.thumbnail((660,372));S.paste(i,(k%3*660,k//3*372))
S.save('/tmp/d.png')
