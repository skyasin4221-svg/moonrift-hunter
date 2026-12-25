"""Sculpts the hero from scratch as lofted surfaces and swept strands, with smooth skin weights. Units: metres, faces +Z."""
import numpy as np, base64, json
from scipy.interpolate import PchipInterpolator as PC, CubicSpline as CS
D=np.pi/180
BONES='hips spine head armL foreL armR foreR wpn thighL shinL thighR shinR coatL coatR scarf1 scarf2 pony1 pony2 footL footR'.split()
B={n:i for i,n in enumerate(BONES)}
CL,SK,HR,MT,LE=0,1,2,3,4                       # material ids: cloth, skin, hair, metal, leather
P,N,C,G,MM,SI,SW,I=[],[],[],[],[],[],[],[];count=0
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
hexc=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def lerpc(a,b,t):return hexc(a)+(hexc(b)-hexc(a))*np.asarray(t)[...,None]

def add(v,tri,col,mat,w,glow=1,nrm=None,crease=True):
    """v (n,3), tri (m,3), col hex or (n,3), w: dict bone->weight array or bone name"""
    global count
    v=np.asarray(v,float);n=len(v);tri=np.asarray(tri,int)
    if nrm is None:
        fn=np.cross(v[tri[:,1]]-v[tri[:,0]],v[tri[:,2]]-v[tri[:,0]]);nrm=np.zeros_like(v)
        for k in range(3):np.add.at(nrm,tri[:,k],fn)
        # weld coincident vertices so seams shade smoothly
        _,inv=np.unique(np.round(v,5),axis=0,return_inverse=True);inv=inv.ravel();acc=np.zeros((inv.max()+1,3));np.add.at(acc,inv,nrm);nrm=acc[inv]
    _l=np.linalg.norm(nrm,axis=1,keepdims=True);nrm=np.where(_l>1e-16,nrm/np.maximum(_l,1e-16),[0,1,0])
    c=np.tile(hexc(col),(n,1)) if isinstance(col,str) else np.asarray(col)
    if isinstance(w,str):w={w:np.ones(n)}
    W=np.zeros((n,len(BONES)))
    for b,x in w.items():W[:,B[b]]+=x
    o=np.argsort(-W,axis=1)[:,:4];ww=np.take_along_axis(W,o,1);ww/=ww.sum(1,keepdims=True)
    P.append(v);N.append(nrm);C.append(c);G.append(np.full(n,glow));MM.append(np.full(n,mat));SI.append(o);SW.append(ww);I.append(tri+count);count+=n
def gridtri(nv,nu,flip=False):
    a=(np.arange(nv-1)[:,None]*nu+np.arange(nu-1)).ravel();t=np.concatenate([np.c_[a,a+1,a+nu],np.c_[a+1,a+nu+1,a+nu]]);return t[:,::-1] if flip else t
def grid(g,col,mat,w,flip=False,**k):
    nv,nu,_=g.shape;v=g.reshape(-1,3);c=col if isinstance(col,str) else np.asarray(col).reshape(-1,3);add(v,gridtri(nv,nu,flip),c,mat,w(v) if callable(w) else w,**k)

class Prof:
    """Horizontal cross-sections: y -> half width, front depth, back depth, centre x, centre z, squareness"""
    def __init__(s,rows,cx=0,cz=0,sq=1.0):
        r=np.array(sorted(rows));s.y=r[:,0];s.f=[PC(r[:,0],r[:,i]) for i in(1,2,3)];s.cx=cx;s.cz=cz;s.sq=sq
    def pt(s,y,a,off=0):
        y,a=np.broadcast_arrays(np.asarray(y,float),np.asarray(a,float));yy=np.clip(y,s.y[0],s.y[-1]);w,f,b=(q(yy) for q in s.f);S,K=np.sin(a),np.cos(a);p=s.sq
        x=np.sign(S)*np.abs(S)**p*(w+off);z=np.where(K>=0,(f+off)*np.abs(K)**p,-(b+off)*np.abs(K)**p)
        cx=s.cx(y) if callable(s.cx) else s.cx;return np.stack([x+cx,y,z+s.cz],-1)
def shell(fn,nv,nu,col,mat,w,th=.007,inner=None,lip=0,**k):
    """fn(v,u,off)->points. Closed-edge cloth with real thickness."""
    v,u=np.meshgrid(np.linspace(0,1,nv),np.linspace(0,1,nu),indexing='ij');o=fn(v,u,0);i=fn(v,u,-th)
    if lip:  # one layer of cloth with only a turned-in edge at the bottom
        c=col(v,u) if callable(col) else col;grid(o,c,mat,w,**k);r=max(3,int(nv*lip));q=o[:r]+(i[:r]-o[:r])*np.minimum(np.arange(r)/1.5,1)[:,None,None];grid(q,inner or '#1a2a33',mat,w,flip=not k.get('flip',False));return o
    c=col(v,u) if callable(col) else col;ci=inner or (col if isinstance(col,str) else '#1a2a33')
    grid(o,c,mat,w,**k);grid(i,ci,mat,w,flip=not k.get('flip',False))
    for a,b,f in((o[:,0],i[:,0],1),(o[:,-1],i[:,-1],0),(o[0],i[0],0),(o[-1],i[-1],1)):
        grid(np.stack([a,b]),ci if isinstance(ci,str) else '#1a2a33',mat,w,flip=bool(f)^k.get('flip',False))
    return o
def tube(pts,rad,col,mat,w,n=8,flat=1,up=None,steps=None,glow=1,cap=True,closed=False,colf=None):
    pts=np.asarray(pts,float);
    if steps:
        t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))];t/=t[-1];tt=np.linspace(0,1,steps)
        r=np.broadcast_to(rad,len(pts)).astype(float);rad=np.interp(tt,t,r);pts=(CS(t,pts) if len(pts)>2 else lambda q:pts[0]+(pts[1]-pts[0])*q[:,None])(tt)
    m=len(pts);rad=np.broadcast_to(rad,m).astype(float).copy()
    T=np.gradient(pts,axis=0)
    if closed:T[0]=T[-1]=pts[1]-pts[-2]
    T/=np.maximum(np.linalg.norm(T,axis=1,keepdims=True),1e-9);U=np.zeros_like(T);u=np.array(up if up is not None else([0,1,0] if abs(T[0,1])<.9 else[0,0,1]),float)
    for i in range(m):
        if up is not None and np.ndim(up)==2:u=np.array(up[i])
        u=u-T[i]*np.dot(u,T[i]);u/=max(np.linalg.norm(u),1e-9);U[i]=u
    V=np.cross(T,U);a=np.linspace(0,2*np.pi,n+1)
    g=pts[:,None]+rad[:,None,None]*(np.cos(a)[None,:,None]*V[:,None]+flat*np.sin(a)[None,:,None]*U[:,None])
    if cap and not closed:g=np.concatenate([np.repeat(pts[:1,None],n+1,1),g,np.repeat(pts[-1:,None],n+1,1)])
    c=col
    if colf:t=np.linspace(0,1,len(g));c=np.repeat(colf(t)[:,None],n+1,1)
    grid(g,c,mat,w,glow=glow,flip=True)
