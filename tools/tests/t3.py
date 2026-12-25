from ms import *
AUD="""()=>{const X=game.X,M=X.missions,out=[];const ids=[];for(let c=1;c<25;c++)ids.push('s'+c);ids.push('x1','x2');for(let i=1;i<13;i++)ids.push('a'+i);let prev=null;
 const S=k=>typeof k=='number'?X.sites[k]:X.sites.find(s=>s.name==k);
 for(const id of ids){const m=M.mission(id);prev=null;for(let i=0;i<m.steps.length;i++){M.begin(id,i);const p=M.peek(),s=m.steps[i],o=[id+'.'+i,p.k];const chk=(q,r)=>{if(!q)return;const g=X.ground(q.x,q.z),w=X.waterAt(q.x,q.z)-g,sl=Math.hypot(...X.slope(q.x,q.z));if(r){const t=S(r[0]),d=Math.hypot(t.x+(r[1]||0)-q.x,t.z+(r[2]||0)-q.z);if(d>4)o.push('moved '+d.toFixed(0))}if(g<.6||w>1.2||sl>.7)o.push(`BAD g${g.toFixed(1)} w${w.toFixed(1)} s${sl.toFixed(2)}`);const v=X.sites.find(t=>t.kind=='boss'&&t.n!=null&&Math.hypot(t.x-q.x,t.z-q.z)<t.r);if(v&&!['boss','scene'].includes(p.k)&&p.k!='collect')o.push('in ring '+v.name)};
  if(p.pts)p.pts.forEach((q,j)=>chk(q,s.pts&&s.pts[j]));else chk(p.k=='find'?p.h:p.p,p.k=='find'?0:s.at||s.from);if(p.b)chk(p.b,s.to);
  if(p.path){let mx=0,wt=0,st=0;for(let d=0;d<p.path.len;d+=2){const q=p.path.at(d),w=X.waterAt(q.x,q.z)-X.ground(q.x,q.z);wt=Math.max(wt,w);st=Math.max(st,Math.hypot(...X.slope(q.x,q.z)))}o.push('len '+p.path.len.toFixed(0)+' water '+wt.toFixed(1)+' slope '+st.toFixed(2)+(p.q.t?' T '+p.q.t:''))}
  if(p.k=='carry')o.push('dist '+Math.hypot(p.a.x-p.b.x,p.a.z-p.b.z).toFixed(0));const c=p.p;if(c&&prev)o.push('from prev '+Math.hypot(c.x-prev.x,c.z-prev.z).toFixed(0));if(c)prev=p.b||c;out.push(o.join(' | '))}}return out}"""
with sync_playwright() as p:
    b,pg,er=boot(p,480,270,q=0,save={'met':1,'diffChosen':True,'training':{'done':3,'open':1,'said':{}}});pg.click('#start');pg.evaluate(STEP,[5,True])
    for l in pg.evaluate(AUD):print(l)
    print(er[:5]);b.close()
