from g1 import *
SV=dict(met=1,diffChosen=True,x=-168.2,z=596,q=4,tod=.3,sky=dict(w=1,tips=0,seen={}),training={'done':3,'open':1,'said':{}})
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=b.new_context(viewport={'width':891,'height':411},device_scale_factor=2,has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(200000)
    pg.add_init_script("if(!localStorage['%s'])localStorage['%s']=JSON.stringify(%s);let _g;Object.defineProperty(window,'game',{get(){return _g},set(v){v.hold=true;_g=v}})"%(KEY,KEY,json.dumps(SV)))
    pg.goto(url);pg.wait_for_function("window.game&&!document.getElementById('load')");J=pg.evaluate;J("document.getElementById('start').click()")
    J("()=>{const X=game.X;game.blind=true;game.place(-168,598);for(let i=0;i<420;i++){if(X.ren.busy)X.ren.skip();game.look(-.05,.07);X.input.y=i>380?1:0;X.world.tod=.3;game.tick(1/30)}for(const e of[...X.foes])X.removeFoe(e);game.blind=false;game.tick(1/60);game.tick(1/60)}");pg.screenshot(path='Saltwind-Harbour.png');b.close()