def ball(c,r,col,mat,w,n=14,m=10,glow=1):
    a,b=np.meshgrid(np.linspace(0,2*np.pi,n+1),np.linspace(0,np.pi,m+1));r=np.broadcast_to(r,3);g=np.stack([np.sin(b)*np.sin(a)*r[0]+c[0],-np.cos(b)*r[1]+c[1],np.sin(b)*np.cos(a)*r[2]+c[2]],-1);grid(g,col,mat,w,glow=glow)

# ---------- palette
COAT,COAT2,IV,GO,COR,DK,LEA='#1d4552','#122c37','#e9dcc4','#c79a4a','#a83a27','#20232f','#4b2f2b'
_g=globals();SKIN=_g.get('SKIN','#dcab86');SEX=_g.get('SEX','m');FQ=_g.get('FQ',1.);HB=_g.get('HB','#3a2c28');HS=_g.get('HS','#1d1518');HT=_g.get('HT','#4c3a32')
HY=1.54 # head joint height
HSC={'m':.915,'f':.90,'o':.915}[SEX]   # the head is modelled a little large, then scaled about the neck joint

# ---------- head
FEM,OLD=float(SEX=='f'),float(SEX=='o');MAL=1-FEM
fx=lambda m,f:np.array(m)*(1-FEM)+np.array(f)*FEM
yy=np.array([0,.006,.018,.036,.058,.082,.11,.14,.17,.2,.226,.244,.252])
hw=PC(yy,fx([0,.028,.0445,.0570,.0655,.0730,.0785,.0835,.0885,.0870,.071,.041,0],[0,.0255,.0400,.0520,.0620,.0715,.0780,.0835,.0880,.0865,.071,.041,0]))
hf=PC(yy,fx([.054,.071,.0780,.0785,.0795,.0800,.0805,.0850,.0855,.076,.055,.027,0],[.052,.067,.0745,.0765,.0785,.0800,.0805,.0850,.0865,.077,.055,.027,0]))
hb=PC(yy,[.036,.016,-.008,-.030,-.056,-.079,-.097,-.106,-.104,-.092,-.068,-.034,0])
SC0_=np.array([0,.134,-.012]);HLA=[0,18,34,50,60,68,76,84,92,104,120,145,180];HLE=[27,28.5,31,28,18,4,-12,-9,5,1,-18,-34,-38] if _g.get('SEX')=='o' or 'SHAVE' in _g or 'HIGH' in _g else [20,21,23,21,14,3,-12,-9,5,1,-18,-34,-38]
ga=lambda x,m,s:np.exp(-((x-m)/s)**2)
def headpt(y,a):
    y=np.asarray(y,float);yt=np.minimum(y,.17);k_=np.maximum(1-np.clip((y-.17)/.082,0,1)**2.3,0)**(1/2.3);w,f,b=hw(yt)*k_,hf(yt)*k_,hb(yt)*k_;S,K=np.sin(a),np.cos(a);mz=(f+b)/2*.35-.004;z=np.where(K>=0,mz+(f-mz)*np.abs(K)**.80,mz+(b-mz)*np.abs(K)**.95);x=np.sign(S)*np.abs(S)**.95*w;X=np.abs(x);d=0*x
    # nose: bridge, tip, wings
    t=np.clip((.130-y)/.0405,0,1.35);nh=fx(.0190,.0155);br=np.where(y>.0895,.0035*ss(0,.12,t)+nh*np.minimum(t,1.02)**1.15,0)
    br=np.where(y<=.0895,(nh+.0035)*(1-ss(.0893,.0775,y)),br);br=br*(1-ss(.126,.142,y));sg=np.interp(y,[.08,.088,.10,.128],fx([.0090,.0088,.0068,.0062],[.0076,.0074,.0056,.0052]))
    d+=br*np.exp(-(X/sg)**2.2)+fx(.0095,.0075)*ga(X,fx(.0115,.0098),.0042)*ga(y,.0862,.0050)-.0025*ga(X,.0165,.004)*ga(y,.085,.006)
    # eye sockets, lids over the eyeball, brow ridge
    d+=-fx(.0088,.0066)*ga(X,.0335,.0165)*ga(y,.1205,.0105)-.0030*ga(X,.0165,.005)*ga(y,.123,.008)+fx(.0055,.0052)*ga(X,.0335,.0118)*ga(y,.1185,.0078)
    d+=fx(.0046,.0014)*ga(y,.1405+.0012*np.sin(np.clip((X-.012)/.04,0,1)*np.pi),.0062)*ss(.004,.016,X)*(1-ss(.044,.062,X))-.0014*ga(X,0,.009)*ga(y,.1335,.006)
    # cheekbones, hollows, muzzle, lips, chin
    d+=.0032*ga(X,.052,.015)*ga(y,.0985,.0105)-(fx(.0030,.0012)+.0028*OLD)*ga(X,.049,.014)*ga(y,.066,.017)-.0012*OLD*ga(X-(.030-(y-.07)*.5),0,.0035)*ga(y,.066,.013)
    d+=.0040*ga(X,0,.026)*ga(y,.0635,.015)+fx(.0030,.0040)*ga(X,.0045,.0115)*ga(y,.0667-.02*X,.0034)+fx(.0040,.0052)*ga(X,0,.0135)*ga(y,.0578+.04*X,.0040)-.0030*ga(X,0,.021)*ga(y,.0622,.0016)-.0012*ga(X,.0225,.004)*ga(y,.0615,.004)
    d+=-.0036*ga(X,0,.017)*ga(y,.0480,.0052)-.0010*ga(X,0,.0028)*ga(y,.0745,.005)+fx(.0052,.0030)*ga(X,0,fx(.017,.012))*ga(y,.0265,.0110)
    z=z+(K>0)*d*np.clip(K*3,0,1);return np.stack([x,y,z],-1)
