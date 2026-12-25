from ms import *
with sync_playwright() as p:
    b,pg,er=boot(p,480,270,q=0,save={'x':-175,'z':580,'met':1,'diffChosen':True});pg.click('#start');pg.evaluate(STEP,[3,True])
    print(pg.evaluate("()=>{const X=game.X,v=X.sites[12],o=[];for(let i=0;i<6;i++){const a=performance.now();X.msView(v.x-8,X.ground(v.x-8,v.z+7)+1.3,v.z+7,i,2.35);o.push(Math.round(performance.now()-a))}return[o,X.world.props.filter(m=>m.userData.c&&Math.hypot(m.userData.c[0]-v.x,m.userData.c[1]-v.z)<m.userData.c[2]+6).map(m=>(m.geometry.index||m.geometry.attributes.position).count/3)]}"),er);b.close()
