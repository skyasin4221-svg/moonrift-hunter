"""Real Tsushima elevation (SRTM via AWS Terrain Tiles) -> game island with lakes, rivers, roads and sites."""
import numpy as np, json, base64, io
from PIL import Image
from scipy import ndimage as nd
from skimage.graph import route_through_array
rng=np.random.default_rng(11)
W,H,S=257,513,2.5                                   # samples, metres per sample -> 640 x 1280 m
M=np.load('m.npy')[20:2360,40:1210];M=np.clip(M,0,700)
def rs(a):return nd.zoom(a,(H/a.shape[0],W/a.shape[1]),order=1)[:H,:W]
land=rs(nd.gaussian_filter((M>1).astype(float),5))>.42
lab,n=nd.label(land);sz=nd.sum(land,lab,range(1,n+1));land=np.isin(lab,[i+1 for i in range(n) if sz[i]>25])
real=rs(nd.gaussian_filter(M,9));ridge=rs(nd.gaussian_filter(M,4))-rs(nd.gaussian_filter(M,12))
din=nd.distance_transform_edt(land)*S;dout=nd.distance_transform_edt(~land)*S
g=np.clip(real/420,0,1.3)**.8*44+np.clip(ridge/90,-1,1)*2.0
h=np.where(land,(.5+np.minimum(din,14)*.13)+g*nd.gaussian_filter(np.clip((din-6)/45,0,1),2),-.4-np.minimum(dout,55)*.24)
wob=nd.gaussian_filter(rng.normal(size=(H,W)),9);wob/=wob.std();h+=np.where(land,wob*1.1*np.clip(din/40,0,1),0)
h=nd.gaussian_filter(h,1.9)
yy,xx=np.mgrid[0:H,0:W].astype(float)
P=lambda j,i:((i-(W-1)/2)*S,(j-(H-1)/2)*S)            # grid -> world x (east), z (south)
sl=lambda:np.hypot(*np.gradient(h,S))
# ---- choose sites from south to north
used=[];jl=np.where(land.any(1))[0];south,north=jl.max(),jl.min()
def pick(t0,t1,r,mind,want=.5,edge=20,steep=.35):
    """t: 0 south .. 1 north; want: 0 west .. 1 east"""
    j0,j1=south+(north-south)*t1,south+(north-south)*t0;s=nd.uniform_filter(sl(),9);ok=(din>edge)&land&(yy>=j0)&(yy<=j1)
    c=s*3+rng.random((H,W))*.12
    for j,i,q in used:c=np.where(np.hypot(yy-j,xx-i)*S<mind+q,9,c)
    row=np.array([np.r_[np.where(land[j])[0],0,0][:0] if not land[j].any() else np.percentile(np.where(land[j])[0],[0,100]) for j in range(H)],dtype=object)
    u=np.full((H,W),.5)
    for j in range(H):
        w=np.where(land[j])[0]
        if len(w)>4:u[j]=(xx[j]-w[0])/(w[-1]-w[0])
    c=np.where(ok,c+np.abs(u-want)*.9,99);j,i=np.unravel_index(np.argmin(c),c.shape);assert c[j,i]<50,(t0,t1);used.append((j,i,r));return int(j),int(i)
sites=[]
def site(kind,name,t0,t1,r,mind,want=.5,**k):
    j,i=pick(t0,t1,r,mind,want,**{a:k.pop(a) for a in('edge','steep') if a in k});s=dict(kind=kind,name=name,j=j,i=i,r=r,**k);sites.append(s);return s
site('village','Saltwind Cove',.03,.12,27,8,.45,edge=16)
B=['Iron Ox','Tide Crab','Clockwork Ronin','Ember Wheel','Twin Foxes','Reed Mantis','Storm Crane','Thunder Tortoise','River Serpent','Hollow Shogun']
Ts=[.12,.21,.30,.38,.47,.56,.65,.74,.83,.92];wt=[.65,.25,.75,.25,.7,.35,.75,.25,.65,.5]
for k in range(10):site('boss',B[k],Ts[k]-.045,Ts[k]+.04,21,10,wt[k],n=k,edge=16)
for nme,a,b,w in[('Mill Hollow',.18,.29,.6),('Lantern Market',.35,.47,.55),('Cedar Rest',.53,.65,.6),('Moonwatch',.72,.84,.5)]:site('village',nme,a,b,27,8,w,edge=16)
for k,(a,b,w) in enumerate([(.10,.24,.3),(.24,.36,.4),(.32,.48,.8),(.48,.60,.3),(.58,.72,.5),(.70,.82,.8),(.82,.97,.35),(.02,.16,.7)]):site('camp',['Broken Mast Camp','Ash Ridge Camp','Old Quarry Camp','Strait Watch','Red Cedar Camp','Gull Rock Camp','Last Gate Camp','Drift Camp'][k],a,b,13,8,w,edge=10)
lakes=[]
for k,(a,b,w,r) in enumerate([(.06,.2,.5,21),(.20,.36,.45,25),(.42,.52,.45,19),(.58,.70,.4,29),(.72,.82,.6,22),(.86,.95,.6,17)]):
    s=site('lake',['Mirror Pond','Heron Lake','Willow Pool','Lake of Reeds','Cold Moon Lake','Crane Water'][k],a,b,r+5,5,w,edge=r*.8+[8,34,8,40,34,8][k],steep=.5);lakes.append(s)
