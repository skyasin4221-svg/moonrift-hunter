from g1 import *
from pathlib import Path
u='file:///home/claude/game/dist/Moonrift%20Hunter.html'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for n,w,h in(('a',412,891),('b',891,411)):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(90000)
        pg.add_init_script("let _g;Object.defineProperty(window,'game',{get(){return _g},set(v){v.hold=true;_g=v}});if(!localStorage['%s'])localStorage['%s']=JSON.stringify({met:1,diffChosen:true,q:1,training:{done:3,open:1,said:{}},ui:1.3})"%(KEY,KEY))
        pg.goto(u);pg.wait_for_function("window.game&&!document.getElementById('load')");pg.screenshot(path=f'p{n}0.png')
        pg.tap('#rvO');pg.evaluate("()=>{for(let i=0;i<20;i++)game.X.view(1/30)}");pg.screenshot(path=f'p{n}1.png');pg.tap('#rvX')
        pg.evaluate("document.getElementById('start').click()");pg.evaluate("()=>{game.blind=true;for(let i=0;i<150;i++){if(game.X.ren.busy)game.X.ren.skip();game.tick(1/60)};game.X.arms.gain('spine');document.getElementById('bsBg').click()}");pg.wait_for_timeout(300);pg.screenshot(path=f'p{n}2.png');print(n,pg.evaluate("[game.X.mode,document.querySelector('#bsScr')?.className,document.querySelector('#bsScr')?.innerText.slice(0,80)]"))
        pg.evaluate("()=>{const t=[...document.querySelectorAll('#bsScr .tb')].find(t=>t.textContent.includes('Weapons'));t.click()}");pg.wait_for_timeout(200);pg.screenshot(path=f'p{n}3.png')
        c.close()
    b.close()
s=Image.new('RGB',(1720,1560))
for i in range(4):
    s.paste(Image.open(f'pa{i}.png').resize((330,714)),(i*340,0));s.paste(Image.open(f'pb{i}.png').resize((850,392)),(i%2*860,725+i//2*400))
s.save('sheet.png')