_n=int(70*FQ);_t=np.linspace(0,1,400);_den=1+2.6*ga(.252*_t,.078,.022)+1.8*ga(.252*_t,.121,.014)+1.1*ss(.19,.225,.252*_t);_c=np.r_[0,np.cumsum((_den[1:]+_den[:-1])/2)];yv=.252*np.interp(np.linspace(0,1,_n),_c/_c[-1],_t);yv=yv*(1-.0)+0;yv[-5:]=[.2445,.2482,.2504,.2516,.252];yv[:3]=[0,.0022,.0060]
_m=int(41*FQ)*2+1;_u=np.linspace(-1,1,_m);av=np.pi*(np.sign(_u)*(.34*np.abs(_u)+.66*np.abs(_u)**2.4))
v,a=np.meshgrid(yv,av,indexing='ij');H=headpt(v,a)
el=(H-np.array([0,.125,-.01]))/np.array([.094,.128,.095])**2;el/=np.linalg.norm(el,axis=-1,keepdims=True)
HG=H+[0,HY,0];tri=gridtri(*v.shape);flat=HG.reshape(-1,3)
fn=np.cross(flat[tri[:,1]]-flat[tri[:,0]],flat[tri[:,2]]-flat[tri[:,0]]);nn=np.zeros_like(flat)
for k in range(3):np.add.at(nn,tri[:,k],fn)
nn=nn.reshape(H.shape);nn[:,0]=nn[:,-1]=nn[:,0]+nn[:,-1];nn/=np.maximum(np.linalg.norm(nn,axis=-1,keepdims=True),1e-9);hn=nn*.80+el*.20;hn/=np.linalg.norm(hn,axis=-1,keepdims=True)
_X,_Y=np.abs(H[...,0]),H[...,1];_F=(H[...,2]>0)*1.
def mixc(c,h,k):return c+(hexc(h)-c)*k[...,None]
fc=np.tile(hexc(SKIN),H.shape[:2]+(1,));DEEP_=lerpc(SKIN,'#a8452e',.42);DS='#%02x%02x%02x'%tuple(int(q) for q in DEEP_)
fc=mixc(fc,DS,_F*np.clip(.30*ga(_X,.048,.017)*ga(_Y,.090,.014)+.5*ga(_X,0,.011)*ga(_Y,.090,.009)+.22*ga(_X,0,.02)*ga(_Y,.02,.012),0,1))
fc=mixc(fc,'#ffe2b0',_F*.14*ga(_Y,.175,.022));fc=mixc(fc,'#5a5a5e',_F*fx(.20,0)*(1-OLD)*ss(.012,.03,_Y)*(1-ss(.045,.075,_Y+.0*_X)))
if 1:
    _q=H-SC0_;_az=np.degrees(np.arctan2(_q[...,0],_q[...,2]));_el=np.degrees(np.arcsin(np.clip(_q[...,1]/np.linalg.norm(_q,axis=-1),-1,1)));fc=mixc(fc,_g.get('SHAVE',_g.get('SCALP',HS)),(.55 if 'SHAVE' in _g else 1)*ss(-2,7,_el-np.interp(np.abs(_az),HLA,HLE)-4))
fc=mixc(fc,DS,(1-_F)*.25+.25*(1-ss(0,.03,_Y)))
grid(HG,fc,SK,'head',nrm=hn.reshape(-1,3))
cols=np.where(np.cos(av)>.10)[0];rows=np.where((yv>.010)&(yv<.206))[0];FA=HG[rows[0]:rows[-1]+1,cols[0]:cols[-1]+1];FN=hn[rows[0]:rows[-1]+1,cols[0]:cols[-1]+1]
# ears with a rim and a hollow
for s in(-1,1):
    e_=np.linspace(-.42,.98,26)*np.pi;rim=np.stack([s*(.0815+.0075*np.sin(np.clip(e_/np.pi,0,1)*np.pi*.7)),HY+.112+.0255*np.sin(e_+.0)*np.where(np.sin(e_)>0,1.05,1.),-.010-.0165*np.cos(e_)*np.where(np.sin(e_)>0,1.,.7)],-1)
    ball((s*.0815,HY+.111,-.010),(.0052,.0255,.0155),DS,SK,'head',12,10);tube(rim,.0036*np.interp(np.linspace(0,1,26),[0,.15,.9,1],[1.2,1,1,.5]),SKIN,SK,'head',7);ball((s*.0825,HY+.0875,-.0045),(.0046,.0085,.0070),lerpc(SKIN,DS,np.full((9,11),.35)),SK,'head',10,8)
    if FEM:ball((s*.0845,HY+.0745,-.0045),(.0042,.0052,.0042),GO,MT,'head',8,6)
nk=lambda m,f:float(fx(m,f))
neck=Prof([(1.43,nk(.085,.066),.056,.070),(1.47,nk(.062,.048),nk(.046,.040),nk(.058,.050)),(1.50,nk(.0535,.0425),nk(.043,.038),nk(.052,.045)),(1.54,nk(.0515,.0410),nk(.043,.038),nk(.052,.045)),(1.60,nk(.053,.0425),nk(.040,.036),nk(.056,.048))],cz=-.014)
yy_,aa_=np.meshgrid(np.linspace(1.43,1.60,14),np.linspace(-np.pi,np.pi,41),indexing='ij');_ad=ga(yy_,1.535,.012)*ga(aa_,0,.16)*.0042*MAL+(ga(np.abs(aa_)-(.25+(yy_-1.47)*13),0,.16))*.0032*(1+OLD);grid(neck.pt(yy_,aa_,_ad),lerpc(SKIN,DS,.18+.35*ss(1.53,1.57,yy_)),SK,lambda q:{'head':ss(1.47,1.55,q[:,1]),'spine':1-ss(1.47,1.55,q[:,1])})

# ---------- hair: strands are great-circle sweeps over the scalp, so they can be combed to a knot
SR=np.array([.0925,.121,.099]);SC0=np.array([0,.134,-.012])
def sdir(az,e):az,e=np.asarray(az,float)*D,np.asarray(e,float)*D;return np.stack([np.cos(e)*np.sin(az),np.sin(e),np.cos(e)*np.cos(az)],-1)
def onscalp(d,off):t=1/np.linalg.norm(d/SR,axis=-1)[...,None];return d*(t+np.asarray(off)[...,None])+SC0
def scalp(az,e,off):return onscalp(sdir(az,e),np.asarray(off,float))
def hcol(base,j=0):
    r=np.clip(j,-1,1)*.16
    def cf(tt):
        k=np.clip(tt,0,1);c=lerpc(base[0],base[1],ss(0,.45,k));c=c+(hexc(base[2])-c)*(ss(.55,1,k)*.6)[:,None];return np.clip(c*(1+r),0,255)
    return cf
rng=np.random.default_rng(5);j=lambda s:rng.uniform(-s,s)
def lock(path,w,th=.42,col=None,steps=15,n=8,tip=.0,bone='head',curl=0):
    path=np.array(path,float);t=np.linspace(0,1,len(path));q=CS(t,path)(np.linspace(0,1,steps));p=scalp(q[:,0],q[:,1],q[:,2]);s=np.linspace(0,1,steps)
    if curl:p=p+np.outer(s**3*curl,[0,0,1])
    r=w*np.clip(np.minimum(.45+2.4*s,1)*(1-ss(.42,1.02,s)**1.15),tip,1);tube(p+[0,HY,0],r,None,HR,bone,n,flat=th,up=p-SC0,colf=hcol(col or(HS,HB,HT),j(1)))