site('secret','Bell Monk',.26,.55,16,6,.05,n=10,edge=9);site('secret','Black Dragon',.60,.96,16,6,.95,n=11,edge=9)
for kind,nme,rng_,r in(('dojo','Windfold Dojo',[(.08,.2),(.05,.3),(.02,.42)],19),('festival','Lantern Meadow',[(.02,.16),(.1,.3),(.02,.45)],25)):
    for a,b in rng_:
        try:site(kind,nme,a,b,r,6,.6,edge=10,steep=.7);break
        except AssertionError:continue
    else:raise SystemExit('no room for '+kind)
for k,(a,b,w) in enumerate([(.03,.2,.5),(.2,.36,.6),(.36,.52,.4),(.55,.7,.6),(.72,.9,.4)]):
    try:site('grove',['Dawn Blossoms','Petal Hollow','Strait Blossoms','High Blossoms','Last Blossoms'][k],a,b,14,4,w,edge=8)
    except AssertionError:pass
for k in range(16):site('well','Spirit well',k/16*.95+.01,k/16*.95+.09,4,5,rng.random(),edge=8)
for k in range(6):site('shrine','Wayside shrine',k/6*.94+.02,k/6*.94+.15,5,6,rng.random(),edge=9)
# ---- flatten ground for them
def flat(s,lvl=None,soft=16):
    d=np.hypot(yy-s['j'],xx-s['i'])*S;l=float(np.mean(h[d<s['r']]) if lvl is None else lvl);l=max(l,2.2);k=np.clip((d-s['r'])/soft,0,1);k=k*k*(3-2*k);h[:]=h*k+l*(1-k);s['y']=l;return d
for s in sites:
    if s['kind'] not in('lake','grove'):flat(s,soft={'well':8,'shrine':8}.get(s['kind'],18))
wat=np.zeros((H,W));rivers=[]
for s in lakes:
    d0=np.hypot(yy-s['j'],xx-s['i'])*S;ang=np.arctan2(yy-s['j'],xx-s['i']);R=(s['r']-5)*(1+.16*np.sin(ang*2+s['j'])+.09*np.sin(ang*3+s['i'])+.05*np.sin(ang*5));d=d0/R
    L=max(2.4,float(np.percentile(h[(d>.9)&(d<1.35)],22)));s['level']=L;s['R']=s['r']-5
    rim=np.clip((d-1.0)/.75,0,1);rim=rim*rim*(3-2*rim);tgt=np.where(d<1,L-.25-3.4*(1-d**2.2),L+.35+(d-1)*2.2);h[:]=h*rim+tgt*(1-rim);wat=np.maximum(wat,d<1.05);s_d=globals().setdefault('LD',{});s_d[s['name']]=d
