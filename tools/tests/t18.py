# The single file inside a locked-down preview: no controllers, no storage, no pointer lock, no audio files, no network.
import http.server,threading,functools,sys
from playwright.sync_api import sync_playwright
F=sys.argv[1] if len(sys.argv)>1 else 'dist/Moonrift Hunter.html';G=open(F,'rb').read()
class S(http.server.BaseHTTPRequestHandler):
    def do_GET(s):
        g=s.path=='/g';b=G if g else b'<body style="margin:0"><iframe id=f src=/g sandbox="allow-scripts" allow="gamepad \'none\'; fullscreen \'none\'" style="border:0;width:940px;height:740px"></iframe>'
        s.send_response(200);s.send_header('Content-Type','text/html; charset=utf-8')
        if g:s.send_header('Permissions-Policy','gamepad=(), fullscreen=()');s.send_header('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:")
        s.end_headers();s.wfile.write(b)
    def log_message(s,*a):pass
h=http.server.ThreadingHTTPServer(('127.0.0.1',0),S);threading.Thread(target=h.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':940,'height':740});pg.set_default_timeout(180000);er={}
    def add(t):er[t[:170]]=er.get(t[:170],0)+1
    pg.on('pageerror',lambda e:add('PAGE '+str(e)));pg.on('console',lambda m:add(m.type+' '+m.text) if m.type in('error','warning') and 'ReadPixels' not in m.text else None)
    pg.goto(f'http://127.0.0.1:{h.server_port}/');fr=[f for f in pg.frames if f.url.endswith('/g')][0];fr.wait_for_function("window.game&&!document.getElementById('load')");pg.wait_for_timeout(9000);pg.screenshot(path='q0.png')
    fr.evaluate("document.getElementById('start').click()");pg.wait_for_timeout(2500);fr.evaluate("()=>{game.hold=true;game.blind=true;for(let i=0;i<400;i++){if(game.X.ren.busy)game.X.ren.skip();game.tick(1/60)}}");pg.wait_for_timeout(7000);print('music',fr.evaluate("game.X.A.playing()"));fr.evaluate("()=>{game.X.A.setMood(1)}");pg.wait_for_timeout(2500);print('fight',fr.evaluate("game.X.A.playing()"))
    fr.evaluate("()=>{game.blind=false;game.tick(1/60);game.tick(1/60)}");pg.screenshot(path='q1.png')
    for k,v in er.items():print(v,k)
    b.close()
