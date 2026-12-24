import sys,threading,http.server,functools,json
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory='www')
class S(http.server.ThreadingHTTPServer):pass
H.log_message=lambda *a:None
http.server.SimpleHTTPRequestHandler.log_message=lambda *a:None
srv=S(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/index.html'
def open_page(p,w=960,h=540,touch=False,q=1):
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch);pg=c.new_page();errs=[]
    pg.on('console',lambda m:errs.append(m.type+': '+m.text[:900]) if m.type in('error','warning') and 'ReadPixels' not in m.text else None);pg.on('pageerror',lambda e:errs.append('PAGE '+str(e)[:600]))
    pg.add_init_script("if(!localStorage.moonrift1)localStorage.moonrift1=JSON.stringify({q:%d});let _g;Object.defineProperty(window,'game',{get(){return _g},set(v){v.hold=true;_g=v}})"%q)
    pg.goto(url);pg.wait_for_function('window.game',timeout=90000);return b,pg,errs
STEP="n=>{const t=window.game.tick;for(let i=0;i<n;i++)t(1/30)}"
