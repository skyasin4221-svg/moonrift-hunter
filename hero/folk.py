"""Samurai-era characters built from the same sculpting kit as the hero."""
import re,json,subprocess,sys,os
SRC=open('sculpt.py').read();S=dict(re.findall(r'# ---------- (\w+)[^\n]*\n(.*?)(?=\n# ---------- |\Z)',SRC,re.S));KIT=SRC.split('# ---------- palette')[0]
HAIR=S['hair']
KATANA='''
def katana(blade='#eef4fa',wrap='#2b2430',fit=None,L=.78,sc=1):
    fit=fit or GO;z=np.linspace(.105,.105+L,26);t=(z-.105)/L;cv=.030*t**1.8*sc
    w=np.interp(t,[0,.93,1],[.0165,.0135,.001])*sc;th=.0042*sc
    for sg in(1,-1):
        g=np.stack([np.stack([0*z+sg*th*k,cv+w*u,z],-1) for u,k in((1.0,.55),(.25,1),(-.45,.75),(-1.0,0))]);c=np.stack([np.repeat(hexc('#8b96a8')[None],26,0),np.repeat(hexc('#a9b4c4')[None],26,0),np.repeat(hexc(blade)[None],26,0),np.repeat(hexc('#ffffff')[None],26,0)]);grid(g+[SXR,HYW,0],c,MT,'wpn',flip=sg<0)
    ball((SXR,HYW,.100),(.036*sc,.036*sc,.0055),'#3a3030',MT,'wpn',18,6);tube([(SXR,HYW,.1005),(SXR,HYW,.116)],[.018*sc,.016*sc],fit,MT,'wpn',10,flat=1.2)
    tube([(SXR,HYW,.094),(SXR,HYW,0),(SXR,HYW-.004,-.165)],[.0155*sc,.0135*sc,.0145*sc],wrap,CL,'wpn',10,flat=1.25,steps=12)
    for k in range(9):ball((SXR,HYW,.075-k*.027),(.0165*sc,.0185*sc,.0062),'#e9dcc0' if k%2 else wrap,CL,'wpn',10,5)
    ball((SXR,HYW-.004,-.168),(.016*sc,.0185*sc,.009),fit,MT,'wpn',10,6)
SXR,HYW=-SX_,.87
def scabbard(c='#241a26',L=.80):
    a=np.array([.150,1.035,.115]);d=np.array([.10,-.30,-1.]);d/=np.linalg.norm(d);t=np.linspace(0,1,12);p=a+d*(t*L)[:,None]+np.array([0,.045,0])*(t**2)[:,None];w={'hips':np.full(9*14,1.)};tube(p,np.interp(t,[0,1],[.0175,.013]),c,LE,'hips',8,flat=1.5,up=[0,1,0])
    for q in(3,11):ball(p[q],(.0190,.0245,.010),GO,MT,'hips',10,6)
    ball(p[0],(.0195,.0255,.008),'#7a6238',MT,'hips',12,6);ball(p[0]-d*.007,(.0125,.0175,.004),'#0e0a0c',LE,'hips',10,6)
    tube([p[2],p[2]+[.02,-.04,.0],p[3]+[.012,-.07,0],p[4]+[0,-.02,0]],.006,COR,CL,'hips',6,steps=10)
def pole(L0,L1,c='#4a3426',r=.0125):tube([(SXR,HYW,L0),(SXR,HYW,L1)],[r,r],c,LE,'wpn',8,steps=6)
def yari():
    pole(-.95,.95);z=np.linspace(.95,1.27,10);t=(z-.95)/.32;w=np.interp(t,[0,.2,1],[.010,.022,.001])
    for sg in(1,-1):grid(np.stack([np.stack([SXR+u*w,HYW+0*z+sg*.006*(1-abs(u)),z],-1) for u in(-1,0,1)]),'#e8eef6',MT,'wpn',flip=sg>0)
    ball((SXR,HYW,.95),(.02,.02,.018),GO,MT,'wpn',10,6);tube([(SXR,HYW,.93),(SXR+.02,HYW-.05,.93),(SXR+.01,HYW-.13,.92)],[.012,.022,.004],COR,HR,'wpn',7,steps=8)
def club():
    tube([(SXR,HYW,-.2),(SXR,HYW,.25),(SXR,HYW,1.05)],[.018,.028,.07],'#3a3f48',MT,'wpn',8,steps=14)
    for k in range(6):
        for q in range(4):a=q*np.pi/2+k*.5;r=.045+.0045*k;ball((SXR+np.cos(a)*r,HYW+np.sin(a)*r,.45+k*.1),(.017,.017,.017),'#c9a35a',MT,'wpn',7,5)
def bow():
    y=np.linspace(-1,1,22);p=np.stack([SXR+0*y,HYW+y*.78,.16-.20*np.abs(y)**2.2+.09*np.abs(y)**6],-1);tube(p,np.interp(np.abs(y),[0,1],[.013,.006]),'#5a2f24',LE,'wpn',7,up=[1,0,0]);tube([p[0],p[-1]],.0016,'#efe6d0',CL,'wpn',4,steps=4)
'''
CLOTH='''
def zp(q):return ss(1.02,1.14,q[:,1])
spw=lambda q:{'spine':zp(q),'hips':1-zp(q)}
torso=Prof([tuple([y]+[float(fx(p,q)) for p,q in zip(m,f)]) for y,m,f in[(.86,(.05,.05,.06),(.05,.05,.06)),(.89,(.108,.078,.098),(.114,.076,.102)),(.95,(.128,.088,.108),(.136,.086,.114)),(1.02,(.122,.088,.094),(.116,.080,.094)),(1.09,(.120,.092,.088),(.104,.078,.082)),(1.17,(.134,.104,.090),(.112,.086,.082)),(1.26,(.156,.119,.098),(.130,.116,.088)),(1.34,(.168,.117,.104),(.140,.110,.094)),(1.41,(.158,.096,.100),(.138,.084,.092)),(1.445,(.146,.078,.090),(.124,.068,.082)),(1.475,(.112,.060,.076),(.094,.053,.068)),(1.50,(.070,.050,.064),(.056,.046,.056))]],sq=.93)
def sheet(y0,y1,a0,a1,off,col,mat=CL,w=None,nv=12,nu=24,wave=None,flip=False):
    v,u=np.meshgrid(np.linspace(0,1,nv),np.linspace(0,1,nu),indexing='ij');y=y0+(y1-y0)*v;a=(a0+(a1-a0)*u)*D;o=off+(wave(v,u) if wave else 0);c=col(v,u) if callable(col) else col;grid(torso.pt(y,a,o),c,mat,w or spw,flip=flip)
def vline(y):return np.interp(y,[1.0,1.06,1.20,1.335,1.42,1.47,1.50],[-46,-40,-20,0,27,44,58])
def kimono(c1,c2,inner,band=None):
    yy_,aa_=np.meshgrid(np.linspace(.90,1.50,40),np.linspace(-np.pi,np.pi,57),indexing='ij');fold=.0035*np.sin(aa_*9+yy_*30)*np.exp(-((yy_-1.12)/.06)**2)+.0022*np.sin(aa_*5-yy_*42)*ss(1.42,1.30,yy_);top_=1.50-.085*(1-ss(22,58,np.abs(aa_)/D));grid(torso.pt(.90+(yy_-.90)*(top_-.90)/.60,aa_,.004+fold),lerpc(c2,c1,ss(1.0,1.3,yy_)),CL,spw)
    v,u=np.meshgrid(np.linspace(0,1,16),np.linspace(-1,1,13),indexing='ij');y=1.315+.185*v;h=np.maximum(vline(y)+3,.5);cl=.0022*ga(np.abs(u*h)-8,24,8)*ga(y,1.462,.012)-.0025*ga(u*h,0,6)*ga(y,1.47,.014);kn=ss(.62,1,v)[...,None];grid(torso.pt(y,u*h*D,.0085+KO+cl)*(1-kn)+neck.pt(1.512+0*y,u*h*D,.0003)*kn,SKIN,SK,spw)
    for s,off in((-1,.0100),(1,.0165)):       # left side over right
        if s>0:v,u=np.meshgrid(np.linspace(0,1,14),np.linspace(0,1,12),indexing='ij');y=1.03+.345*v;a0=np.maximum(vline(y),-vline(y)*0+vline(y));grid(torso.pt(y,(a0+(78-a0)*u)*D,.0125+KO*1.4-.0085*ss(.55,1,u)-.004*ss(.86,1,v)),lerpc(c2,c1,ss(1.0,1.3,y)),CL,spw)
        for w0,w1,o,cc,y0 in((-10,0,off-.0012,inner,1.325 if s>0 else 1.24),(-3.5,9.5,off,band or c2,1.03 if s>0 else 1.22)):
            v,u=np.meshgrid(np.linspace(0,1,30),np.linspace(0,1,5),indexing='ij');y=y0+(1.499-y0)*v;a=s*(vline(y)+w0+(w1-w0)*u);t=4*u*(1-u);grid(torso.pt(y,a*D,o+KO*1.4-.004+.0045*t),cc,CL,spw,flip=s<0)
    def nc(v,u,off):
        # a soft roll round the nape that runs into the lapels, close against the neck
        a=(52+256*u)*D;c=np.cos(a);t=np.sin(np.pi*u)**.6;r=np.array([nk(.070,.057),nk(.060,.052)]);k=nk(.013,.011)*v;return np.stack([np.sin(a)*(r[0]-k+off),1.478+(.008+.030*t)*v+.008*t,-.014+c*(r[1]-k*.7+off)],-1)
    shell(nc,5,27,band or c2,CL,'spine',.004,inner=band or c2,flip=False)
def obi(c1,c2,cord,y0=1.0,h=.066,knot=True):
    hw=lambda q:{'hips':np.full(len(q),.75),'spine':np.full(len(q),.25)};v,u=np.meshgrid(np.linspace(0,1,11),np.linspace(-np.pi,np.pi,49),indexing='ij');grid(torso.pt(y0+h*v,u,.024+.005*np.sin(v*np.pi)+.003*np.sin(v*np.pi*3)),lerpc(c1,c2,.5+.5*np.sin(v*np.pi*3+u*2)),CL,hw);a=np.linspace(-np.pi,np.pi,46);tube(torso.pt(y0+h*.5,a,.031),.0042,cord,CL,hw,6,closed=True)
def tails(c1,c2,tip):
    K=torso.pt(1.03,40*D,.034);ball(K,(.024,.020,.015),c2,CL,'hips',12,8)
    for x,l,r in((-.010,.26,.0),(.018,.33,.10)):
        v,u=np.meshgrid(np.linspace(0,1,14),np.linspace(-1,1,7),indexing='ij');wd=.016+.024*v;g=np.stack([K[0]+x+r*v*.5+u*wd*.8,K[1]-.01-l*v,K[2]+.004+.075*v-u*wd*.4+.006*np.sin(u*6+v*5)*v],-1);w=lambda q:{'hips':1-(1-ss(.75,1.0,q[:,1]))*.8,'thighL':(1-ss(.75,1.0,q[:,1]))*.8};c=lerpc(c1,c2,.5+.5*np.sin(u*6));c[v>.88]=hexc(tip);grid(g,c,CL,w,flip=True);grid(g-[.002,0,.005],c1,CL,w)
def legw(S):return lambda q:(lambda h,k:{'hips':h,'thigh'+S:(1-h)*k,'shin'+S:(1-h)*(1-k)})(ss(.86,1.0,q[:,1])*.9,ss(.38,.60,q[:,1]))
def hakama(c1,c2,hem=.17,wide=1.,trim=None):
    v,u=np.meshgrid(np.linspace(0,1,8),np.linspace(-np.pi,np.pi,49),indexing='ij');grid(torso.pt(.885+.15*v,u,.011),c1,CL,lambda q:(lambda k,L:{'hips':1-k,'thighL':k*L,'thighR':k*(1-L)})((1-ss(.88,1.0,q[:,1]))*.5,ss(-.05,.05,q[:,0])))
    for s,S in((1,'L'),(-1,'R')):
        pr=PF([(hem,.128*wide,.135*wide,.150*wide),(.40,.112*wide,.118*wide,.128*wide),(.62,.099*(.5+.5*wide),.104,.114),(.80,.092,.096,.110),(.94,.083,.094,.108),(1.03,.064,.092,.098)],cx=lambda y,s=s:s*(.071+.052*wide*np.clip((1.0-y)/.85,0,1)))
        def f(v,u,off):y=hem+(1.03-hem)*v;a=(u*2-1)*np.pi;return pr.pt(y,a,off+(1-v*.8)*.0085*np.sign(np.sin(a*8))*np.abs(np.sin(a*8))**.6)
        shell(f,24,65,lambda v,u:lerpc(c2,c1,ss(0,.6,v)*.8+.2*(np.sin((u*2-1)*np.pi*8)>0)),CL,legw(S),.030 if hem<.35 else .048,inner=c2,lip=.10)
        if 1:u=np.linspace(0,1,66);tube(f(0*u,u,.002),.0045,trim or c2,CL,legw(S),6,closed=True)
def feet(sock,sole,strap):
    for s,S in((1,'L'),(-1,'R')):
        lw='shin'+S;cx=s*.0965;v,a=np.meshgrid(np.linspace(.05,.42,12),np.linspace(-np.pi,np.pi,21),indexing='ij');sh=Prof([(.05,.040,.049,.046),(.12,.037,.043,.044),(.24,.047,.046,.060),(.33,.054,.050,.070),(.42,.054,.056,.060)],cx=cx,cz=-.004);grid(sh.pt(v,a),sock,CL,lw)
        zs=np.linspace(-.058,.172,20);hw_=PC([-.058,-.045,-.01,.04,.085,.13,.160,.172],[.014,.035,.042,.040,.047,.047,.034,.012])(zs);tp=PC([-.058,-.04,0,.045,.085,.13,.160,.172],[.055,.088,.100,.082,.056,.043,.036,.028])(zs);a=np.linspace(0,2*np.pi,21);c=cx+s*.010*ss(0,.12,zs);g=np.stack([c[:,None]+hw_[:,None]*np.cos(a),np.maximum(.020,.020+(tp[:,None]-.020)*np.sin(a)),np.repeat(zs[:,None],21,1)],-1);grid(np.concatenate([g[:1]*0+g[:1].mean(1,keepdims=True),g,g[-1:]*0+g[-1:].mean(1,keepdims=True)]),sock,CL,lw)
        ol=np.stack([np.r_[c+hw_*1.1,(c-hw_*1.1)[::-1],c[0]+hw_[0]*1.1],np.r_[zs,zs[::-1],zs[0]]*1.03],-1);g=np.stack([np.c_[ol[:,0],0*ol[:,0]+y,ol[:,1]] for y in(0,.024)]);m=g.mean(1,keepdims=True);grid(np.concatenate([np.repeat(m[:1],len(ol),1),g,np.repeat(m[1:],len(ol),1)]),sole,CL,lw)
        for k in(-1,1):tube([(c[14],.052,.112),(cx+k*.035,.062,.05),(cx+k*.036,.045,-.005)],.0055,strap,CL,lw,6,steps=8)
SX=SX_
def armw(S,lo=1.115,hi=1.205):return lambda q:(lambda t,k:{'spine':t,'arm'+S:(1-t)*k,'fore'+S:(1-t)*(1-k)})(np.clip(ss(1.40,1.50,q[:,1])*.45+ss(.150,.105,np.abs(q[:,0]))*.5,0,1),ss(lo,hi,q[:,1]))
def PF(rows,**k):return Prof([rows[0]]+[r for r in rows[1:] if r[0]>rows[0][0]+.03],**k)
def shx(y,s):return s*(SX+.002-fx(.075,.082)*np.clip((y-1.385)/.095,0,1)**1.5)
def sleeves(c1,c2,wide=True,y1=1.02,trim=None):
    top=[(1.32,.058,.064,.064),(1.385,.0560,.063,.063),(1.43,.0495,.058,.059),(1.456,.041,.050,.051),(1.474,.032,.040,.041),(1.485,.012,.018,.018),(1.488,.0005,.0005,.0005)];top=[(y,a*fx(1,.88),b_*fx(1,.9),c*fx(1,.9)) for y,a,b_,c in top]
    lo_=[(y1,.070,.076,.128),(1.10,.063,.069,.100),(1.20,.057,.063,.074)] if wide else [(y1,.043,.046,.045),(1.08,.046,.049,.049),(1.16,.049,.053,.055),(1.25,.054,.059,.059)]
    for s,S in((1,'L'),(-1,'R')):
        pr=PF(lo_+top,cx=lambda y,s=s:shx(y,s))
        def f(v,u,off):y=y1+(1.4878-y1)*v**.9;a=(u*2-1)*np.pi;return pr.pt(y,a,off+.0045*np.sin(y*78+np.sin(a+.6)*2.6)*np.exp(-((y-1.17)/.07)**2)+.002*np.sin(y*50+a*3)*ss(1.44,1.36,y)+(1-v)*.005*np.sin(a*5+1)*wide)
        shell(f,34,35,lambda v,u:lerpc(c2,c1,ss(0,.7,v)),CL,armw(S),.010,inner=c2,lip=.30)
        if trim:u=np.linspace(0,1,40);tube(f(0*u+.012,u,.002),.0040,trim,CL,armw(S),6,closed=True)
def forearms(c,mat=SK,plate=None,lace=None):
    for s,S in((1,'L'),(-1,'R')):
        pr=Prof([(.885,.027,.031,.030),(.95,.029,.032,.032),(1.05,.036,.039,.040),(1.14,.040,.043,.044),(1.24,.041,.045,.046)],cx=s*SX);v,a=np.meshgrid(np.linspace(.885,1.24,15),np.linspace(-np.pi,np.pi,21),indexing='ij');grid(pr.pt(v,a),c,mat,armw(S))
        if plate:
            for k in range(-2,3):
                b=(90*s+k*30)*D;v,u=np.meshgrid(np.linspace(.915,1.10,8),np.linspace(-1,1,5),indexing='ij');grid(pr.pt(v,b+u*13*D,.006+.004*(1-u*u)),plate,MT,'fore'+S)
            for y in(.93,1.0,1.075):a=np.linspace(-np.pi,np.pi,26);tube(pr.pt(y,a,.009),.0038,lace,CL,'fore'+S,6,closed=True)
def hands(glv,mat,knuck=None):
    exec(HANDS.replace('HAND_MAT',str(mat)).replace(',MT,',',%d,'%(3 if knuck else mat)),{**globals(),'glv':glv,'GK':knuck or glv})
def lamella(fn,rows,cols,c,lace,edge,w,flip=False,back=None,tie=True):
    """fn(v,u,off)->points, v down the panel. Each row overlaps the next and is laced with flat cords."""
    u0=np.linspace(0,1,cols*2+1);uu=np.sort(np.r_[u0[::2],u0[1::2]-.24/cols,u0[1::2]+.24/cols]);dk=lerpc(c,'#0c0c12',.45);light=lerpc(c,'#ffffff',.16)
    seam=np.isin(uu,u0[::2])
    for r in range(rows):
        vv=np.array([0,.16,.55,.92,1.10])/rows+r/rows;of=np.array([.0,.0042,.0062,.0078,.0052]);v,u=np.meshgrid(np.minimum(vv,1),uu,indexing='ij');o=of[:,None]-.0022*seam[None]*(of[:,None]>.001);col=lerpc(c,'#0c0c12',.42*seam[None]+0*v);col[3]=light;col[0]=dk;col[4]=dk;grid(fn(v,u,o),col,LE,w,flip=flip)
        if tie:
            for k in range(cols):v,u=np.meshgrid((r+np.array([.10,.50,.80]))/rows,(k+.5)/cols+np.array([-.10,.10])/cols,indexing='ij');grid(fn(v,u,np.array([.0062,.0088,.0094])[:,None]+0*u),lerpc(lace,c,np.full((3,2),.30)),CL,w,flip=flip)
    if back:v,u=np.meshgrid(np.linspace(0,1,4),np.linspace(0,1,9),indexing='ij');grid(fn(v,u,0*v-.004),back,LE,w,flip=not flip)
    u=np.linspace(0,1,max(12,cols*2));tube(fn(0*u+.0,u,.004),.0050,edge,MT,w,6);tube(fn(0*u+1.,u,.004),.0042,edge,MT,w,6)
def cuirass(c,lace,edge,y0=1.075,y1=1.385,rows=6,cols=26,straps=True):
    lamella(lambda v,u,off:torso.pt(y1-(y1-y0)*v,(u*2-1)*np.pi,.019+.004*np.sin(v*np.pi)+off),rows,cols,c,lace,edge,spw,flip=True)
    if straps:
        for s in(-1,1):p=np.array([torso.pt(y1-.01,s*36*D,.024),torso.pt(1.42,s*46*D,.022),torso.pt(1.462,s*62*D,.020),torso.pt(1.474,s*92*D,.018),torso.pt(1.45,s*130*D,.021),torso.pt(y1-.01,s*146*D,.024)]);tube(p,.019,c,LE,'spine',8,flat=.32,steps=18,up=np.array([0,1,0]) if 0 else [0,0,1]);ball(torso.pt(y1+.004,s*37*D,.032),(.008,.008,.006),edge,MT,'spine',10,6)
def plates(c,lace,edge,y0=.80,n=7,rows=4,cols=4,rear=True):
    for k in range(n):
        a0=(k+.5)/n*360-180
        if abs(abs(a0)-90)<14 or(not rear and abs(a0)>100):continue
        s='L' if a0>0 else 'R';fr=abs(a0)<90;w=lambda q,s=s,fr=fr:{'hips':1-(1-ss(.90,1.045,q[:,1]))*.96,('thigh' if fr else 'coat')+s:(1-ss(.90,1.045,q[:,1]))*.96}
        def fn(v,u,off,a0=a0):g=torso.pt(1.03+0*v,(a0+(u*2-1)*(360/n/2-2.0))*D,.030+.072*v**.8+off);g[...,1]=1.045-(1.045-y0)*v;return g
        lamella(fn,rows,cols,c,lace,edge,w,flip=True,back='#1a1a20')
def sode(c,lace,edge,sides=(1,-1),rows=5,w_=.070,h_=.19,out=0,cols=6):
    for s in sides:
        S='L' if s>0 else 'R';w=lambda q,S=S:{'arm'+S:np.full(len(q),.75),'spine':np.full(len(q),.25)}
        def fn(v,u,off,s=s):U=u*2-1;x=SX-.030+out+.078*np.sin(np.minimum(v*2.0+.10,1)*np.pi/2)+.020*v-.026*U*U+off*(1-.4*v);y=1.480-h_*v**1.15-.014*(1-v)*U*U+off*.6;return np.stack([s*x,y,U*(w_+.006*v)-.003],-1)
        lamella(fn,rows,cols,c,lace,edge,w,flip=s<0,back='#1a1a20')
def shins(c,edge,cord):
    for s,S in((1,'L'),(-1,'R')):
        sh=Prof([(.10,.041,.047,.048),(.24,.053,.052,.066),(.33,.060,.057,.076),(.42,.061,.064,.068),(.47,.060,.068,.062)],cx=s*.0965,cz=-.004)
        for k in(-2,-1,0,1,2):v,u=np.meshgrid(np.linspace(0,1,10),np.linspace(-1,1,5),indexing='ij');y=.115+.315*v+(.045 if k==0 else .012)*v*(1-u*u*.6);grid(sh.pt(y,(k*34+u*16.2)*D,.006+.0045*(1-u*u)+.004*(k==0)),lerpc(c,'#ffffff',.10*(1-u*u)),LE,'shin'+S)
        for y in(.15,.27,.39):a=np.linspace(-np.pi,np.pi,30);tube(sh.pt(y,a,.0105),.0042,cord,CL,'shin'+S,6,closed=True)
        a=np.linspace(-85,85,20)*D;tube(sh.pt(.432+.04*np.cos(a)**4,a,.010),.0045,edge,MT,'shin'+S,6)
def wraps(c,c2):
    for s,S in((1,'L'),(-1,'R')):
        sh=Prof([(.06,.039,.046,.046),(.12,.038,.044,.046),(.24,.050,.049,.064),(.33,.057,.053,.074),(.42,.057,.059,.064),(.47,.058,.062,.060)],cx=s*.0965,cz=-.004);v,a=np.meshgrid(np.linspace(.07,.46,40),np.linspace(-np.pi,np.pi,23),indexing='ij');q=(v*26+a/6.283*1.)%1;grid(sh.pt(v,a,.004+.0045*q),lerpc(c2,c,ss(.05,.5,q)),CL,'shin'+S)
def surcoat(c1,c2,trim,hem=.52,lin=None):   # sleeveless war coat, open at the front, split behind
    pr=Prof([(.45,.225,.150,.265),(.62,.200,.140,.225),(.80,.180,.126,.180),(.95,.166,.118,.154),(1.05,.156,.112,.142),(1.17,.166,.122,.142),(1.30,.190,.130,.148),(1.40,.186,.118,.138),(1.445,.162,.098,.118),(1.478,.122,.076,.096),(1.50,.086,.064,.078)],sq=.93)
    def w(q):
        x,y,z=q.T;sp=ss(1.0,1.12,y);k=(1-ss(.60,1.0,y))*.92;L=ss(-.04,.04,x);return{'spine':sp,'hips':(1-sp)*(1-k),'coatL':(1-sp)*k*L,'coatR':(1-sp)*k*(1-L)}
    for s in(-1,1):
        def f(v,u,off,s=s):
            y=hem+(1.50-hem)*v;g0=np.interp(y,[.45,.95,1.05,1.20,1.36,1.43,1.50],[96,88,84,78,64,52,44]);g1=180-np.interp(y,[.45,.90,.98,1.5],[7,1.5,0,0]);a=g0+(g1-g0)*u;fold=(1-ss(.55,1.02,y))*.013*np.sin(u*np.pi*4.5+.5);p=pr.pt(y,a*D,off+fold);arm=ss(1.16,1.22,y)*(1-ss(1.40,1.45,y))*ga(a,90,24);p[...,0]-=arm*.0;p[...,0]*=s;return p
        shell(f,44,24,lambda v,u:lerpc(c2,c1,ss(0,.5,v)),CL,w,.006,inner=lin or c2,flip=s<0)
        v=np.linspace(0,1,50);tube(f(v,0*v,.002),.0055,trim,CL,w,6);u=np.linspace(0,1,26);tube(f(0*u,u,.002),.0055,trim,CL,w,6)
        v2,u2=np.meshgrid(np.linspace(.045,.075,3),np.linspace(0,1,24),indexing='ij');grid(f(v2,u2,.0035),trim,CL,w,flip=s<0)
def browband(c,plate,edge):
    a=np.linspace(-np.pi,np.pi,49);el_=lambda a:15+8.5*np.cos(a);e=el_(a)
    v,A_=np.meshgrid(np.linspace(-1,1,5),a,indexing='ij');grid(scalp(A_/D,el_(A_)*1.25+v*5.0,.0105-.002*v*v)+[0,HY,0],c,CL,'head',flip=False)
    v,A_=np.meshgrid(np.linspace(-1,1,7),np.linspace(-34,34,15)*D,indexing='ij');grid(scalp(A_/D,el_(A_)*1.25+v*5.6,.0150-.0025*v*v)+[0,HY,0],plate,MT,'head');A_=np.linspace(-34,34,16)*D
    for q in(-1,1):tube(scalp(A_/D,el_(A_)*1.25+q*5.6,.0135+0*A_)+[0,HY,0],.0026,edge,MT,'head',6)
def scarf(c1,c2,l=.5):   # a worn travelling scarf
    a=np.linspace(-np.pi,np.pi,40)
    for k,(r,y,t) in enumerate([(.088,1.500,.022),(.079,1.523,.019)]):p=np.stack([np.sin(a)*(r+.003*np.sin(a*3+k)),y-.022*np.cos(a)*(k==0)-.012*np.cos(a)+.004*np.sin(a*4+k*2),-.010+np.cos(a)*(r*.90)],-1);tube(p,t*(1+.12*np.sin(a*5+k)),None,CL,'spine',9,flat=.62,closed=True,up=[0,0,1] if 0 else None,colf=lambda q:lerpc(c2,c1,.5+.5*np.sin(q*37)))
    rw=lambda q:(lambda k:{'spine':ss(-.16,-.085,q[:,2])*.7,'scarf1':(1-ss(-.16,-.085,q[:,2])*.7)*k,'scarf2':(1-ss(-.16,-.085,q[:,2])*.7)*(1-k)})(ss(-.60,-.42,q[:,2]))
    for s,L in((1,l),(-1,l*.7)):
        v,u=np.meshgrid(np.linspace(0,1,22),np.linspace(-1,1,8),indexing='ij');g=np.stack([s*(.02+.045*v)+u*(.020+.034*v**.7),1.500-.05*v+.012*np.sin(v*9+s)+.006*np.sin(u*5+v*4),-.085-L*v-.012*np.abs(np.sin(u*9))*(v>.97)],-1);c=lerpc(c1,c2,.5+.5*np.cos(u*5));c[(v>.86)&(v<.91)]=hexc(c2);grid(g,c,CL,rw);grid(g-[0,.010,0],c2,CL,rw,flip=True)
def beads(c,n=17):
    for i in range(n):t=i/(n-1)*2-1;ball(torso.pt(1.285+.20*abs(t)**1.5,t*50*D,.036),(.0125,.0125,.0125),c,LE,'spine',8,6)
def kasa(c1,c2,r=.29,h=.13,y=.215,flat=1.0,mat=CL,tilt=-.08):
    v,a=np.meshgrid(np.linspace(0,1,14),np.linspace(-np.pi,np.pi,57),indexing='ij');R_=r*v;yy=h*(1-v**flat)+.0035*np.sin(a*28)*v*(mat==CL)+.004*np.sin(v*40)*(mat==CL);g=np.stack([R_*np.sin(a),HY+y+yy+R_*np.cos(a)*tilt,-.012+R_*np.cos(a)],-1);grid(g,lerpc(c2,c1,.5+.5*np.sin(a*28)),mat,'head',flip=True);grid(g-[0,.008,0],c2,mat,'head');tube(g[-1]-[0,.004,0],.006,c2,mat,'head',6,closed=True)
    for s in(-1,1):tube([(s*.11,HY+.22,0),(s*.082,HY+.10,.018),(s*.03,HY+.003,.045),(0,HY-.012,.05)],.0036,COR,CL,'head',6,steps=14)
def topknot(c,c2,back=True,w=.0135):
    under(c2);comball(180,66,w,34,.007,l1=.008,col=(c2,c,c2));K=np.array([0,HY+.246,-.052])
    tube([K+[0,-.004,-.006],K+[0,.020,-.016],K+[0,.032,-.036],K+[0,.026,-.062],K+[0,.010,-.078]],[.013,.016,.0165,.013,.003],None,HR,'head',9,steps=14,colf=hcol((c2,c,c)));tube([K+[0,-.002,-.004],K+[0,.010,-.012]],[.0165,.0165],COR,CL,'head',10)
    for s in(-1,1):lock([(s*73,6,.003),(s*76,-7,.009),(s*76,-24,.007)],.0075,col=(c2,c,c2))
def bun(c,c2,pin):
    under(c2,e_=1);comball(180,28,.0165,36,.015,l1=.012,col=(c2,c,c2));K=np.array([0,HY+.176,-.128]);ball(K,(.050,.044,.036),c2,HR,'head',16,12)
    for i in range(9):a=i/9*np.pi;s=np.linspace(0,2*np.pi,22);R=np.stack([np.sin(s)*.047*np.cos(a),np.cos(s)*.043,np.sin(s)*.047*np.sin(a)*.8],-1);tube(K+R,.0095,None,HR,'head',6,flat=.6,closed=True,up=np.array(R/np.linalg.norm(R,axis=1,keepdims=True)),colf=hcol((c2,c,c),j(1)))
    tube([K+[-.085,.020,-.008],K+[.090,.010,-.014]],.0032,pin,MT,'head',6,steps=4);ball(K+[.094,.010,-.014],(.0095,.0095,.0095),COR,LE,'head',8,6)
    for s in(-1,1):lock([(s*22,40,.004),(s*42,41,.016),(s*60,22,.018),(s*68,-4,.012),(s*68,-32,.010)],.0085,col=(c2,c,c2))
def shaven(c):
    v,az=np.meshgrid(np.linspace(0,1,20),np.linspace(-180,180,61),indexing='ij');lim=hline(az)+4;e2=lim+(90-lim)*v;k=ss(0,.18,v);grid(scalp(az,e2,.0012+0*az)+[0,HY,0],mixc(np.tile(hexc(SKIN),k.shape+(1,)),c,k*.5),SK,'head')
def oni(c,c2,horn,eye):
    v,a=np.meshgrid(np.linspace(.004,.196,30),np.linspace(-1.35,1.35,37),indexing='ij');h=headpt(v,a);n=h-np.array([0,.125,-.03]);n/=np.linalg.norm(n,axis=-1,keepdims=True);x=np.abs(h[...,0]);o=.010+.010*np.exp(-((v-.142)/.010)**2)*(x<.07)+.007*np.exp(-((x-.045)/.018)**2-((v-.072)/.014)**2)+.007*np.exp(-((v-.046)/.018)**2-(x/.035)**2);dark=(((x-.040)/.023)**2+((v-.112-.12*(x-.04))/.0105)**2<1)|(((h[...,0])/.034)**2+((v-.044)/.0085)**2<1);o=np.where(dark,.003,o);g=h+n*o[...,None];cc=lerpc(c,c2,np.clip(np.exp(-((v-.142)/.008)**2)+np.exp(-((v-.025)/.012)**2),0,1));cc[dark]=hexc('#140c12');grid(g+[0,HY,0],cc,CL,'head')
    for s in(-1,1):
        ball((s*.040,HY+.112,.083),(.0085,.0055,.004),eye,MT,'head',8,6,glow=3)
        tube([(s*.050,HY+.178,.075),(s*.075,HY+.215,.088),(s*.085,HY+.265,.070),(s*.078,HY+.305,.040)],[.016,.013,.008,.001],horn,MT,'head',8,steps=12)
        for k in(.012,.024):tube([(s*k,HY+.052,.099),(s*k,HY+.036,.103)],[.0045,.0005],'#fff4dc',MT,'head',6,steps=4)
def apron(c):
    v,u=np.meshgrid(np.linspace(0,1,18),np.linspace(-1,1,17),indexing='ij');y=1.36-.80*v;g=torso.pt(np.clip(y,.95,1.4),u*(24+22*ss(0,.4,v))*D,.030);g[...,1]=y;g[...,2]+=np.clip(.95-y,0,1)*.10;w=lambda q:(lambda t,k:{'spine':t,'hips':(1-t)*(1-k),'thighL':(1-t)*k*.5,'thighR':(1-t)*k*.5})(ss(1.02,1.14,q[:,1]),(1-ss(.6,.95,q[:,1]))*.8);grid(g,c,LE,w,flip=True);grid(g-[0,0,.004],c,LE,w)
def skirt(c1,c2,hem,trim):   # straight kimono skirt
    pr=PF([(hem,.150,.150,.150),(.5,.148,.138,.150),(.8,.148,.114,.140),(.95,.140,.100,.122),(1.03,.120,.086,.098)]);wf=lambda q:(lambda k,L:{'hips':1-k,'thighL':k*L*.6,'thighR':k*(1-L)*.6,'shinL':k*L*.4*(q[:,1]<.5),'shinR':k*(1-L)*.4*(q[:,1]<.5)})((1-ss(.45,.95,q[:,1]))*.95,ss(-.08,.08,q[:,0]))
    def f(v,u,off):y=hem+(1.03-hem)*v;a=(u*2-1)*np.pi;return pr.pt(y,a,off+(1-v)*.007*np.sin(a*6)+.010*(a>-.5)*(a<2)*(1-v*.4))
    shell(f,28,57,lambda v,u:lerpc(c2,c1,ss(.0,.6,v)),CL,wf,.026,inner=c2,lip=.07);u=np.linspace(0,1,58);tube(f(0*u+.01,u,.002),.005,trim,CL,wf,6,closed=True)
'''
arms=S['arms'];i=arms.index("    glv='#2a2530'");j=arms.index('# layered shoulder guard')
HANDS="for s,S in((1,'L'),(-1,'R')):\n"+arms[i:j].replace("glv='#2a2530';",'').replace(',LE,',',HAND_MAT,').replace('GO if i<3 else glv','GK').replace("v,a=np.meshgrid(np.linspace(.872,.94,8)","v,a=np.meshgrid(np.linspace(.872,.90,5)")
RIB=arms[arms.index('# ribbons behind the collar'):]
RIBBON='def ribbon(CA,CB,CT,LEN):\n'+'\n'.join('    '+l for l in RIB.replace(".98 if s>0 else .84","LEN if s>0 else LEN*.84").replace("'#d83a22'","CA").replace("'#a3281a'","CA").replace("COR","CB").replace("=hexc(GO)","=hexc(CT)").split('\n'))+'\n'
PACK=S['pack'] if 'pack' in S else SRC.split('# ---------- pack')[1]
BEARD='''
def fullbeard(c,c2):   # one trimmed, solid shape from ear to ear, with a moustache joined to it
    v,a=np.meshgrid(np.linspace(0,1,22),np.linspace(-1.42,1.42,49),indexing='ij');A=np.abs(a);top=np.interp(A,[0,.22,.32,.42,.62,1.0,1.3,1.42],[.0465,.0475,.056,.0665,.066,.080,.104,.112]);bot=np.interp(A,[0,.5,1.0,1.42],[-.016,-.008,.014,.050])
    y=bot+(top-bot)*v;p=headpt(np.maximum(y,.004),a);n=p-np.array([0,.055,.0]);n[...,1]*=.4;n/=np.linalg.norm(n,axis=-1,keepdims=True);body=np.sin(np.pi*np.clip(v*.93+.07,0,1))**.55;st=.0010*np.sin(a*41+v*5)+.0007*np.sin(a*83-v*9);o=-.0022+(.0125-.0050*ss(.5,1.3,A))*body+st*body
    p=p+n*o[...,None];p[...,1]=np.where(y<.004,y,p[...,1]);p[...,2]-=np.clip(.004-y,0,1)*.55;grid(p+[0,HY,0],lerpc(c2,c,np.clip(.45+.45*np.sin(a*41+v*5)*.5+.35*v,0,1)),HR,'head')
    v,u=np.meshgrid(np.linspace(0,1,8),np.linspace(-1,1,31),indexing='ij');X=u*.0295;U=np.abs(u);yc=.0735-.0095*U**1.8;hh=(.0052-.0012*U)*(1-.35*np.exp(-(u/.07)**2));y=yc+(v*2-1)*hh;p=headpt(y,np.arcsin(np.clip(X/hw(y),-1,1)));o=-.0010+.0062*np.sin(np.pi*v)**.6*(1-.45*np.exp(-(u/.06)**2))+.0005*np.sin(u*46+v*3);p[...,2]+=o;grid(p+[0,HY,0],lerpc(c2,c,.5+.3*np.sin(u*46+v*3)),HR,'head')
def beard(c,c2,l=.15,w=.0062,n=30,mus=True,brow=True):
    rg=np.random.default_rng(2)
    for L in range(3):
        for i in range(n):
            t=(i+.5)/n*2-1;az=t*1.12;y0=.018+.020*L+.020*abs(t)**1.5*(L>0)+(rg.uniform(-.011,.009) if l<.1 else 0);q=headpt(np.array(y0),np.array(az));s=np.linspace(0,1,10);ln=l*(1-.80*abs(t)**1.3)*(1-.16*L)*rg.uniform(.85,1.1);p=np.stack([q[0]*(1-.62*s*(1-abs(t)*.3))+rg.uniform(-.006,.006)*s,HY+q[1]-ln*s-.004*s,q[2]+.004+.018*np.sin(s*2.4)*(1-abs(t))-.012*s*abs(t)],-1);tube(p,w*np.interp(s,[0,.25,1],[.55,1,0]),None,HR,'head',5,flat=.7,up=[0,0,1],colf=hcol((c2,c,c),rg.uniform(-1,1)))
    if mus:
        for s_ in(-1,1):
            for k in range(6):
                s=np.linspace(0,1,12);x=.003+.0035*k+.036*s;y=.0765-.0015*k-.010*s-(.052-.004*k)*s**2.6;a_=np.arcsin(np.clip(x/hw(y),0,1));q=headpt(y,a_);p=np.stack([s_*x,HY+y,q[:,2]*(1-ss(.5,1,s))+(q[5,2]+.004)*ss(.5,1,s)+.0035],-1);tube(p,.0040*np.interp(s,[0,.3,1],[.7,1,0]),None,HR,'head',5,flat=.7,up=[0,0,1],colf=hcol((c2,c,c),rg.uniform(-1,1)))
    if brow:
        for s_ in(-1,1):
            for k in range(11):
                t=k/10;x=.013+.035*t;y=.1395+.0045*np.sin(t*2.6);a_=np.arcsin(np.clip(x/hw(y),0,1));q=headpt(np.array(y),np.array(a_));s=np.linspace(0,1,6);p=np.stack([s_*(x+.013*s+.004*t*s),HY+y+.003*s*(1-t)-.010*s*t*t,q[2]+.0015+.0035*np.sin(s*2.6)-.004*s*t],-1);tube(p,.0024*np.interp(s,[0,.3,1],[.8,1,0]),None,HR,'head',5,colf=hcol((c2,c,c),rg.uniform(-1,1)))
'''
def dress(k):return dict(k)
M_=dict(HERO=1)
V={
'he1':(dict(M_,SKIN='#d9a883',SEX='m',DYE=[('#7f8873','#59624f')]),"""
kimono('#7f8873','#59624f','#d6c8a8',band='#8f7f5c');sleeves('#7f8873','#59624f',True,1.09);forearms('#b3a27c',CL);hands(SKIN,SK);hakama('#5c5148','#423a34',.40,.72);wraps('#b8a884','#83745a');feet('#a08c68','#9a7a48','#5e4a30');obi('#5a4636','#75604a','#a08a60')
def patch(y,a,c):v,u=np.meshgrid(np.linspace(-1,1,5),np.linspace(-1,1,5),indexing='ij');grid(torso.pt(y+v*.032,(a+u*13+v*3)*D,.0125),c,CL,spw)
patch(1.19,-38,'#6c5f4c');patch(1.30,150,'#8a7a58')
scarf('#a8543a','#7c3a2a',.42);scabbard('#3a2c28',.74);katana('#cfd6dc','#4a3a34','#8a7a5a')
"""),
'he2':(dict(M_,SKIN='#d9a883',SEX='m',DYE=[('#2f6270','#1e424e'),('#35505c','#35505c')]),"""
kimono('#2f6270','#1e424e','#e6d8bc',band='#d2c19c');sleeves('#2f6270','#1e424e',True,1.06,trim='#c0a468');forearms('#2c2a30',CL,plate='#4a5a60',lace='#b0432c');hands('#4a342a',LE);hakama('#4a4a54','#32323b',.24,.90);feet('#d8cbb0','#9a7a48','#a8442c');obi('#8e3524','#b5492f','#c8a860');tails('#8e3524','#b5492f','#c8a860')
cuirass('#5a3e2e','#c9b083','#8f7440',1.085,1.27,3,22,straps=True);sode('#35505c','#d8c8a0','#a88a4c',(1,),4,.064,.15);scabbard();katana();ribbon('#8c3222','#a8432e','#b89858',.50)
"""),
'she1':(dict(M_,SKIN='#ecc3a4',SEX='f',HB='#46302a',HS='#241817',HT='#5e4238',DYE=[('#a8707e','#7c4c5a')]),"""
kimono('#a8707e','#7c4c5a','#efe2d0',band='#e2cfb4');sleeves('#a8707e','#7c4c5a',True,1.06,trim='#d6bd90');forearms('#cdb894',CL);hands(SKIN,SK);hakama('#564e5e','#3a3442',.36,.76);wraps('#d2c2a0','#9a8868');feet('#d2c2a0','#9a7a48','#8a4450');obi('#c09a5c','#dcbc80','#8a4450');tails('#c09a5c','#dcbc80','#8a4450');scabbard('#4a2c38',.74);katana('#dfe4ea','#7c4c5a','#c0a060')
"""),
'she3':(dict(M_,SKIN='#ecc3a4',SEX='f',HB='#46302a',HS='#241817',HT='#5e4238',DYE=[('#7a3350','#4e2036'),('#5a2a44','#5a2a44'),('#6a2c48','#401a2e')]),"""
kimono('#7a3350','#4e2036','#f4e4d2',band='#ecd6b4');sleeves('#7a3350','#4e2036',True,1.07,trim='#d0a24c');forearms('#2e2430',CL,plate='#6c5a62',lace='#d0a24c');hands('#3a2a2c',LE,GO);hakama('#4c4052','#332a3a',.42,.80);feet('#4a3a3c','#9a7a48','#d0a24c');shins('#5a2a44','#d0a24c','#e8d8bc');obi('#c08c3c','#e2b860','#7a3350');tails('#c08c3c','#e2b860','#7a3350')
cuirass('#5a2a44','#c8a060','#d0a24c',1.09,1.315,5,22);plates('#5a2a44','#c8a060','#d0a24c',.84,7,4,4,False);sode('#5a2a44','#cdb48c','#d0a24c',(1,-1),4,.060,.15);surcoat('#6a2c48','#401a2e','#d0a24c',.50,'#8a5a48');scabbard('#4a1c30');katana();ribbon('#c4b08c','#e0d0ae','#b08a3e',.62)
"""),
'master':(dict(SCALP='#75706f',SKIN='#cf9c78',SEX='o'),"""
topknot('#aaa5a2','#75706f');beard('#b9b4b0','#858080',.17);kimono('#66707a','#474f5a','#e8dcc4',band='#39404a');sleeves('#56606c','#3c444e',True,1.0,trim='#a08a60');forearms(SKIN,SK);hands(SKIN,SK);hakama('#4a4d57','#34373f',.17,1.0);feet('#e8dcc4','#9a7a48','#39404a');obi('#39404a','#525c68','#c0a060');surcoat('#4a4038','#352d28','#a08a60',.62)
tube([(SXR,HYW,-.17),(SXR,HYW,.1),(SXR,HYW+.012,.80)],[.014,.0155,.012],'#a87a4c',LE,'wpn',9,steps=14)
"""),
'hero':(dict(M_,SKIN='#d9a883',SEX='m',DYE=[('#28596a','#183844'),('#2c5564','#2c5564'),('#1f4552','#122a34')]),"""
kimono('#28596a','#183844','#ecdfc4',band='#ddccA4'.lower());sleeves('#28596a','#183844',True,1.08,trim='#cfa050');forearms('#2c2a30',CL,plate='#5c6c72',lace='#a83c28');hands('#3a2a26',LE,GO);hakama('#474752','#2e2e38',.42,.84);feet('#4a4038','#9a7a48','#c8452c');shins('#2c5564','#cfa050','#a83c28');obi('#a03424','#cc5034',GO);tails('#a03424','#cc5034',GO)
cuirass('#2c5564','#c8a060','#cfa050',1.085,1.335,6,24);plates('#2c5564','#c8a060','#cfa050',.80,7,5,4,False);sode('#2c5564','#c8b48c','#cfa050',(1,-1),5,.072,.20,.004);surcoat('#1f4552','#122a34','#cfa050',.46,'#a03424');browband('#a03424','#aeb6bc','#cfa050');scabbard();katana();ribbon('#8c2e20','#ae4128',GO,.70)
"""),
'raider':(dict(SKIN='#b98866'),"""
topknot('#33291f','#191310');oni('#b83a2a','#6c1c16','#e8d8b8','#ffb52e');kimono('#4a3f4a','#2e2630','#8c3a2c');sleeves('#4a3f4a','#2e2630',True,1.06);forearms('#2e2630',CL,plate='#565058',lace='#8c3a2c');hands('#2e2630',LE);hakama('#3e3640','#26202a',.22,.86);feet('#4a3f4a','#8a7048','#2e2630');obi('#5c221a','#8c3a2c','#b8955a');cuirass('#4a3630','#a8402c','#8a6a3a',1.08,1.36,5,20);plates('#4a3630','#a8402c','#8a6a3a',.84,7,3,3);sode('#4a3630','#a8402c','#8a6a3a',(1,-1),3,.066,.16);katana('#dfe4ea','#5c221a','#8a6a3a')
"""),
'lancer':(dict(SKIN='#b98866'),"""
topknot('#33291f','#191310');oni('#ddceb0','#a03828','#3b3640','#ff7a2e');kasa('#3a4a68','#222c40',.225,.075,.205,1.3,LE);kimono('#3a4a68','#28344c','#ddceb0');sleeves('#3a4a68','#28344c',True,1.08);forearms('#28344c',CL,plate='#4c586c',lace='#b8955a');hands('#2a2c38',LE);hakama('#4a5064','#2e3444',.26,.8);feet('#2e3444','#8a7048','#28344c');obi('#8a6a3a','#b8955a','#28344c');cuirass('#2e3c58','#c0a064','#b8955a',1.08,1.36,5,20);plates('#2e3c58','#c0a064','#b8955a',.84,7,3,3);yari()
"""),
'archer':(dict(SKIN='#b98866'),"""
topknot('#3a2c22','#1f1510');oni('#60784c','#36482e','#ddceb0','#ffe05a');kimono('#6a6040','#464028','#c4b288');sleeves('#6a6040','#464028',True,1.06);forearms('#464028',CL,plate='#6a4a30',lace='#c4b288');hands('#46362a',LE);hakama('#544e3a','#383426',.30,.8);feet('#464028','#8a7048','#383426');obi('#6a4a30','#8a6440','#c4b288');cuirass('#5a4230','#c4b288','#8a6440',1.09,1.25,3,18,straps=True);bow()
tube([(.06,1.12,-.15),(-.06,1.50,-.16)],[.040,.046],'#6a4a30',LE,'spine',10,steps=4)
for k in range(5):tube([(-.055+.012*k-.02,1.48,-.16),(-.075+.012*k-.02,1.62,-.165+.01*(k%2))],[.004,.011],'#e8dcc4',CL,'spine',5,steps=4)
"""),
'brute':(dict(SKIN='#a8745a'),"""
topknot('#33291f','#191310');oni('#5e3a68','#321c3a','#e8d8b8','#ff5a2e');kimono('#54363e','#36222a','#b8955a');sleeves('#54363e','#36222a',False,1.10);forearms(SKIN,SK,plate='#565a60',lace='#b8955a');hands(SKIN,SK);hakama('#443440','#2c212a',.22,1.0);feet('#36222a','#8a7048','#b8955a');obi('#b08c50','#d0ae6c','#5e3a68',1.0,.085);cuirass('#4a4c54','#b8955a','#b8955a',1.08,1.40,6,18);plates('#4a4c54','#b8955a','#b8955a',.78,7,4,3);sode('#4a4c54','#b8955a','#b8955a',(1,-1),4,.09,.22,.012);club()
"""),
'farmer':(dict(SKIN='#bd8460',SEX='m'),"""
topknot('#3e332b','#241c17');kasa('#cfae72','#9a7a45',.29,.14,.205);kimono('#76805f','#545c42','#ddd0b0');sleeves('#76805f','#545c42',True,1.12);forearms(SKIN,SK);hands(SKIN,SK);hakama('#86745a','#635540',.40,.70);wraps('#b8a47a','#83704e');feet('#b8a47a','#9a7a48','#5e4a30');obi('#54442f','#6b5a40','#cfae72')
"""),
'woman':(dict(SKIN='#e6b896',SEX='f'),"""
bun('#4a3430','#271917','#cfa050');kimono('#b85a48','#8c4036','#f0e2c8',band='#f0e2c8');sleeves('#b85a48','#8c4036',True,1.0,trim='#cfa050');forearms(SKIN,SK);hands(SKIN,SK);skirt('#b85a48','#8c4036',.10,'#cfa050');feet('#eee0c6','#6a4030','#cfa050');obi('#c89a4c','#e4bf74','#4a7068',.99,.11)
"""),
'smith':(dict(HIGH=1,SKIN='#c08a68',SEX='m'),"""
topknot('#57504c','#332d2a');fullbeard('#4e4640','#2c2522');kimono('#566470','#3c4854','#cfc2a4');sleeves('#566470','#3c4854',False,1.18);forearms(SKIN,SK);hands('#5a3c2c',LE);hakama('#48434a','#302c32',.40,.72);wraps('#6a625a','#443e38');feet('#443e38','#8a7048','#4b352a');obi('#4b352a','#6a4c3a','#cfa050');apron('#6e4a36')
a=np.linspace(-np.pi,np.pi,40);tube(scalp(a/D,19+12*np.cos(a),.011+0*a)+[0,HY,0],.0105,'#e8dcc4',CL,'head',7,flat=1.3,closed=True)
"""),
'monk':(dict(SHAVE='#5a4c48',SKIN='#d6a27c',SEX='m'),"""
kimono('#8a6a44','#64492e','#eadcc0',band='#d8c49a');sleeves('#8a6a44','#64492e',True,1.0,trim='#c08a3c');forearms(SKIN,SK);hands(SKIN,SK);skirt('#8a6a44','#5c432a',.12,'#c08a3c');feet('#e0d2b4','#6a4a30','#5c432a');obi('#5c432a','#7a5c3c','#c08a3c');beads('#5a2c1e')
v,u=np.meshgrid(np.linspace(0,1,26),np.linspace(-1,1,9),indexing='ij');q=torso.pt(1.485-.47*v,(62-150*v+u*20)*D,.024+.003*np.sin(u*8));grid(q,lerpc('#a8642c','#c98840',.5+.5*np.sin(u*8)),CL,spw,flip=True)
v,u=np.meshgrid(np.linspace(0,1,26),np.linspace(-1,1,9),indexing='ij');q=torso.pt(1.485-.47*v,(98+150*v*.9+u*20)*D,.024+.003*np.sin(u*8));grid(q,lerpc('#a8642c','#c98840',.5+.5*np.sin(u*8)),CL,spw,flip=True)
""")}
HU={'hero','he1','he2','she1','she3','master'}
for n in(sys.argv[1:] or V):
    cfg,code=V[n];pk=PACK.replace("'../www/hero-data.js'",f"'out/{n}.js'");cfg.setdefault('FQ',1. if n in HU or n=='monk' else .62);cfg['TH']=.012 if n in HU else .024;cfg['KO']=0 if n in HU else .003;cfg['SX_']=.166 if cfg.get('SEX')=='f' else .185
    exec(compile(KIT+'# ---------- palette\n'+S['palette']+S['head']+HAIR+'\ndef ssd(a,b,x):return 1-ss(b,a,x)\n'+KATANA+CLOTH+BEARD+RIBBON+'HANDS='+repr(HANDS)+'\n'+code+'\n'+pk,n,'exec'),{'__name__':'x',**cfg})
    print(n)
