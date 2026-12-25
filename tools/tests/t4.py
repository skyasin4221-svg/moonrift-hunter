from ms import *
AUD="""()=>{const X=game.X,M=X.missions,out={},bad=[];let lens={};const T=['camp','beast','hunt','race','courier','rescue','waves','treasure','ladder','gather','escort','steal','vigil','echo'];
 for(const k of T)for(let j=0;j<14;j++){const id=`q:${k}:${1000+j*7919}:${j%5}:${1+j%3}:${j%11}`,m=M.mission(id);if(!m){bad.push(id+' null');continue}
  for(let i=0;i<m.steps.length;i++){M.begin(id,i);const p=M.peek();const c=(q,n)=>{if(!q)return;const g=X.ground(q.x,q.z),w=X.waterAt(q.x,q.z)-g,s=Math.hypot(...X.slope(q.x,q.z));if(g<.6||w>1.2||s>.7)bad.push(`${id}.${i} ${p.k} ${n} g${g.toFixed(1)} w${w.toFixed(1)} s${s.toFixed(2)}`)};if(p.k!='echo'&&p.k!='ride'){(p.pts||[p.p]).forEach(q=>c(q,'p'));c(p.k=='find'&&p.h,'h');c(p.k=='carry'&&p.b,'b')}
   if(p.path){(lens[k]??=[]).push(Math.round(p.path.len));let st=0;for(let d=0;d<p.path.len;d+=2){const q=p.path.at(d);st=Math.max(st,Math.hypot(...X.slope(q.x,q.z)))}if(st>1)bad.push(id+' steep '+st.toFixed(2))}if(p.k=='carry')(lens[k]??=[]).push(Math.round(Math.hypot(p.a.x-p.b.x,p.a.z-p.b.z)))}
  if(j<3)(out[k]??=[]).push(m.n+' / '+m.d+' / '+JSON.stringify(m.rw))}return{out,bad,lens}}"""
with sync_playwright() as p:
    b,pg,er=boot(p,480,270,q=0,save={'met':1,'diffChosen':True,'training':{'done':3,'open':1,'said':{}}});pg.click('#start');pg.evaluate(STEP,[5,True])
    r=pg.evaluate(AUD)
    for k,v in r['out'].items():
        for l in v:print(k,'|',l)
    print(r['lens']);print('BAD',len(r['bad']),*r['bad'][:40],sep='\n');print(er[:5]);b.close()
