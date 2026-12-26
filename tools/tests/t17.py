from g1 import *
u='file:///home/claude/game/dist/Moonrift%20Hunter.html'
SV=dict(met=1,diffChosen=True,x=-168.2,z=596,q=4,tod=.10,sky=dict(w=1,tips=0,seen={}),training={'done':3,'open':1,'said':{}})
RUN="([n,s])=>{game.blind=true;for(let i=0;i<n;i++){if(game.X.ren.busy)game.X.ren.skip();game.tick(1/60)}game.blind=false;game.tick(1/60);game.tick(1/60)}"
WALK="""([x,z,tx,tz])=>{const X=game.X,h=X.hero;game.blind=true;game.place(x,z);let n=0,mx=0;for(;n<1500;n++){const d=Math.hypot(tx-h.x,tz-h.z);if(d<1)break;const a=Math.atan2(h.x-tx,h.z-tz);game.look(a,.15);X.input.x=0;X.input.y=1;X.input.sprint=true;game.tick(1/60);mx=Math.max(mx,h.y)}X.input.y=0;X.input.sprint=false;game.tick(1/60);return [n<1500,+h.x.toFixed(1),+h.y.toFixed(1),+h.z.toFixed(1),'top '+mx.toFixed(1)]}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def page(w,h,sv,touch):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch);pg=c.new_page();pg.set_default_timeout(150000);er=[]
        pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None)
        pg.add_init_script("if(!localStorage['%s'])localStorage['%s']=JSON.stringify(%s);let _g;Object.defineProperty(window,'game',{get(){return _g},set(v){v.hold=true;_g=v}})"%(KEY,KEY,json.dumps(sv)));pg.goto(u);pg.wait_for_function("window.game&&!document.getElementById('load')");return pg,er
    pg,er=page(1280,720,SV,False);J=pg.evaluate;J(RUN,[10,0]);pg.screenshot(path='w0.png');J("document.getElementById('start').click()");J(RUN,[260,0])
    for n,w in(('stairs up',[-168,551,-168,532]),('stairs down',[-168,533,-168,552]),('bridge east',[-164,579,-136,579]),('bridge west',[-136,579,-164,579]),('dock',[-164,590,-147,590]),('street',[-168,598,-168,550]),('road east',[-168,566.5,-140,566.5])):print(n,J(WALK,w))
    V="([x,z,a,p,t])=>{game.X.world.tod=t;game.place(x,z);game.X.hero.yaw=a+Math.PI;game.blind=true;for(let i=0;i<70;i++){game.look(a,p);game.tick(1/30)}game.X.world.tod=t;game.blind=false;game.tick(1/60);game.tick(1/60)}"
    J(V,[-168,594,-.12,.10,.40]);pg.screenshot(path='w1.png');J(V,[-149,590.5,.95,.10,.56]);pg.screenshot(path='w2.png');J(V,[-168,594,-.12,.10,.72]);pg.screenshot(path='w3.png')
    J("()=>{game.X.world.tod=.1;game.place(-168,590)}");J(RUN,[10,0]);pg.keyboard.press('Escape');pg.wait_for_timeout(200);t=J("document.getElementById('pb').innerText.replace(/\\n/g,'|')");print(t[:420]);J("[...document.querySelectorAll('#pb button')].find(b=>b.textContent=='Sound levels').click()");pg.screenshot(path='w4.png');print(J("document.getElementById('pb').innerText.replace(/\\n/g,'|')"));print(er[:4])
    pg,er=page(412,891,{**SV,'q':2},True);J=pg.evaluate;J("document.getElementById('start').click()");J(RUN,[260,0])
    J("()=>{const n=game.X.world.npcs.find(n=>n.title=='Aiko');game.place(n.x+1.8,n.z+.4);game.look(1.2,.12)}");J(RUN,[70,0]);pg.screenshot(path='w5.png');print('prompt',J("document.getElementById('act').innerText.replace(/\\n/g,' ')"));pg.tap('#act');J(RUN,[20,0]);print('tapped',J("[game.X.mode,document.getElementById('ms-talk').innerText.slice(0,60)]"),er[:4]);b.close()
s=Image.new('RGB',(1920,1420))
for i in range(5):s.paste(Image.open(f'w{i}.png').resize((800,450)),(i%2*810,i//2*460))
s.paste(Image.open('w5.png').resize((290,627)),(1622,0));s.save('sheet.png')