def comb(a0,e0,a1,e1,w,lift=.012,l0=.002,l1=.010,th=.34,col=None,steps=12,n=7,tip=.55,bow=0):
    """one strand from a point on the hairline to the knot"""
    d0,d1=sdir(a0,e0),sdir(a1,e1);s=np.linspace(0,1,steps);om=np.arccos(np.clip(d0@d1,-1,1));d=(np.sin((1-s)*om)[:,None]*d0+np.sin(s*om)[:,None]*d1)/np.sin(om)
    if bow:d=d+np.outer(np.sin(np.pi*s)*bow,[0,1,0]);d/=np.linalg.norm(d,axis=1,keepdims=True)
    p=onscalp(d,l0+(l1-l0)*s+lift*np.sin(np.pi*s**.75));r=w*np.interp(s,[0,.10,.35,.8,1],[.30,.70,1,.85,tip]);tube(p+[0,HY,0],r,None,HR,'head',n,flat=th,up=p-SC0,colf=hcol(col or(HS,HB,HB),j(1)))
hline=lambda az:np.interp(np.abs(az),HLA,HLE)+(2.6*np.sin(np.asarray(az)*.23+1)+1.7*np.sin(np.asarray(az)*.57+.4))*(1-ss(46,64,np.abs(az)))
def under(col=None,off=.0080,e_=0):
    v,az=np.meshgrid(np.linspace(0,1,22),np.linspace(-180,180,73),indexing='ij');lim=hline(az)+e_;e2=lim+(90-lim)*v;grid(scalp(az,e2,off*ss(-.02,.10,v)-.0005+0*az)+[0,HY,0],col or HS,HR,'head')
def comball(a1,e1,w=.0125,n=46,lift=.010,col=None,l1=.012,layers=2,seed=3,skip=None):
    global rng;rng=np.random.default_rng(seed)
    for L in range(layers):
        for i in range(n):
            az=-180+360*(i+.5*L+.25)/n+j(1.5)
            if skip and skip(az):continue
            comb(az,hline(az)+1+L*13+j(2.0),a1+j(5),e1+j(4),w*(1+j(.22)),lift*(1+.45*L)+j(.002),l1=l1,col=col)
def tail(T0,l,w,back=.05,n=9,spread=.022,wave=.012,tie=COR,rad=.021):
    k1=lambda q:(lambda k,m:{'head':1-k,'pony1':k*(1-m),'pony2':k*m})(1-ss(T0[1]-.035,T0[1]+.012,q[:,1]),1-ss(T0[1]-.33,T0[1]-.13,q[:,1]))
    for i in range(n):
        a=i/n*6.283;x,z=np.cos(a)*spread*(i%3!=0),np.sin(a)*spread*.7*(i%3!=0);L=l*(1-.20*((i*7)%n)/n);s=np.linspace(0,1,18)
        p=np.stack([T0[0]+x*np.minimum(s*3,1)*(1+.4*s)+wave*np.sin(s*7+i*1.7)*s,T0[1]+.022*np.sin(np.minimum(s*5,1)*np.pi)*(1-s)-L*np.maximum(s-.06,0)/.94,T0[2]-.012-back*(1-np.exp(-s*7))-.012*s+z*np.minimum(s*3,1)],-1);tube(p,w*np.interp(s,[0,.10,.35,.75,1],[.45,.9,1,.75,0]),None,HR,k1,8,flat=.7,up=[0,0,1],colf=hcol((HS,HB,HT),j(1)))
    d=np.array([0,.25,-1.])/1.03;tube([np.array(T0)+d*-.004,np.array(T0)+d*.012,np.array(T0)+d*.026],[rad*1.0,rad*1.08,rad],tie,CL,'head',12,up=[0,1,0]);
def hair_hero():      # swept back to a high tail, loose forelocks, one silver lock
    under();comball(180,42,.0125,44,.009,l1=.010);T0=np.array([0,HY+.222,-.098]);tail(T0,.36,.017,.050,11,.020)
    SV=('#6a6468','#b9b6ba','#dedcde')
    for pth,w,c in[([(14,42,.004),(26,47,.020),(44,36,.027),(56,14,.020),(58,-8,.012)],.0105,None),([(20,41,.004),(33,45,.019),(52,30,.024),(64,6,.016),(66,-18,.010)],.0095,None),([(9,42,.004),(15,49,.022),(28,42,.030),(37,24,.025),(40,8,.018)],.0080,SV),
        ([(-10,42,.004),(-24,48,.020),(-44,36,.026),(-57,12,.019),(-60,-12,.011)],.0110,None),([(-16,41,.004),(-36,44,.018),(-56,26,.022),(-67,0,.014),(-70,-22,.009)],.0095,None),([(-6,42,.004),(-13,49,.021),(-27,41,.028),(-37,22,.022),(-41,2,.015)],.0072,None),
        ([(72,8,.003),(74,-6,.008),(72,-22,.006)],.0060,None),([(-72,8,.003),(-74,-6,.008),(-72,-22,.006)],.0060,None),([(176,-30,.004),(170,-42,.012),(166,-56,.016)],.008,None),([(-172,-30,.004),(-168,-44,.012),(-172,-58,.018)],.008,None)]:lock(pth,w,col=c,steps=18)
    # fringe swept to the hero's left
    for a0,a1,e1,w in[(-34,-22,9,.0105),(-27,-9,14,.0100),(-20,-1,7,.0105),(-13,9,13,.0098),(-6,18,8,.0108),(1,27,14,.0098),(8,38,6,.0105),(-38,-40,8,.0095)]:lock([(a0,37,.003),(a0+(a1-a0)*.12,42,.017),(a0+(a1-a0)*.45,31,.0225),(a0+(a1-a0)*.8,e1+9,.0165),(a1,e1,.010)],w,steps=16,n=7)