# ---- rivers: cheapest downhill route from each lake to the sea
for s in lakes:
    cost=np.where(h>0,1+np.maximum(h-s['level']+1.0,0)*2.5+h*.05,.3)
    for t in sites:
        if t is not s:cost=np.where(np.hypot(yy-t['j'],xx-t['i'])*S<t['r']+5,60,cost)
    pj,pi=np.where((h<-.8)&(dout>3)&(dout<9));k=np.argsort(np.hypot(pj-s['j'],pi-s['i']))[:240:40];best=None
    for a in k:
        p,c=route_through_array(cost,(s['j'],s['i']),(int(pj[a]),int(pi[a])),fully_connected=True,geometric=True)
        if best is None or c<best[1]:best=(p,c)
    p=np.array(best[0],float);p=np.c_[nd.gaussian_filter1d(p[:,0],2.5,mode='nearest'),nd.gaussian_filter1d(p[:,1],2.5,mode='nearest')]
    keep=np.hypot(p[:,0]-s['j'],p[:,1]-s['i'])*S>s['R']*.8;p=p[np.argmax(keep):];n=len(p);bed=np.array([h[int(round(a)),int(round(b))] for a,b in p]);lv=np.minimum.accumulate(np.minimum(np.linspace(s['level'],0.02,n),np.maximum(bed-.25,.02)));lv=nd.gaussian_filter1d(lv,2,mode='nearest');lv[0]=s['level'];lv=np.minimum.accumulate(lv)
    if s['level']>15:
        ex=np.array([LD[s['name']][int(round(a)),int(round(b))] for a,b in p]);a_=int(np.argmax(ex>1.16));lv=np.r_[np.full(a_,s['level']),np.minimum(np.interp(np.arange(n-a_),[0,3],[s['level'],lv[min(a_+3,n-1)]]),1e9)[:4],lv[a_+4:]];lv=np.minimum.accumulate(lv)
        st=5.0;q=lv/st;f=q-np.floor(q);lv=np.where((lv>3)&(np.arange(n)>=a_+2),np.maximum((np.floor(q)+np.clip((f-.62)/.10,0,1)*.93+f*.07)*st,.6),lv);lv=np.minimum(lv,s['level']);lv[0]=s['level'];lv=np.minimum.accumulate(lv)
    D=np.full((H,W),1e9);LV=np.zeros((H,W))
    for (a,b),l in zip(p,lv):
        d=np.hypot(yy-a,xx-b)*S;m=d<D;D[m]=d[m];LV[m]=l
    k=np.clip((D-4)/9,0,1);k=k*k*(3-2*k);t=LV-.9*np.clip(1-D/4,0,1)+np.clip(D-3.4,0,20)*.35;m=D<13;h[:]=np.where(m&(h>LV-2),h*k+np.minimum(h,t)*(1-k),h);wat=np.maximum(wat,D<3.6);rivers.append([[*P(a,b),float(l)] for (a,b),l in zip(p,lv)])
# ---- roads
path=np.zeros((H,W));bridges=[];roads=[]
def road(a,b):
    cost=1+sl()*9+np.where(h<.6,14,0)+np.where(wat>0,16,0)-path*.55
    for t in sites:
        if t['kind']=='lake':cost=np.where(np.hypot(yy-t['j'],xx-t['i'])*S<t['r']+2,40,cost)
    p,_=route_through_array(np.maximum(cost,.2),(a['j'],a['i']),(b['j'],b['i']),fully_connected=True,geometric=True);p=np.array(p,float);p=np.c_[nd.gaussian_filter1d(p[:,0],2,mode='nearest'),nd.gaussian_filter1d(p[:,1],2,mode='nearest')]
    e=np.array([h[int(round(u)),int(round(v))] for u,v in p]);e=np.maximum(nd.gaussian_filter1d(e,5,mode='nearest'),1.5);w=np.array([wat[int(round(u)),int(round(v))] for u,v in p])>0
    D=np.full((H,W),1e9);E=np.zeros((H,W));Q=np.zeros((H,W))
    for (u,v),l,q in zip(p,e,w):
        d=np.hypot(yy-u,xx-v)*S;m=d<D;D[m]=d[m];E[m]=l;Q[m]=q
    k=np.clip((D-2.6)/8,0,1);k=k*k*(3-2*k);h[:]=np.where((Q<.5)&(wat<.5),h*k+E*(1-k),h);path[:]=np.maximum(path,np.clip(1.5-D/2.6,0,1)*(wat<.5))
    i=0
    while i<len(w):
        if w[i]:
            j=i
            while j<len(w) and w[j]:j+=1
            a_,b_=max(0,i-2),min(len(p)-1,j+1);bridges.append([*P(*p[a_]),float(max(e[a_],h[int(p[a_][0]),int(p[a_][1])])),*P(*p[b_]),float(max(e[b_],h[int(p[b_][0]),int(p[b_][1])]))]);i=j
        i+=1
    roads.append([list(P(u,v)) for u,v in p[::4]])
main=sorted([s for s in sites if s['kind'] in('village','boss')],key=lambda s:-s['j'])
for a,b in zip(main,main[1:]):road(a,b)
for s in sites:
    if s['kind'] in('camp','shrine','dojo','festival'):road(s,min(main,key=lambda t:np.hypot(t['j']-s['j'],t['i']-s['i'])))
for s in sites:
    if s['kind'] not in('lake','grove'):
        d=np.hypot(yy-s['j'],xx-s['i'])*S;m=(d<s['r']-1)&(wat<.5);h[m]=h[m]*.25+s['y']*.75
