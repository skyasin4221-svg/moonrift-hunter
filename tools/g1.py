from shot import *
from PIL import Image
KEY='moonrift-isle-1'
def boot(p,w=1100,h=620,touch=False,q=1,save=None):
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch);pg=c.new_page();er=[]
    pg.on('pageerror',lambda e:er.append('PAGE '+str(e)[:300]+' | '+((e.stack or '')[:500])));pg.on('console',lambda m:er.append(m.type+' '+m.text[:700]) if m.type in('error','warning') and 'ReadPixels' not in m.text else None)
    s=dict(q=q);s.update(save or {});pg.add_init_script("if(!localStorage['%s'])localStorage['%s']=JSON.stringify(%s);let _g;Object.defineProperty(window,'game',{get(){return _g},set(v){v.hold=true;_g=v}})"%(KEY,KEY,json.dumps(s)))
    pg.goto(url)
    try:pg.wait_for_function("window.game&&!document.getElementById('load')",timeout=60000)
    except Exception:print(er);raise
    return b,pg,er
STEP="([n,bl])=>{game.blind=bl;for(let i=0;i<n;i++)game.tick(1/30);game.blind=false;game.tick(1/60)}"
if __name__=='__main__':
  with sync_playwright() as p:
    b,pg,er=boot(p,q=2);fr=[]
    def sh(n):pg.screenshot(path=f'g{n}.png');fr.append(f'g{n}.png')
    pg.evaluate(STEP,[40,True]);sh(0);pg.click('#start');pg.evaluate(STEP,[60,True]);sh(1)
    pg.keyboard.down('w');pg.evaluate(STEP,[45,True]);sh(2);pg.keyboard.up('w')
    pg.evaluate("()=>{const s=game.s,c=s.sites.find(q=>q.kind=='camp');game.place(c.x+9,c.z+9);game.blind=true;for(let i=0;i<40;i++)game.tick(1/30);game.blind=false;game.tick(1/60)}");sh(3)
    pg.evaluate("()=>{game.press('atk');game.blind=true;for(let i=0;i<7;i++)game.tick(1/30);game.blind=false;game.tick(1/60)}");sh(4)
    pg.evaluate("()=>{game.set({embers:50});game.wake(0);game.blind=true;for(let i=0;i<95;i++)game.tick(1/30);game.blind=false;game.tick(1/60)}");sh(5)
    print(er[:6]);b.close()
  s=Image.new('RGB',(2200,1860))
  for i,f in enumerate(fr):s.paste(Image.open(f),(i%2*1100,i//2*620))
  s.resize((1760,1488)).save('sheet.png')