def hair_heroine():   # side parting, long hair tied low, framing locks, one silver lock
    under(e_=1);global rng;rng=np.random.default_rng(9);SV=('#6a6468','#b9b6ba','#dedcde')
    for i in range(23):     # from the parting down each side
        for s in(-1,1):
            k=(i+.5)/23;e0=39+k*46;a0=8+s*1.5 if e0<84 else 8+s*6;tgt=s*(118+j(6)+34*k)
            lock([(a0,e0,.003),(a0+s*(26+10*k),e0+4-10*(1-k),.016+.004*k),(s*(66+22*k),26+22*k,.022),(s*(94+18*k),2+16*k,.019),(tgt,-16+6*k,.016),(s*(172+j(4)),-25+j(5),.016)],.0135*(1+j(.2)),th=.34,tip=.5,steps=18)
    for L in range(2):
        for i in range(19):a=100+160*(i+.5*L)/18.5;comb(a if a<180 else a-360,72-L*30-12*abs(a-180)/80*L,180+j(8),-24+j(5),.0165*(1+j(.2)),.014+.003*L,.009,.014,col=(HS,HB,HB))
    v,az_=np.meshgrid(np.linspace(0,1,14),np.linspace(88,272,33),indexing='ij');grid(scalp(az_,8+82*v,.0175*ss(0,.22,v)*np.clip(ss(88,112,az_)*ss(272,248,az_)+ss(.8,1,v),0,1))+[0,HY,0],HS,HR,'head')   # fills the crown behind the parting
    # soft side fringe, falling away from the parting
    for a1,e1,w in[(-6,13,.0085),(-17,8,.0100),(-28,5,.0105),(-39,1,.0105),(-50,-4,.0100),(22,14,.0082),(31,8,.0092),(42,3,.0098)]:lock([(7,56,.006),(7+(a1-7)*.20,47,.018),(7+(a1-7)*.55,31,.0245),(7+(a1-7)*.85,e1+9,.0205),(a1,e1,.014)],w,steps=16,n=7)
    T0=np.array([0,HY+.082,-.108]);tail(T0,.62,.021,.022,13,.028,.016,rad=.027)
    for s in(-1,1):
        lock([(8+s*2,41,.004),(8+s*24,47,.020),(s*46,34,.027),(s*62,8,.022),(s*66,-20,.016),(s*62,-46,.016),(s*56,-62,.022)],.0115,steps=22);lock([(8+s*2,43,.004),(8+s*34,44,.018),(s*60,26,.023),(s*72,0,.018),(s*74,-28,.014),(s*71,-52,.018)],.0100,steps=22)
    lock([(10,41,.004),(24,48,.021),(41,38,.029),(54,14,.025),(57,-12,.019),(53,-34,.016)],.0078,col=SV,steps=20);lock([(3,42,.004),(-9,49,.018),(-26,42,.026),(-39,24,.022),(-45,4,.016)],.0070,steps=18)
{'m':hair_hero,'f':hair_heroine}.get(SEX,lambda:0)() if _g.get('HERO') else 0

# ---------- torso, coat and collar
spw=lambda q:{'spine':ss(1.02,1.14,q[:,1]),'hips':1-ss(1.02,1.14,q[:,1])}
torso=Prof([(.86,.05,.05,.06),(.89,.108,.075,.095),(.95,.128,.085,.105),(1.02,.113,.080,.088),(1.09,.105,.080,.080),(1.17,.118,.092,.082),(1.26,.140,.108,.090),(1.34,.152,.108,.096),(1.41,.148,.090,.094),(1.455,.118,.066,.080),(1.485,.066,.046,.062)],sq=.93)
yy_,aa_=np.meshgrid(np.linspace(.86,1.485,40),np.linspace(-np.pi,np.pi,57),indexing='ij');grid(torso.pt(yy_,aa_),lerpc(DK,'#2c3044',ss(1.0,1.02,yy_)),CL,spw)
# shirt front, waistcoat edge and buttons
def panel(y0,y1,h0,h1,off,col,mat=CL,nv=18,nu=9,pw=1):
    v,u=np.meshgrid(np.linspace(0,1,nv),np.linspace(-1,1,nu),indexing='ij');y=y0+(y1-y0)*v;h=h0+(h1-h0)*v**pw;grid(torso.pt(y,u*h*D,off),col,mat,spw)
panel(1.255,1.482,2,40,.004,IV)
for s in(-1,1):
    yb=np.linspace(1.25,1.47,16);tube(torso.pt(yb,s*(2+38*((yb-1.25)/.23))*D,.006),.0028,GO,MT,spw,6)
for y in(1.10,1.145,1.19,1.235):q=torso.pt(y,0,.004);ball(q,(.0062,.0062,.004),GO,MT,'spine',10,6)
# cravat with a glowing stone
cv,cu=np.meshgrid(np.linspace(0,1,16),np.linspace(-1,1,15),indexing='ij');yy_=1.462-.125*cv;wd=.016+.03*np.sin(np.pi*np.minimum(cv*.62+.05,1))*(1-ss(.8,1,cv)*.55);b=torso.pt(yy_,0*cu,.012);g=b.copy();g[...,0]=cu*wd;g[...,2]+=.012*(1-cu**2)+.0035*np.cos(cu*9)*(1-cv*.3)-.006*np.abs(cu);grid(g,lerpc('#c42f1c',COR,(np.cos(cu*9)*.5+.5)),CL,'spine',flip=True);grid(g-[0,0,.006],'#8e2216',CL,'spine')
q=torso.pt(1.462,0,.026);ball(q,(.019,.015,.010),GO,MT,'spine',16,10);ball(q+[0,0,.006],(.0115,.009,.008),COR,MT,'spine',14,8,glow=2.2)

coat=Prof([(.36,.315,.200,.330),(.48,.285,.182,.290),(.62,.240,.160,.232),(.78,.206,.142,.176),(.90,.182,.124,.146),(.95,.166,.114,.132),(1.0,.137,.100,.110),(1.075,.119,.094,.095),(1.17,.132,.106,.097),(1.26,.155,.122,.105),(1.34,.168,.122,.110),(1.41,.163,.104,.108),(1.455,.132,.080,.094),(1.482,.088,.060,.076)],sq=.93)
gap=PC([.36,.6,.8,.95,1.05,1.12,1.22,1.34,1.42,1.482],[62,50,37,21,12,14,24,35,41,46]);vent=PC([.36,.6,.82,.9,1.5],[9,6,1.2,0,0])
def coatw(q):
    x,y,z=q.T;sp=ss(1.02,1.14,y);k=1-ss(.62,.98,y);k=k*.9;L=ss(-.05,.05,x);fr=ss(-.06,.10,z)
    return{'spine':sp,'hips':(1-sp)*(1-k),'coatL':(1-sp)*k*L*(1-fr*.72),'coatR':(1-sp)*k*(1-L)*(1-fr*.72),'thighL':(1-sp)*k*L*fr*.72,'thighR':(1-sp)*k*(1-L)*fr*.72}
def coatf(s,y0=.36,y1=1.482,extra=0,e0=0,e1=1):
    def f(v,u,off):
        y=y0+(y1-y0)*v;yh=y+0;g0,g1=gap(np.clip(y,.36,1.482)),180-vent(np.clip(y,.36,1.482));uu=e0+(e1-e0)*u;a=g0+(g1-g0)*uu;fold=(1-ss(.5,.98,y))*.016*np.sin(uu*np.pi*5.5+.6)+(1-ss(.36,.7,y))*.006*np.sin(uu*21);
        p=coat.pt(y,a*D,off+extra+fold);p[...,1]+=(1-ss(.36,.8,y))*(-.05*np.sin(uu*np.pi*.5)**2+.035*(1-uu)**3);p[...,0]*=s;return p
    return f
