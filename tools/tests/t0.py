from ms import *
with sync_playwright() as p:
    b,pg,er=boot(p,480,270,q=0)
    try:pg.wait_for_function("()=>game.mods",timeout=30000)
    except Exception as e:print('no mods')
    print(pg.evaluate("()=>[game.mods&&game.mods.length,!!game.X.missions]"),er[:5]);b.close()
