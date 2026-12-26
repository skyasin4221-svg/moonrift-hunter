from g1 import *
SV=dict(x=-175,z=580,met=1,diffChosen=True,blade=4,armor=2,tod=.10,sky=dict(w=1,tips=0,seen={}),training={'done':3,'open':1,'said':{}})
RUN="n=>{game.blind=true;for(let i=0;i<n;i++){if(game.X.ren&&game.X.ren.busy)game.X.ren.skip();game.tick(1/60)}game.blind=false;game.tick(1/60);game.tick(1/60)}"
with sync_playwright() as p:
    b,pg,er=boot(p,1280,640,q=4,save=SV);pg.set_default_timeout(150000);J=pg.evaluate
    pg.click('#rvO');J("()=>{for(let i=0;i<40;i++)game.X.view(1/30)}");pg.screenshot(path='r0.png');pg.click('[data-p=Guard]');pg.fill('#rvI','2.2');J("()=>{for(let i=0;i<30;i++)game.X.view(1/30)}");pg.screenshot(path='r1.png');pg.click('#rvX')
    pg.click('#start');J(RUN,250);print(J("game.X.heroType"));J("()=>game.look(game.X.hero.yaw+.5,.06)");J(RUN,1);pg.screenshot(path='r2.png')
    J("()=>{game.look(game.X.hero.yaw+Math.PI-.4,.1)}");J("()=>{game.X.hero.fightT=9}");J(RUN,30);J("()=>game.press('atk')");J(RUN,19);pg.screenshot(path='r3.png')
    J("()=>{const X=game.X;X.arms.gain('spine');X.arms.equip('spine');X.hero.fightT=9;game.look(X.hero.yaw+.6,.05)}");J(RUN,30);pg.screenshot(path='r4.png')
    try:
        J("""()=>{const X=game.X,n=X.world.npcs.find(n=>n.title=='Daichi');X.hero.fightT=0;game.place(n.x+Math.sin(n.yaw)*1.8,n.z+Math.cos(n.yaw)*1.8)}""");J(RUN,30);J("()=>game.use()");J(RUN,60);print(J("document.getElementById('ms-talk').innerText"));pg.screenshot(path='r5.png')
        print('classic',J("()=>{const X=game.X;X.save.classic=1;X.setHero(X.heroFor(X.save));const a=X.heroType;delete X.save.classic;X.setHero(X.heroFor(X.save));return a+X.heroType}"))
        for i in range(6):J("()=>{const c=document.querySelector('#ms-talk .c button');if(c)c.click();else document.getElementById('ms-talk').click()}");J(RUN,40)
        print(J("document.getElementById('pb').innerText.slice(0,120)"))
    except Exception as e:print(str(e)[:1500])
    print(er[:3]);b.close()
s=Image.new('RGB',(1920,1440))
for i in range(6):
    try:s.paste(Image.open(f'r{i}.png').resize((960,480)),(i%2*960,i//2*480))
    except Exception:pass
s.save('sheet.png')