for s in(-1,1):
    f=coatf(s);col=lambda v,u:lerpc(COAT2,COAT,ss(0,.35,v));shell(f,58,38,col,CL,coatw,.006,inner='#8e2c22',flip=s<0)
    shell(coatf(s,y0=.36,y1=.415,extra=.0035),4,38,IV,CL,coatw,.004,flip=s<0)                       # ivory hem band
    v=np.linspace(0,1,60);tube(f(v,0*v,.002),.0042,GO,MT,coatw,6);tube(f(0*v,v,.004),.0042,GO,MT,coatw,6);v2=np.linspace(0,.42,24);tube(f(v2,0*v2+1,.002),.0036,GO,MT,coatw,6)
    u=np.linspace(0,1,50);tube(f(0*u+.056,u,.0045),.0028,GO,MT,coatw,6)
    # lapel
    def lap(v,u,off,s=s):
        y=1.13+.335*v;w=30*np.sin(np.pi*np.minimum(v*.80+.04,1))**.8*(1-.12*(v>.83));a=gap(y)-1+w*u;p=coat.pt(y,a*D,.0085+.006*np.sin(np.pi*u)+off);p[...,0]*=s;return p
    o=shell(lap,24,9,IV,CL,'spine',.004,flip=s<0);tube(o[:,-1],.0028,GO,MT,'spine',6)
    # standing collar
    def colr(v,u,off,s=s):
        a=(50+130*u)*D;r=1+.17*v;y=1.466+(.094+.012*np.cos(a))*v;x=np.sin(a)*(.074*r+off);z=-.012+np.cos(a)*(np.where(np.cos(a)>0,.058,.070)*r+off);return np.stack([s*x,y+.012*(1-u)*v,z],-1)
    o=shell(colr,9,20,COAT,CL,'spine',.005,inner=IV,flip=s<0);tube(o[-1],.0034,GO,MT,'spine',6);tube(o[:,0],.0034,GO,MT,'spine',6)
    # twin buttons and cord
    for y in(1.115,1.17,1.225):q=coat.pt(y,(gap(y)+13)*D,.006)*[s,1,1];ball(q,(.0075,.0075,.005),GO,MT,'spine',10,6)
for y in(1.115,1.17,1.225):
    a=np.linspace(-1,1,13);p=coat.pt(y-.012*(1-a**2),a*(gap(y)+13)*D,.012);tube(p,.0026,GO,MT,'spine',6)

# ---------- sash, belt, knot and tails
hipw=lambda q:{'hips':np.full(len(q),.75),'spine':np.full(len(q),.25)}
sash=lambda v,u,off:coat.pt(1.005+.062*v+.008*np.sin(u*2*np.pi+.8),(u*2-1)*np.pi,.010+off+.0035*np.sin(v*np.pi*3+u*7)+.004*np.sin(v*np.pi))
v,u=np.meshgrid(np.linspace(0,1,13),np.linspace(0,1,65),indexing='ij');grid(sash(v,u,0),lerpc('#b52a1a',COR,.5+.5*np.sin(v*np.pi*3+u*7)),CL,hipw)
u=np.linspace(0,1,70)
for vv in(.02,.98):tube(sash(0*u+vv,u,.001),.0045,'#c8351f',CL,hipw,6,closed=True)
tube(sash(0*u+.5,u,.006),.0042,GO,MT,hipw,6,closed=True)
K=coat.pt(1.03,48*D,.024);ball(K,(.026,.022,.016),COR,CL,hipw,14,10);ball(K+[.004,0,.014],(.011,.011,.007),GO,MT,hipw,12,8)
for x,l,r in[(-.012,.30,.0),(.02,.37,.12)]:
    v,u=np.meshgrid(np.linspace(0,1,16),np.linspace(-1,1,9),indexing='ij');wd=.017+.028*v;g=np.stack([K[0]+x+r*v*.5+u*wd*.8,K[1]-.01-l*v-.018*np.abs(u)*(v>.95),K[2]+.004+.055*v-u*wd*.5+.006*np.sin(u*6+v*5)*v],-1);w=lambda q:{'hips':1-ssd(1.0,.75,q[:,1])*.8,'thighL':ssd(1.0,.75,q[:,1])*.8}
    c=lerpc('#c8351f',COR,.5+.5*np.sin(u*6));c[v>.88]=hexc(GO);grid(g,c,CL,w,flip=True);grid(g-[.002,0,.005],'#8e2216',CL,w)

