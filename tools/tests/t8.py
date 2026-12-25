from ms import *
V={ # name: (id, step, script after begin)
 'cages':('s2',2,"p=M.peek();g.place(p.pts[0].x+2.6,p.pts[0].z+3);g.look(.6,.18)"),
 'race':('s3',2,"g.callHorse();T(60);p=M.peek();let h=S().hero;S().horse.x=h.x=p.pts[0].x;S().horse.z=h.z=p.pts[0].z;T(4);const a=p.path.at(14);g.look(Math.atan2(h.x-a.x,h.z-a.z),.15);g.input.y=1;T(30)"),
 'cart':('s7',1,"p=M.peek();const a=p.path.at(3);g.place(a.x+2.5,a.z+2);T(60);const q=M.peek().p;const h=S().hero;h.x=q.x+3;h.z=q.z+3;g.look(Math.atan2(h.x-q.x,h.z-q.z)+.3,.2);T(10)"),
 'defend':('s13',2,"p=M.peek();g.place(p.p.x+4,p.p.z+7);T(320);g.look(.4,.2)"),
 'steal':('s9',1,"p=M.peek();g.place(p.p.x+13,p.p.z+13);g.look(.78,.3);T(40)"),
 'prints':('s12',0,"p=M.peek();const a=p.path.at(8),b=p.path.at(16);g.place(a.x,a.z);g.look(Math.atan2(a.x-b.x,a.z-b.z),.4);T(20)"),
 'trap':('s12',1,"p=M.peek();g.place(p.pts[0].x+2.2,p.pts[0].z+2.6);X.foes.slice().forEach(e=>X.removeFoe(e));g.look(.7,.25);T(3)"),
 'duel':('s11',2,"p=M.peek();g.place(p.p.x+4,p.p.z+4);g.look(.78,.1);T(30)"),
 'ladder':('a7',1,"p=M.peek();g.place(p.p.x,p.p.z);T(110)"),
 'forge':('s21',0,"p=M.peek();g.place(p.pts[1].x+3,p.pts[1].z+6);g.look(.4,.2);T(6)"),
 'bell':('s5',2,"p=M.peek();g.place(p.pts[0].x+2,p.pts[0].z+2.5);T(5);S().near&&S().near.f();T(75);g.look(.6,.15)"),
 'deer':('a4',1,"p=M.peek();const a=p.path.at(0),b=p.path.at(9);g.place(a.x,a.z);T(70);g.look(Math.atan2(a.x-b.x,a.z-b.z),.2)"),
 'talkRen':('s14',0,"p=M.peek();g.place(p.p.x+1.7,p.p.z+1.7);T(20);S().near&&S().near.f();T(60)"),
 'meadow':('a2',2,"p=M.peek();g.place(-52,470);g.look(.2,.18);T(20)"),
 'end':('s23',0,"p=M.peek();g.place(p.p.x+3,p.p.z+5);g.look(.4,.18);T(20)"),
 'echo':('e:6:3',0,"p=M.peek();g.place(p.p.x,p.p.z+3);T(5);S().near&&S().near.f();T(90)")}
want=sys.argv[1:] or list(V)
with sync_playwright() as p:
    b,pg,er=boot(p,1100,620,q=1,save={'x':-175,'z':580,'met':1,'diffChosen':True,'blade':4,'armor':4,'done':{str(i):1 for i in range(8)},'missions':{'v':1,'done':{'s%d'%i:1 for i in range(1,8)},'at':{},'cur':None,'back':None,'off':True,'fl':{},'n':0,'streak':0,'best':0,'sd':5,'offers':None,'day':None,'ec':{}},'training':{'done':3,'open':1,'said':{}}});pg.click('#start');pg.evaluate(STEP,[5,True])
    for n in want:
        i,s,j=V[n]
        if n=='end':pg.evaluate("()=>{for(let i=8;i<23;i++)game.X.missions.data.done['s'+i]=1}")
        pg.evaluate("([i,s])=>{game.X.missions.start(i,{quiet:1});game.X.missions.begin(i,s);const X=game.X;for(const e of[...X.foes])X.removeFoe(e)}",[i,s])
        pg.evaluate("()=>{const g=game,X=g.X,M=X.missions,S=()=>g.s,T=n=>{g.blind=true;for(let i=0;i<n;i++)g.tick(1/30);g.blind=false};let p;"+j+";g.input.y=0;g.tick(1/60);g.tick(1/60)}");shot(pg,'v-'+n);print(n,pg.evaluate("()=>[game.X.missions.peek()&&game.X.missions.peek().k,game.s.near&&game.s.near.label,game.X.foes.length]"),flush=True)
        pg.evaluate("()=>{const M=game.X.missions;let g=0;while(M.talk&&g++<60){M.talk.ch?M.choose(0):M.say()}if(game.X.boss)game.X.core.endBoss()}")
    print(er[:5]);b.close()
  # contact sheet
from PIL import Image
S=Image.new('RGB',(1980,372*((len(want)+2)//3)))
for k,n in enumerate(want):S.paste(Image.open(OUT+'v-'+n+'.png').convert('RGB').resize((660,372)),(k%3*660,k//3*372))
S.save('/tmp/v.png')