h=np.where(wat>0,h,nd.gaussian_filter(h,.6))
# ---- cliffs: rocky headlands between the beaches, and ledges on steep hills, clear of roads, sites and rivers
r2=np.random.default_rng(5);nz=lambda k:(lambda a:a/a.std())(nd.gaussian_filter(r2.normal(size=(H,W)),k))
free=np.clip((nd.distance_transform_edt(path<.05)*S-3)/7,0,1)*np.clip((nd.distance_transform_edt(wat<.5)*S-5)/9,0,1)
for s in sites:free=np.minimum(free,np.clip((np.hypot(yy-s['j'],xx-s['i'])*S-(s['r'] if s['kind']!='lake' else s['R']*1.5)-3)/9,0,1))
sd=np.where(land,din,-dout);head=np.clip(nz(11)*1.5+.35,0,1)*free;top=3.6+nz(6)*1.1
wall=np.where(sd>-1,np.clip((sd+nz(2)*1.3)/5.5,0,1)**.8*top-.5,np.maximum(-.5+sd*.42,-7));h=np.where(sd<16,h*(1-head)+np.where(sd>0,np.maximum(h,wall),np.minimum(h,wall))*head,h)
stp=np.hypot(*np.gradient(nd.gaussian_filter(h,2),S));led=np.clip((stp-.42)/.3,0,1)*free*(h>4);L_=4.2;q=(h+nz(5)*.9)/L_;f=q-np.floor(q);e=np.where(f<.62,f*.22,.1364+(f-.62)/.38*.8636);h=h+led*.8*(e-f)*L_
# ---- cover maps
slope=sl();n1=nd.gaussian_filter(rng.normal(size=(H,W)),7);n1/=n1.std();n2=nd.gaussian_filter(rng.normal(size=(H,W)),13);n2/=n2.std()
forest=np.clip(.45+n1*.42,0,1)*np.clip((h-3.2)/3,0,1)*np.clip((1.05-slope)/.3,0,1);field=np.clip(.5+n2*.5,0,1)
clear=np.ones((H,W))
for s in sites:
    d=np.hypot(yy-s['j'],xx-s['i'])*S;clear=np.minimum(clear,np.clip((d-s['r']-1)/6,0,1))
forest*=clear*(nd.maximum_filter(path,3)<.2)*(nd.maximum_filter(wat,3)<.5);rock=np.clip((slope-.62)/.35,0,1)
print('height',h.min(),h.max(),'slope95',np.percentile(slope[land],95),'bridges',len(bridges),'roads',len(roads))
enc=np.clip(np.round((h+20)/110*65535),0,65535).astype(int)
def png(a,b,c):
    f=io.BytesIO();Image.fromarray(np.stack([a,b,c],-1).astype('uint8')).save(f,'PNG');return base64.b64encode(f.getvalue()).decode()
bossc=np.zeros((H,W))
for s in sites:
    if s['kind'] in('boss','secret','village','camp','dojo','festival'):bossc=np.maximum(bossc,np.clip(1.2-np.hypot(yy-s['j'],xx-s['i'])*S/(s['r']),0,1))
for s in sites:
    if s['kind']=='grove':s['y']=float(h[s['j'],s['i']])
out=dict(w=W,h=H,s=S,hp=png(enc>>8,enc&255,path*255),cp=png(forest*255,field*255,np.maximum(rock*200,0)),dp=png(wat*255,bossc*255,np.clip(din,0,255)),rivers=rivers,roads=roads,bridges=bridges,sites=[{**{k:v for k,v in s.items() if k not in('i','j')},'x':P(s['j'],s['i'])[0],'z':P(s['j'],s['i'])[1],'y':float(s.get('y',s.get('level',0)))} for s in sites])
open('../www/island-data.js','w').write('// Island terrain made from real Tsushima elevation data (NASA/USGS SRTM via AWS Terrain Tiles), then reshaped. See dem/bake.py.\nexport default '+json.dumps(out,default=float)+';\n')
gy,gx=np.gradient(h);sh=np.clip(1+(gx+gy)*-.5,.4,1.5);im=np.where((h>0)[...,None],np.stack([120+h*1.2,150+h*.6,80+h],-1)*sh[...,None],[50,90,130]);im=im*(1-forest[...,None]*.45);im=im*(1-path[...,None])+path[...,None]*[225,200,150];im=np.where((wat>0)[...,None],[80,150,190],im)
im=np.clip(im,0,255).astype('uint8');I=Image.fromarray(im).resize((W*2,H*2));from PIL import ImageDraw;d=ImageDraw.Draw(I);col=dict(boss='red',village='white',camp='orange',lake='cyan',secret='magenta',well='yellow',shrine='lime',dojo='blue',festival='pink',grove='violet')
for s in sites:d.ellipse((s['i']*2-5,s['j']*2-5,s['i']*2+5,s['j']*2+5),fill=col[s['kind']]);d.text((s['i']*2+7,s['j']*2-6),s['name'] if s['kind'] in('boss','village','secret') else '',fill='black')
I.save('map.png')