# ---------- legs and boots
for s,S in((1,'L'),(-1,'R')):
    cx=lambda y,s=s:s*(.080+.018*np.clip((.94-y)/.9,0,1))
    lw=lambda q,S=S:(lambda h,k:{'hips':h,'thigh'+S:(1-h)*k,'shin'+S:(1-h)*(1-k)})(ss(.88,.98,q[:,1])*.8,ss(.43,.55,q[:,1]))
    leg=Prof([(.40,.050,.050,.056),(.47,.053,.058,.052),(.52,.055,.060,.052),(.62,.063,.066,.062),(.74,.073,.074,.076),(.86,.082,.082,.090),(.95,.084,.080,.098)],cx=cx,cz=0)
    v,a=np.meshgrid(np.linspace(.40,.95,26),np.linspace(-np.pi,np.pi,29),indexing='ij');wr=.0028*np.sin(v*95+np.cos(a)*2)*np.exp(-((v-.53)/.06)**2);grid(leg.pt(v,a,wr),'#2b3040',CL,lw)
    boot=Prof([(.055,.041,.050,.046),(.10,.0385,.046,.045),(.16,.041,.046,.050),(.24,.050,.050,.064),(.33,.058,.055,.074),(.41,.058,.058,.066),(.462,.063,.066,.068),(.485,.068,.076,.070)],cx=cx,cz=-.004)
    v,a=np.meshgrid(np.linspace(.055,.485,30),np.linspace(-np.pi,np.pi,33),indexing='ij');top=.030*np.cos(a)*ss(.40,.485,v);g=boot.pt(v,a,.0025*np.sin(v*120)*np.exp(-((v-.11)/.035)**2));g[...,1]+=top;grid(g,lerpc(LEA,'#6a443b',ss(.1,.45,v)),LE,lw);grid(boot.pt(v[-3:],a[-3:],-.006)+np.stack([0*a[-3:],top[-3:],0*a[-3:]],-1),DK,LE,lw,flip=True)
    a=np.linspace(-np.pi,np.pi,40);e=boot.pt(.485,a,.002);e[:,1]+=.030*np.cos(a);tube(e,.0052,GO,MT,lw,6,closed=True);e=boot.pt(.43,a,.003);e[:,1]+=.018*np.cos(a);tube(e,.0032,GO,MT,lw,6,closed=True)
    for y in(.125,.30):
        a_=np.linspace(-np.pi,np.pi,34);v2,a2=np.meshgrid([-.011,-.008,.008,.011],a_,indexing='ij');g=boot.pt(y+v2,a2,np.where(np.abs(v2)<.01,.0065,.001));grid(g,DK,LE,lw);q=boot.pt(y,60*D,.009)
        if s<0:q[0]=2*cx(y)-q[0]
        ball(q,(.006,.012,.012),GO,MT,lw,10,6)
    # foot: cross-sections along z
    zs=np.linspace(-.058,.172,24);hwz=PC([-.058,-.045,-.01,.04,.085,.13,.160,.172],[.014,.035,.043,.041,.049,.0495,.036,.012])(zs);tp=PC([-.058,-.04,0,.045,.085,.13,.160,.172],[.055,.088,.100,.085,.062,.047,.036,.026])(zs)
    a=np.linspace(0,2*np.pi,25);cxf=cx(.05)+s*.010*ss(0,.12,zs);g=np.stack([cxf[:,None]+hwz[:,None]*np.cos(a),np.maximum(.016,.016+(tp[:,None]-.016)*np.sin(a)),np.repeat(zs[:,None],25,1)],-1);grid(np.concatenate([g[:1]*0+g[:1].mean(1,keepdims=True),g,g[-1:]*0+g[-1:].mean(1,keepdims=True)]),lerpc(LEA,'#6a443b',np.zeros((26,25))+.4),LE,'shin'+S)
    ol=np.stack([np.r_[cxf+hwz*1.08,(cxf-hwz*1.08)[::-1],cxf[0]+hwz[0]*1.08],np.r_[zs,zs[::-1],zs[0]]*np.array(1.02)],-1);ys=[.0,.020];g=np.stack([np.c_[ol[:,0],0*ol[:,0]+y,ol[:,1]] for y in ys]);c=g.mean(1,keepdims=True);grid(np.concatenate([np.repeat(c[:1],len(ol),1),g,np.repeat(c[1:],len(ol),1)]),'#191820',LE,'shin'+S)
    v,a=np.meshgrid(np.linspace(.128,.172,6),np.linspace(.12,np.pi-.12,13),indexing='ij');hh=np.interp(v,zs,hwz)+.0028;tt=np.interp(v,zs,tp)+.0028;grid(np.stack([np.interp(v,zs,cxf)+hh*np.cos(a),.016+(tt-.016)*np.sin(a),v],-1),'#33211f',LE,'shin'+S)

# ---------- arms, cuffs, gloves and hands
SX=.185
for s,S in((1,'L'),(-1,'R')):
    aw=lambda q,S=S:(lambda t,k:{'spine':t,'arm'+S:(1-t)*k,'fore'+S:(1-t)*(1-k)})(ss(1.44,1.50,q[:,1])*.45,ss(1.115,1.205,q[:,1]))
    arm=Prof([(.93,.040,.042,.040),(1.0,.041,.043,.042),(1.08,.044,.046,.046),(1.16,.045,.048,.050),(1.25,.050,.054,.053),(1.34,.055,.059,.057),(1.41,.060,.063,.062),(1.45,.057,.060,.060),(1.476,.040,.044,.044),(1.488,.0005,.0005,.0005)],cx=lambda y,s=s:s*(SX-.030*ss(1.40,1.49,y)))
    v,a=np.meshgrid(np.linspace(.93,1.488,44),np.linspace(-np.pi,np.pi,31),indexing='ij');wr=.0034*np.sin(v*88+np.sin(a*1+.6)*2.4)*np.exp(-((v-1.16)/.065)**2)+.002*np.sin(v*70+a)*np.exp(-((v-1.36)/.05)**2);grid(arm.pt(v,a,wr),lerpc(COAT2,COAT,ss(1.0,1.3,v)),CL,aw)
    cuff=Prof([(.925,.0565,.060,.058),(.96,.054,.057,.055),(1.015,.0505,.053,.051)],cx=s*SX);cf=lambda v,u,off:cuff.pt(.925+.092*v+.014*np.cos((u*2-1)*np.pi)*v,(u*2-1)*np.pi,off);shell(cf,8,33,IV,CL,'fore'+S,.006)
    a=np.linspace(0,1,40)
    for vv in(0,1):tube(cf(0*a+vv,a,.001),.0036,GO,MT,'fore'+S,6,closed=True)
    for yb in(.955,.985):q=cuff.pt(yb,90*D,.003);q[0]=s*SX+s*(q[0]-s*SX);ball(q,(.0035,.0065,.0065),GO,MT,'fore'+S,8,6)
    glv='#2a2530';gl=Prof([(.878,.026,.030,.030),(.90,.026,.029,.029),(.94,.030,.032,.032)],cx=s*SX);v,a=np.meshgrid(np.linspace(.872,.94,8),np.linspace(-np.pi,np.pi,21),indexing='ij');grid(gl.pt(v,a),glv,LE,'fore'+S)
    X=lambda x,y,z:np.array([s*(SX+x),y,z])   # x: + is away from the body
    if 1:
        ball(X(.019,.862,0),(.0155,.034,.040),glv,LE,'fore'+S,16,12)
        for i,z in enumerate((.029,.0105,-.0085,-.0265)):
            r=[.0098,.0102,.0098,.0086][i];tube([X(.020,.842,z),X(.013,.826,z),X(-.006,.823,z),X(-.021,.835,z),X(-.022,.856,z),X(-.010,.866,z)],np.array([1,1.04,1.04,1,.95,.72])*r,glv,LE,'fore'+S,9,steps=14)
            ball(X(.0225,.842,z),(.0085,.009,.0088),GO if i<3 else glv,MT,'fore'+S,8,6)
        tube([X(.012,.888,.026),X(-.006,.884,.036),X(-.022,.872,.038),X(-.026,.852,.036)],np.array([1.1,1.05,1,.7])*.0112,glv,LE,'fore'+S,9,steps=11)
# layered shoulder guard on the left
pw=lambda q:{'armL':np.full(len(q),.6),'spine':np.full(len(q),.4)}
for k,(r,y,x,e0,c,th) in enumerate([((.086,.074,.088),1.402,.196,-16,GO,.005),((.083,.078,.086),1.424,.188,4,IV,.006),((.070,.072,.074),1.450,.172,20,'#2a6474',.006)]):
    ce=np.array([x,y,-.003])
    def dome(v,u,off,r=np.array(r),e0=e0,ce=ce):
        e=(e0+(90-e0)*v)*D;a=(-86+172*u)*D;d=np.stack([np.cos(e)*np.cos(a)+.0*v,np.sin(e),np.cos(e)*np.sin(a)],-1);d[...,1]-=.10*np.cos(a)*(1-v);p=ce+d*(r+off);return p
    o=shell(dome,13,27,c,MT if k==0 else CL,pw,th,inner=DK,flip=True);tube(o[0],.0042,GO if k else IV,MT,pw,6)
