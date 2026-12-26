from g1 import *
import sys
Q=int(sys.argv[1]) if len(sys.argv)>1 else 2
SV=dict(x=-175,z=580,met=1,diffChosen=True,blade=3,armor=5,tod=.10,training={'done':3,'open':1,'said':{}})
R="(n,d)=>0"
RUN="([n,k])=>{game.blind=true;for(let i=0;i<n;i++){if(game.X.ren&&game.X.ren.busy)game.X.ren.skip();game.tick(1/60)}game.blind=false;game.tick(1/60);game.tick(1/60)}"
with sync_playwright() as p:
    b,pg,er=boot(p,1280,640,q=Q,save=SV);pg.set_default_timeout(150000);J=pg.evaluate;pg.click('#start');J(RUN,[200,0])
    print('mods',J("game.mods.length"),'props',J("game.X.loot.props.length"),'villagers',J("game.X.world.npcs.filter(n=>n.title).map(n=>n.title)"),er[:3]);pg.screenshot(path='n0.png')
    # burst + mow + smash
    J("""()=>{const X=game.X,q=X.loot.props.filter(q=>q.x>-260&&q.x<-90)[0]||X.loot.props[0];game.place(q.x+1.6,q.z+1.6);X.hero.yaw=Math.atan2(-1.6,-1.6);game.look(X.hero.yaw+Math.PI+.5,.25);}""");J(RUN,[20,0]);n0=J("game.X.loot.props.filter(q=>q.off).length")
    for i in range(3):J("()=>game.press('atk')");J(RUN,[26,0])
    print('smashed',J("game.X.loot.props.filter(q=>q.off).length")-n0,'live',J("game.X.loot.live.length"));
    J("()=>{const X=game.X,h=X.hero,a=h.yaw;X.loot.burst(h.x+Math.sin(a)*3,h.y,h.z+Math.cos(a)*3,{coins:14,embers:4,iron:2},'moon')}");J(RUN,[36,0]);pg.screenshot(path='n1.png')
    J(RUN,[260,0]);print('after',J("[game.X.save.coins,JSON.stringify(game.X.arms.data),game.X.loot.live.length]"))
    # each weapon in hand
    for i,w in enumerate(['spine','crown','foxes','moon','needle']):
        J("w=>{const X=game.X;X.arms.gain(w);X.arms.equip(w);const h=X.hero;h.fightT=9;game.look(h.yaw+.55,.08);}",w);J(RUN,[40,0]);J("()=>{const h=game.X.hero;h.fightT=9;game.look(h.yaw+.55,.08);game.tick(1/60)}");pg.screenshot(path=f'w{i}.png')
        print(w,J("()=>[game.X.tn.speed,game.X.tn.reach.toFixed(2),game.X.tn.crit]"))
    print(er[:4])
    J("()=>{game.X.arms.xp(900)}");J(RUN,[3,0]);pg.keyboard.press('i');pg.click('[data-tab=arms]');pg.click('[data-arm=crown]');pg.screenshot(path='n2.png');pg.click('[data-tab=skills]');
    for k in('edge','edge','vigour','last'):pg.click(f'[data-sk={k}]');pg.click('[data-learn]')
    pg.screenshot(path='n3.png');print('skill',J("JSON.stringify(game.X.arms.skill)"));pg.keyboard.press('i')
    for i,w in enumerate((3,4,5)):J("i=>{game.X.village.set(i)}",w);J("()=>{game.X.hero.fightT=0;game.look(game.X.yaw+1.2,.05)}");J(RUN,[30,0]);J(RUN,[2,0]);pg.screenshot(path=f'y{i}.png')
    J("()=>game.X.village.set(1)");pg.keyboard.press('Escape');J(RUN,[1,0]);pg.locator('button',has_text='Weather and controls').click();pg.screenshot(path='n4.png');print(er)
    b.close()
def sh(L,o,w,h,c):
    s=Image.new('RGB',(w*c,h*((len(L)+c-1)//c)))
    for i,f in enumerate(L):s.paste(Image.open(f+'.png').resize((w,h)),(i%c*w,i//c*h))
    s.save(o)
sh(['n0','n1','n2','n3','n4','y0','y1','y2'],'sheet.png',960,480,2);sh([f'w{i}' for i in range(5)],'sheet2.png',960,480,2)
