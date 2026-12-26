from g1 import *
SV=dict(met=1,diffChosen=True,x=-168.2,z=596,q=1,tod=.10,sky=dict(w=1,tips=0,seen={}),training={'done':3,'open':1,'said':{}})
HOOK="""()=>{const C=window.AudioContext;window.ACS=[];window.AudioContext=class extends C{constructor(...a){super(...a);ACS.push(this)}createGain(){const g=super.createGain();(this.G??=[]).push(g);return g}}}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':640,'height':360});pg.set_default_timeout(90000);er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('console',lambda m:er.append(m.text[:300]) if m.type in('error','warning') and 'ReadPixels' not in m.text else None)
    pg.add_init_script("("+HOOK+")();const P=HTMLMediaElement.prototype.play;window.MED=new Set();HTMLMediaElement.prototype.play=function(){MED.add(this);return P.call(this)};if(!localStorage['%s'])localStorage['%s']=JSON.stringify(%s);let _g;Object.defineProperty(window,'game',{get(){return _g},set(v){v.hold=true;v.blind=true;_g=v}})"%(KEY,KEY,json.dumps(SV)))
    pg.goto(url);pg.wait_for_function("window.game&&!document.getElementById('load')");J=pg.evaluate
    J("document.getElementById('start').click()")
    A="()=>{const X=game.X;return JSON.stringify({st:ACS[0]&&ACS[0].state,cur:X.A.playing(),med:[...MED].map(m=>[Math.round(m.duration),+m.currentTime.toFixed(1),m.paused,m.error&&m.error.message])})}"
    def run(n):
        for _ in range(n):J("()=>{for(let i=0;i<30;i++){if(game.X.ren.busy)game.X.ren.skip();game.tick(1/60)}}");pg.wait_for_timeout(300)
    J("()=>{const X=game.X;window.W=null;}")
    run(26);print('explore',J(A))
    J("()=>game.X.A.setMood(1)");J("()=>{const X=game.X;X.spawnMan('raider',X.hero.x,X.hero.z-6);for(const e of X.foes)e.alert=1}");run(3);print('fight',J(A))
    J("()=>{const X=game.X;for(const e of[...X.foes])X.removeFoe(e);X.A.setMood(2)}");pg.wait_for_timeout(1500);print('boss',J(A));J("()=>game.X.A.setMood(0)");pg.wait_for_timeout(6000);print('after',J(A))
    print(J("()=>{game.X.pause&&game.X.pause();return document.getElementById('pb').innerText.replace(/\\n/g,'|').slice(0,300)}"))
    print(er[:8]);b.close()