ball((.247,1.462,-.003),(.013,.017,.017),COR,MT,pw,12,8,glow=2)
# ribbons behind the collar
rw=lambda q:(lambda k:{'spine':ss(-.16,-.085,q[:,2])*.7,'scarf1':(1-ss(-.16,-.085,q[:,2])*.7)*k,'scarf2':(1-ss(-.16,-.085,q[:,2])*.7)*(1-k)})(ss(-.60,-.42,q[:,2]))
KN=np.array([0,1.505,-.104]);ball(KN,(.030,.020,.016),COR,CL,'spine',14,8)
for s in(-1,1):
    v,u=np.meshgrid(np.linspace(0,1,30),np.linspace(-1,1,9),indexing='ij');wd=.015+.036*v**.7;l=.98 if s>0 else .84;zz=-.105-l*v;g=np.stack([s*(.012+.075*v)+u*wd,1.498-.055*v+.012*np.sin(v*9+s)-.006*np.cos(u*3)+.012*u*s*v,zz-.03*np.abs(u)*(v>.97)],-1)
    c=lerpc('#d83a22',COR,.5+.5*np.cos(u*5));c[(v>.90)&(v<.965)]=hexc(GO);grid(g,c,CL,rw,flip=False);grid(g-[0,.010,0],'#a3281a',CL,rw,flip=True)
    a=np.linspace(0,1,12);loop=np.array([KN+[s*.012,0,0],KN+[s*.055,.022,-.010],KN+[s*.078,.004,-.012],KN+[s*.050,-.014,-.008],KN+[s*.012,-.002,0]]);tube(loop,[.010,.017,.019,.016,.008],COR,CL,'spine',8,flat=.45,up=[0,0,1],steps=18)

# ---------- pack
P,N,C,G,MM,SI,SW,I=(np.concatenate(x) for x in(P,N,C,G,MM,SI,SW,I))
def hscale(p,wh):
    p=p+np.stack([0*wh,wh*.0065*ss(.080,.010,p[:,1]-HY),0*wh],-1)   # a slightly shorter lower face
    return p+(np.array([0,HY,-.008])-p)*((1-HSC)*wh)[:,None]
_h=((SI==B['head'])|(SI==B['pony1'])|(SI==B['pony2']));P=hscale(P,(SW*_h).sum(1))
# ankles: what the shin carried below the ankle now belongs to the foot
for _s in 'LR':
    _k=ss(.125,.070,P[:,1])*(np.where(SI==B['shin'+_s],SW,0).sum(1)>.5);_o=_k>.01
    if _o.any():SW[_o]*=(1-_k[_o])[:,None];_j=np.argmin(SW[_o],1);_r=np.where(_o)[0];SI[_r,_j]=B['foot'+_s];SW[_r,_j]=_k[_o]
area=np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]),axis=1);I=I[area>1e-9]
def bake(P,N,I,wpn,nd=90,res=300):
    """share of the sky each vertex can see, from depth maps taken in many directions"""
    T_=I[~wpn[I].any(1)];q=np.array([(a,b,1-a-b) for a in(.05,.35,.65,.92) for b in(.03,.33,.62) if a+b<1]);smp=np.concatenate([(P[T_[:,0]]*a+P[T_[:,1]]*b+P[T_[:,2]]*c) for a,b,c in q]+[P[~wpn]])
    vis=np.zeros(len(P));tot=np.zeros(len(P));g=(1+5**.5)/2
    for i in range(nd):
        z=1-1.55*(i+.5)/nd;r=(1-z*z)**.5;d=np.array([r*np.cos(6.2832*i/g),z,r*np.sin(6.2832*i/g)]);u=np.cross(d,[0,1,0] if abs(z)<.9 else[1,0,0]);u/=np.linalg.norm(u);w=np.cross(d,u);sc=res/2.2
        f=lambda p:(np.clip((p@u*sc+res/2).astype(int),0,res-1)*res+np.clip(((p-[0,.9,0])@w*sc+res/2).astype(int),0,res-1),p@d)
        k,h=f(smp);Z=np.full(res*res,-9.);np.maximum.at(Z,k,h);c=N@d;k,h=f(P+N*.006);c=np.clip(c,0,1)*(1 if z>-.1 else .45);vis+=c*np.clip(1-(Z[k]-h-.010)/.02,0,1);tot+=c
    return vis/np.maximum(tot,1e-6)
wpn_=(SI[:,0]==B['wpn']);ao=np.where(wpn_,1,bake(P,N,I,wpn_));ao=np.clip(ao*1.12,0,1)
def seg(c,a,b):a,b=hexc(a),hexc(b);t=np.clip((c-a)@(b-a)/max((b-a)@(b-a),1),0,1);return np.linalg.norm(c-a-t[:,None]*(b-a),axis=1)<5
dy=np.zeros(len(P),bool)
for a_,b_ in _g.get('DYE',[]):dy|=seg(C,a_,b_)
MM=MM+10*(dy&((MM==0)|(MM==4)))
sk_=(MM==SK);lo_=np.where(sk_,.66,.56);ak=lo_+(1-lo_)*ao**.9;ak=np.where(G>1.2,1,ak);warm=np.stack([ak**.80,ak,ak**1.02],-1);warm[sk_]=np.stack([ak**.55,ak**1.05,ak**1.15],-1)[sk_];C=C*warm
assert np.isfinite(P).all(),'bad vertex'
b=lambda a:base64.b64encode(a.tobytes()).decode()
lo,hi=P.min(0),P.max(0);sc=float(np.abs(P).max())
q=np.round(SW*255).astype(int);q[:,0]+=255-q.sum(1)
F=hscale(FA.reshape(-1,3),np.ones(FA.shape[0]*FA.shape[1]))-[0,HY,0]
out=dict(scale=sc,pos=b(np.round(P/sc*32767).astype('<i2')),nrm=b(np.round(N*127).astype('i1')),col=b(np.clip(np.round(C),0,255).astype('u1')),glow=b(np.round(G*50).astype('u1')),mat=b(MM.astype('u1')),si=b(SI.astype('u1')),sw=b(q.astype('u1')),idx=b(I.astype('<u4')),fdim=list(FA.shape[:2]),fuv=b(np.round(FA.reshape(-1,3)[:,:2]*[1,1]*100000-[0,HY*100000]).astype('<i2')),fpos=b(np.round((F+FN.reshape(-1,3)*.0006)*160000).astype('<i2')),fnrm=b(np.round(FN.reshape(-1,3)*127).astype('i1')))
open('../www/hero-data.js','w').write('// The sculpted hero mesh, packed. Made by hero/sculpt.py.\nexport default '+json.dumps(out)+';\n')
print('vertices',len(P),'triangles',len(I),'height',hi[1])
