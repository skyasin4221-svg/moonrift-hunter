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
SXR,HYW=-.185,.87
def scabbard(c='#241a26',L=.80):
    a=np.array([.150,1.035,.115]);d=np.array([.10,-.30,-1.]);d/=np.linalg.norm(d);t=np.linspace(0,1,12);p=a+d*(t*L)[:,None]+np.array([0,.045,0])*(t**2)[:,None];w={'hips':np.full(9*14,1.)};tube(p,np.interp(t,[0,1],[.0175,.013]),c,LE,'hips',8,flat=1.5,up=[0,1,0])
    for q in(0,3,11):ball(p[q],(.0215,.027,.012),GO,MT,'hips',10,6)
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
torso=Prof([(.86,.05,.05,.06),(.89,.108,.075,.095),(.95,.128,.085,.105),(1.02,.120,.084,.092),(1.09,.114,.086,.085),(1.17,.125,.098,.087),(1.26,.145,.112,.094),(1.34,.157,.110,.100),(1.41,.152,.092,.097),(1.455,.120,.068,.082),(1.485,.068,.047,.063)],sq=.93)
def sheet(y0,y1,a0,a1,off,col,mat=CL,w=None,nv=12,nu=24,wave=None,flip=False):
    v,u=np.meshgrid(np.linspace(0,1,nv),np.linspace(0,1,nu),indexing='ij');y=y0+(y1-y0)*v;a=(a0+(a1-a0)*u)*D;o=off+(wave(v,u) if wave else 0);c=col(v,u) if callable(col) else col;grid(torso.pt(y,a,o),c,mat,w or spw,flip=flip)
def kimono(c1,c2,inner,band=None):
    yy_,aa_=np.meshgrid(np.linspace(.86,1.485,36),np.linspace(-np.pi,np.pi,49),indexing='ij');fold=.0035*np.sin(aa_*9+yy_*30)*np.exp(-((yy_-1.12)/.06)**2);grid(torso.pt(yy_,aa_,.004+fold),lerpc(c2,c1,ss(1.0,1.3,yy_)),CL,spw)
    v,u=np.meshgrid(np.linspace(0,1,14),np.linspace(-1,1,9),indexing='ij');y=1.33+.155*v;grid(torso.pt(y,u*(1+40*v)*D,.0075),inner,CL,spw)
    v,u=np.meshgrid(np.linspace(.35,1,8),np.linspace(-1,1,9),indexing='ij');y=1.40+.088*v;grid(torso.pt(y,u*(1+22*v)*D,.0095),SKIN,SK,spw)
    for s,off,yb in((-1,.010,1.05),(1,.0135,1.05)):       # left side over right
        v,u=np.meshgrid(np.linspace(0,1,30),np.linspace(-1,1,5),indexing='ij');y=yb+(1.492-yb)*v;a=s*(-26+72*v**.9)+u*7.5;grid(torso.pt(y,a*D,off+.004*(1-u*u)),band or c2,CL,spw)
        v,u=np.meshgrid(np.linspace(.3,1,20),np.linspace(-1,1,3),indexing='ij');y=yb+(1.492-yb)*v;a=s*(-26+72*v**.9)-s*9;grid(torso.pt(y,(a+u*3)*D,off+.001),inner,CL,spw)
    v,u=np.meshgrid(np.linspace(0,1,5),np.linspace(48*D,312*D,25),indexing='ij');grid(np.stack([np.sin(u)*(.066+.004*v),1.478+.036*v+.004*np.cos(u),-.012+np.cos(u)*(.058+.004*v)],-1),band or c2,CL,'spine')
def obi(c1,c2,cord,y0=1.0,h=.066,knot=True):
    hw=lambda q:{'hips':np.full(len(q),.75),'spine':np.full(len(q),.25)};v,u=np.meshgrid(np.linspace(0,1,11),np.linspace(-np.pi,np.pi,49),indexing='ij');grid(torso.pt(y0+h*v,u,.020+.004*np.sin(v*np.pi)+.003*np.sin(v*np.pi*3)),lerpc(c1,c2,.5+.5*np.sin(v*np.pi*3+u*2)),CL,hw);a=np.linspace(-np.pi,np.pi,46);tube(torso.pt(y0+h*.5,a,.026),.0042,cord,CL,hw,6,closed=True)
def tails(c1,c2,tip):
    K=torso.pt(1.03,40*D,.034);ball(K,(.024,.020,.015),c2,CL,'hips',12,8)
    for x,l,r in((-.010,.26,.0),(.018,.33,.10)):
        v,u=np.meshgrid(np.linspace(0,1,14),np.linspace(-1,1,7),indexing='ij');wd=.016+.024*v;g=np.stack([K[0]+x+r*v*.5+u*wd*.8,K[1]-.01-l*v,K[2]+.004+.075*v-u*wd*.4+.006*np.sin(u*6+v*5)*v],-1);w=lambda q:{'hips':1-(1-ss(.75,1.0,q[:,1]))*.8,'thighL':(1-ss(.75,1.0,q[:,1]))*.8};c=lerpc(c1,c2,.5+.5*np.sin(u*6));c[v>.88]=hexc(tip);grid(g,c,CL,w,flip=True);grid(g-[.002,0,.005],c1,CL,w)
def legw(S):return lambda q:(lambda h,k:{'hips':h,'thigh'+S:(1-h)*k,'shin'+S:(1-h)*(1-k)})(ss(.86,1.0,q[:,1])*.9,ss(.38,.60,q[:,1]))
def hakama(c1,c2,hem=.17,wide=1.,trim=None):
    for s,S in((1,'L'),(-1,'R')):
        pr=PF([(hem,.128*wide,.135*wide,.150*wide),(.40,.112*wide,.118*wide,.128*wide),(.62,.099*(.5+.5*wide),.104,.114),(.80,.092,.096,.110),(.94,.083,.094,.108),(1.03,.064,.092,.098)],cx=lambda y,s=s:s*(.071+.052*wide*np.clip((1.0-y)/.85,0,1)))
        def f(v,u,off):y=hem+(1.03-hem)*v;a=(u*2-1)*np.pi;return pr.pt(y,a,off+(1-v*.8)*.0085*np.sign(np.sin(a*8))*np.abs(np.sin(a*8))**.6)
        shell(f,24,65,lambda v,u:lerpc(c2,c1,ss(0,.6,v)*.8+.2*(np.sin((u*2-1)*np.pi*8)>0)),CL,legw(S),.006,inner=c2)
        if trim:u=np.linspace(0,1,66);tube(f(0*u,u,.002),.0045,trim,CL,legw(S),6,closed=True)
def feet(sock,sole,strap):
    for s,S in((1,'L'),(-1,'R')):
        lw='shin'+S;cx=s*.0965;v,a=np.meshgrid(np.linspace(.05,.42,12),np.linspace(-np.pi,np.pi,21),indexing='ij');sh=Prof([(.05,.040,.049,.046),(.12,.037,.043,.044),(.24,.047,.046,.060),(.33,.054,.050,.070),(.42,.054,.056,.060)],cx=cx,cz=-.004);grid(sh.pt(v,a),sock,CL,lw)
        zs=np.linspace(-.058,.172,20);hw_=PC([-.058,-.045,-.01,.04,.085,.13,.160,.172],[.014,.035,.042,.040,.047,.047,.034,.012])(zs);tp=PC([-.058,-.04,0,.045,.085,.13,.160,.172],[.055,.088,.100,.082,.056,.043,.036,.028])(zs);a=np.linspace(0,2*np.pi,21);c=cx+s*.010*ss(0,.12,zs);g=np.stack([c[:,None]+hw_[:,None]*np.cos(a),np.maximum(.020,.020+(tp[:,None]-.020)*np.sin(a)),np.repeat(zs[:,None],21,1)],-1);grid(np.concatenate([g[:1]*0+g[:1].mean(1,keepdims=True),g,g[-1:]*0+g[-1:].mean(1,keepdims=True)]),sock,CL,lw)
        ol=np.stack([np.r_[c+hw_*1.1,(c-hw_*1.1)[::-1],c[0]+hw_[0]*1.1],np.r_[zs,zs[::-1],zs[0]]*1.03],-1);g=np.stack([np.c_[ol[:,0],0*ol[:,0]+y,ol[:,1]] for y in(0,.024)]);m=g.mean(1,keepdims=True);grid(np.concatenate([np.repeat(m[:1],len(ol),1),g,np.repeat(m[1:],len(ol),1)]),sole,CL,lw)
        for k in(-1,1):tube([(c[14],.052,.112),(cx+k*.035,.062,.05),(cx+k*.036,.045,-.005)],.0055,strap,CL,lw,6,steps=8)
SX=.185
def armw(S,lo=1.115,hi=1.205):return lambda q:(lambda t,k:{'spine':t,'arm'+S:(1-t)*k,'fore'+S:(1-t)*(1-k)})(ss(1.44,1.50,q[:,1])*.45,ss(lo,hi,q[:,1]))
def PF(rows,**k):return Prof([rows[0]]+[r for r in rows[1:] if r[0]>rows[0][0]+.03],**k)
def sleeves(c1,c2,wide=True,y1=1.02,trim=None):
    for s,S in((1,'L'),(-1,'R')):
        cxf=lambda y,s=s:s*(SX-.030*ss(1.40,1.49,y))
        if wide:pr=PF([(y1,.074,.078,.125),(1.10,.066,.070,.098),(1.20,.060,.064,.074),(1.32,.062,.066,.066),(1.41,.064,.067,.066),(1.45,.060,.063,.063),(1.476,.042,.046,.046),(1.490,.001,.001,.001)],cx=cxf)
        else:pr=PF([(y1,.043,.046,.045),(1.08,.046,.049,.049),(1.16,.048,.052,.054),(1.25,.053,.058,.057),(1.34,.058,.063,.061),(1.41,.063,.066,.065),(1.45,.060,.063,.063),(1.476,.042,.046,.046),(1.490,.001,.001,.001)],cx=cxf)
        def f(v,u,off):y=y1+(1.49-y1)*v;a=(u*2-1)*np.pi;return pr.pt(y,a,off+.0035*np.sin(y*85+np.sin(a+.6)*2.4)*np.exp(-((y-1.17)/.07)**2)+(1-v)*.004*np.sin(a*5)*wide)
        shell(f,30,33,lambda v,u:lerpc(c2,c1,ss(0,.7,v)),CL,armw(S),.005,inner=c2)
        if trim:u=np.linspace(0,1,40);tube(f(0*u+.02,u,.002),.0042,trim,CL,armw(S),6,closed=True)
def forearms(c,mat=SK,plate=None,lace=None):
    for s,S in((1,'L'),(-1,'R')):
        pr=Prof([(.885,.027,.031,.030),(.95,.029,.032,.032),(1.05,.036,.039,.040),(1.14,.040,.043,.044)],cx=s*SX);v,a=np.meshgrid(np.linspace(.885,1.14,12),np.linspace(-np.pi,np.pi,21),indexing='ij');grid(pr.pt(v,a),c,mat,'fore'+S)
        if plate:
            for k in range(-2,3):
                b=(90*s+k*30)*D;v,u=np.meshgrid(np.linspace(.915,1.10,8),np.linspace(-1,1,5),indexing='ij');grid(pr.pt(v,b+u*13*D,.006+.004*(1-u*u)),plate,MT,'fore'+S)
            for y in(.93,1.0,1.075):a=np.linspace(-np.pi,np.pi,26);tube(pr.pt(y,a,.009),.0038,lace,CL,'fore'+S,6,closed=True)
def hands(glv,mat,knuck=None):
    exec(HANDS.replace('HAND_MAT',str(mat)),{**globals(),'glv':glv,'GK':knuck or glv})
def lam(v,rows):return (v*rows)%1
def cuirass(c,lace,edge,y0=1.075,y1=1.385,rows=7):
    def wv(v,u):return .021+.006*lam(1-v,rows)
    v,u=np.meshgrid(np.linspace(0,.999,rows*4),np.linspace(-np.pi,np.pi,57),indexing='ij');y=y0+(y1-y0)*v;col=lerpc(c,lace,(lam(1-v,rows)>.62)*(np.abs(np.sin(u*14))>.45)*1.);grid(torso.pt(y,u,wv(v,u)),col,MT,spw);a=np.linspace(-np.pi,np.pi,50)
    for y in(y0,y1):tube(torso.pt(y,a,.024),.0055,edge,MT,spw,6,closed=True)
    for s in(-1,1):p=np.array([torso.pt(1.38,s*34*D,.022),torso.pt(1.44,s*52*D,.020),np.array([s*.098,1.487,0]),torso.pt(1.44,s*128*D,.022),torso.pt(1.38,s*146*D,.022)]);tube(p,.017,c,LE,'spine',8,flat=.35,steps=16,up=[0,0,1])
def plates(c,lace,edge,y0=.80,n=7,rows=4):
    for k in range(n):
        a0=(k+.5)/n*360-180
        if abs(abs(a0)-90)<14:continue
        v,u=np.meshgrid(np.linspace(0,.999,rows*4),np.linspace(-1,1,9),indexing='ij');y=1.045-(1.045-y0)*v;a=(a0+u*(360/n/2-2.2))*D;g=torso.pt(1.03+0*y,a,.030+.075*v+.006*lam(v,rows));g[...,1]=y;s='L' if a0>0 else 'R';fr=abs(a0)<90;w=lambda q,s=s,fr=fr:{'hips':1-(1-ss(.80,1.02,q[:,1]))*.75,('thigh' if fr else 'coat')+s:(1-ss(.80,1.02,q[:,1]))*.75}
        grid(g,lerpc(c,lace,(lam(v,rows)<.36)*(np.abs(np.sin(u*8))>.4)*1.),MT,w,flip=True);grid(g*[.985,1,.985],'#15161c',LE,w);tube(g[-1],.0045,edge,MT,w,6)
def sode(c,lace,edge,sides=(1,-1),rows=5,w_=.075,h_=.20,out=0):
    for s in sides:
        S='L' if s>0 else 'R';v,u=np.meshgrid(np.linspace(0,.999,rows*4),np.linspace(-1,1,11),indexing='ij');g=np.stack([s*(SX+.036+out+.040*np.sin(np.minimum(v*2.2,1)*np.pi/2)+.018*v-.030*u*u+.006*lam(v,rows)),1.492-h_*v-.012*(1-v)*u*u,u*w_-.003],-1);w={'arm'+S:np.full(g[...,0].size,.72),'spine':np.full(g[...,0].size,.28)};grid(g,lerpc(c,lace,(lam(v,rows)<.36)*(np.abs(np.sin(u*9))>.4)*1.),MT,w,flip=s>0);grid(g-[s*.007,0,0],'#15161c',LE,w,flip=s<0)
        wl=lambda q,S=S:{'arm'+S:np.full(len(q),.72),'spine':np.full(len(q),.28)};tube(g[0],.0065,edge,MT,wl,6);tube(g[-1],.005,edge,MT,wl,6)
def kasa(c1,c2,r=.29,h=.13,y=.215,flat=1.0,mat=CL,tilt=-.08):
    v,a=np.meshgrid(np.linspace(0,1,14),np.linspace(-np.pi,np.pi,57),indexing='ij');R_=r*v;yy=h*(1-v**flat)+.0035*np.sin(a*28)*v*(mat==CL)+.004*np.sin(v*40)*(mat==CL);g=np.stack([R_*np.sin(a),HY+y+yy+R_*np.cos(a)*tilt,-.012+R_*np.cos(a)],-1);grid(g,lerpc(c2,c1,.5+.5*np.sin(a*28)),mat,'head');grid(g-[0,.008,0],c2,mat,'head',flip=True);tube(g[-1]-[0,.004,0],.006,c2,mat,'head',6,closed=True)
    for s in(-1,1):tube([(s*.11,HY+.22,0),(s*.082,HY+.10,.018),(s*.03,HY+.003,.045),(0,HY-.012,.05)],.0036,COR,CL,'head',6,steps=14)
def cap(col):
    e,az=np.meshgrid(np.linspace(-28,90,24),np.linspace(-180,180,55),indexing='ij');lim=np.interp(np.abs(az),[0,35,70,95,130,180],[50,44,14,-4,-22,-26]);e2=lim+(90-lim)*(e+28)/118;grid(scalp(az,e2,.010+0*az)+[0,HY,0],col,HR,'head')
def topknot(c,c2,back=True):
    cap(c)
    for x in np.linspace(-175,175,22):e0=np.interp(abs(x),[0,60,100,180],[46,20,-6,-24]);lock([(x,e0,.010),(x*.98,(e0+80)/2,.018),(x*.9+18,82,.016)],.022,th=.35,col=(c2,c,c2),tip=.45)
    tube([(0,HY+.250,-.035),(0,HY+.285,-.055),(0,HY+.29,-.085),(0,HY+.268,-.115)],[.018,.022,.020,.004],c,HR,'head',9,steps=12);ball((0,HY+.262,-.042),(.020,.010,.020),COR,CL,'head',10,6)
    for s in(-1,1):lock([(s*66,34,.012),(s*76,8,.014),(s*78,-18,.010)],.014,col=(c2,c,c2))
def bun(c,c2,pin):
    cap(c)
    for x in np.linspace(-170,170,20):e0=np.interp(abs(x),[0,60,100,180],[50,26,-2,-24]);lock([(x,e0,.012),(x*.98,(e0+70)/2,.026),(x*.92+14,72,.020)],.024,th=.4,col=(c2,c,c2),tip=.4)
    ball((0,HY+.222,-.098),(.058,.050,.050),c,HR,'head',16,12);tube([(-.10,HY+.235,-.095),(.11,HY+.225,-.10)],.0035,pin,MT,'head',6,steps=4);ball((.112,HY+.225,-.10),(.011,.011,.011),COR,MT,'head',8,6)
    for s in(-1,1):lock([(s*20,64,.014),(s*44,44,.026),(s*62,14,.018),(s*60,-14,.012),(s*54,-34,.012)],.018,col=(c2,c,c2))
def oni(c,c2,horn,eye):
    v,a=np.meshgrid(np.linspace(.004,.196,30),np.linspace(-1.35,1.35,37),indexing='ij');h=headpt(v,a);n=h-np.array([0,.125,-.03]);n/=np.linalg.norm(n,axis=-1,keepdims=True);x=np.abs(h[...,0]);o=.010+.010*np.exp(-((v-.142)/.010)**2)*(x<.07)+.007*np.exp(-((x-.045)/.018)**2-((v-.072)/.014)**2)+.007*np.exp(-((v-.046)/.018)**2-(x/.035)**2);dark=(((x-.040)/.023)**2+((v-.112-.12*(x-.04))/.0105)**2<1)|(((h[...,0])/.034)**2+((v-.044)/.0085)**2<1);o=np.where(dark,.003,o);g=h+n*o[...,None];cc=lerpc(c,c2,np.clip(np.exp(-((v-.142)/.008)**2)+np.exp(-((v-.025)/.012)**2),0,1));cc[dark]=hexc('#140c12');grid(g+[0,HY,0],cc,CL,'head')
    for s in(-1,1):
        ball((s*.040,HY+.112,.083),(.0085,.0055,.004),eye,MT,'head',8,6,glow=3)
        tube([(s*.050,HY+.178,.075),(s*.075,HY+.215,.088),(s*.085,HY+.265,.070),(s*.078,HY+.305,.040)],[.016,.013,.008,.001],horn,MT,'head',8,steps=12)
        for k in(.012,.024):tube([(s*k,HY+.052,.099),(s*k,HY+.036,.103)],[.0045,.0005],'#fff4dc',MT,'head',6,steps=4)
def apron(c):
    v,u=np.meshgrid(np.linspace(0,1,18),np.linspace(-1,1,17),indexing='ij');y=1.36-.80*v;g=torso.pt(np.clip(y,.95,1.4),u*(24+22*ss(0,.4,v))*D,.030);g[...,1]=y;g[...,2]+=np.clip(.95-y,0,1)*.10;w=lambda q:(lambda t,k:{'spine':t,'hips':(1-t)*(1-k),'thighL':(1-t)*k*.5,'thighR':(1-t)*k*.5})(ss(1.02,1.14,q[:,1]),(1-ss(.6,.95,q[:,1]))*.8);grid(g,c,LE,w,flip=True);grid(g-[0,0,.004],c,LE,w)
def skirt(c1,c2,hem,trim):   # straight kimono skirt
    pr=PF([(hem,.150,.150,.150),(.5,.148,.138,.150),(.8,.150,.116,.142),(.95,.145,.104,.126),(1.03,.126,.095,.104)]);wf=lambda q:(lambda k,L:{'hips':1-k,'thighL':k*L*.6,'thighR':k*(1-L)*.6,'shinL':k*L*.4*(q[:,1]<.5),'shinR':k*(1-L)*.4*(q[:,1]<.5)})((1-ss(.45,.95,q[:,1]))*.95,ss(-.08,.08,q[:,0]))
    def f(v,u,off):y=hem+(1.03-hem)*v;a=(u*2-1)*np.pi;return pr.pt(y,a,off+(1-v)*.007*np.sin(a*6)+.010*(a>-.5)*(a<2)*(1-v*.4))
    shell(f,28,57,lambda v,u:lerpc(c2,c1,ss(.0,.6,v)),CL,wf,.006,inner=c2);u=np.linspace(0,1,58);tube(f(0*u+.01,u,.002),.005,trim,CL,wf,6,closed=True)
'''
arms=S['arms'];i=arms.index("    glv='#2a2530'");j=arms.index('# layered shoulder guard')
HANDS="for s,S in((1,'L'),(-1,'R')):\n"+arms[i:j].replace("glv='#2a2530';",'').replace(',LE,',',HAND_MAT,').replace('GO if i<3 else glv','GK').replace("v,a=np.meshgrid(np.linspace(.872,.94,8)","v,a=np.meshgrid(np.linspace(.872,.90,5)")
RIB=arms[arms.index('# ribbons behind the collar'):]
PACK=S['pack'] if 'pack' in S else SRC.split('# ---------- pack')[1]
LONG='''
for i,x in enumerate(np.linspace(118,242,9)):
    s=np.linspace(0,1,26);L=.62+.05*np.sin(i*2.1);bx=np.sin(x*D)*.088;p0=scalp(x,18,.030)+[0,HY,0];pts=np.stack([p0[0]+(bx*1.15-p0[0])*s+.012*np.sin(s*6+i),p0[1]-L*s,p0[2]-.030*np.sin(s*np.pi*.6)-.02*s],-1);r=.032*np.interp(s,[0,.12,.6,1],[.5,1,.9,.0]);tube(pts,r,None,HR,(lambda q:(lambda k,m:{'head':1-k,'pony1':k*(1-m),'pony2':k*m})(1-ss(HY-.02,HY+.16,q[:,1]),1-ss(HY-.34,HY-.08,q[:,1]))),8,flat=.5,up=[0,0,1],colf=lambda k:lerpc(HS,HB,ss(.0,.9,k)))
'''
BEARD='''
for i,x in enumerate(np.linspace(-.036,.036,9)):
    s=np.linspace(0,1,14);z0=.066-abs(x)*.35;p=np.stack([x*(1-.55*s),HY+.028-abs(x)*-.35-.17*s*(1-abs(x)*9),z0+.022*np.sin(s*2.2)],-1);tube(p,.0125*np.interp(s,[0,.2,1],[.6,1,0]),None,HR,'head',7,flat=.7,up=[0,0,1],colf=lambda k:lerpc('#c8c6cc','#f4f2f0',k))
for s_ in(-1,1):
    s=np.linspace(0,1,12);tube(np.stack([s_*(.006+.040*s),HY+.062-.045*s**1.6,.084-.018*s],-1),.007*np.interp(s,[0,.3,1],[.7,1,0]),'#e8e6e8',HR,'head',6);tube(np.stack([s_*(.018+.045*s),HY+.142+.010*np.sin(s*3)-.012*s,.088-.022*s],-1),.0055*np.interp(s,[0,.3,1],[.5,1,0]),'#e8e6e8',HR,'head',6)
'''
V={
'he1':('hair','''
kimono('#6e7a72','#4e5a54','#d8ccb4',band='#8a8068');sleeves('#6e7a72','#4e5a54',True,1.06);forearms(SKIN,SK);hands(SKIN,SK);hakama('#4a4a50','#33333a',.24,.85);feet('#d8ccb4','#a98a55','#6b5a3a');obi('#5a4838','#75604a','#a08a60');scabbard('#3a2c28',.74);katana('#cfd6dc','#4a3a34','#8a7a5a')
'''+RIB),
'he2':('hair','''
kimono('#25505c','#183640','#efe3cf',band='#cdbf9f');sleeves('#25505c','#183640',True,1.05,trim='#b89a5a');forearms('#23242e',CL,plate='#4a5a60',lace='#c8452a');hands('#2a2530',LE);hakama('#30323f','#1f212c',.21,.95);feet('#e6dcc8','#a98a55','#c8452a');obi('#a83322','#d8482c','#c8a860');tails('#a83322','#d8482c','#c8a860');sode('#3a5a62','#d8c8a8','#b89a5a',(1,),4,.07,.16);scabbard();katana()
'''+RIB),
'she1':('hair','''
kimono('#a8788c','#7c5468','#f4e6dc',band='#f4e6dc');sleeves('#a8788c','#7c5468',True,1.02,trim='#e6c9a0');forearms(SKIN,SK);hands(SKIN,SK);hakama('#4a4660','#32304a',.20,.95);feet('#f4e6dc','#a98a55','#a84a5a');obi('#e0c08a','#f0d8a8','#a84a5a');scabbard('#4a2c38',.74);katana('#dfe4ea','#7c5468','#c8a860')
'''+LONG+RIB),
'she3':('hair','''
kimono('#6a2c4a','#471c32','#fff0e6',band='#f0dcc8');sleeves('#6a2c4a','#471c32',True,1.03,trim='#e6b04a');forearms('#2a2030',CL,plate='#8a4a62',lace='#e6b04a');hands('#2a2030',LE,GO);hakama('#33283e','#211a2a',.19,1.0,trim='#e6b04a');feet('#fff0e6','#a98a55','#e6b04a');obi('#d8a040','#f0c868','#6a2c4a');tails('#d8a040','#f0c868','#6a2c4a');cuirass('#3a2438','#e6b04a','#e6b04a',1.09,1.28,5);plates('#3a2438','#e6b04a','#e6b04a',.86,7,3);sode('#8a4a62','#fff0e6','#e6b04a',(1,));scabbard('#4a1c30');katana()
'''+LONG+RIB),
'master':('','''
topknot('#dcdadc','#a8a6b0');kimono('#5a6470','#404852','#f0e8d8',band='#2c3440');sleeves('#4a5460','#343c46',True,.99,trim='#a08a60');forearms('#e8b89c',SK);hands('#e8b89c',SK);hakama('#2c3038','#1c1f26',.17,1.02);feet('#f0e8d8','#a98a55','#2c3440');obi('#2c3440','#48525e','#c8a860')
tube([(SXR,HYW,-.17),(SXR,HYW,.1),(SXR,HYW+.012,.80)],[.014,.0155,.012],'#a87a4c',LE,'wpn',9,steps=14)
'''+BEARD),
'hero':('hair',"""
kimono('#1d4552','#122c37','#f3e8d6',band='#e0d2b6');sleeves('#1d4552','#153542',True,1.04,trim='#e0a84a');forearms('#23242e',CL,plate='#2f5f6b',lace='#ff4f30');hands('#2a2530',LE,GO)
hakama('#2c2f3e','#1b1d29',.19,1.0,trim='#e0a84a');feet('#efe6d6','#a98a55','#ff4f30');obi('#b52a1a','#ff4f30',GO);tails('#c8351f','#ff4f30',GO);cuirass('#263a44','#e0a84a','#e0a84a',1.085,1.30,5);plates('#263a44','#e0a84a','#e0a84a',.85,7,3);sode('#2f5f6b','#f3e8d6','#e0a84a',(1,));scabbard();katana()
"""+RIB),
'raider':('',"""
topknot('#2a2430','#17131d');oni('#d9402c','#7c1a14','#f0e2c4','#ffb52e');kimono('#3a3040','#241d2a','#8c2a22');sleeves('#3a3040','#241d2a',True,1.06);forearms('#241d2a',CL,plate='#4a4452',lace='#8c2a22');hands('#241d2a',LE);hakama('#2f2833','#1c1820',.20,.86);feet('#3a3040','#8a7048','#241d2a');obi('#5c1c18','#8c2a22','#c9a35a');cuirass('#3b3640','#a8332a','#8a6a3a');plates('#3b3640','#a8332a','#8a6a3a',.82);sode('#3b3640','#a8332a','#8a6a3a');katana('#dfe4ea','#5c1c18','#8a6a3a')
"""),
'lancer':('',"""
topknot('#2a2430','#17131d');oni('#e8dcc4','#a8332a','#3b3640','#ff7a2e');kasa('#2c3a5c','#1c2438',.225,.075,.205,1.3,MT);kimono('#2c3a5c','#1c2438','#e8dcc4');sleeves('#2c3a5c','#1c2438',True,1.08);forearms('#1c2438',CL,plate='#39465e',lace='#c9a35a');hands('#1f2130',LE);hakama('#3a4258','#232a3c',.24,.8);feet('#232a3c','#8a7048','#1c2438');obi('#8a6a3a','#c9a35a','#1c2438');cuirass('#26324c','#c9a35a','#c9a35a');plates('#26324c','#c9a35a','#c9a35a',.82);yari()
"""),
'archer':('',"""
topknot('#3a2c26','#221815');oni('#5f7a4c','#33462c','#e8dcc4','#ffe05a');kimono('#5a5236','#3a3524','#c9b58a');sleeves('#5a5236','#3a3524',True,1.06);forearms('#3a3524',CL,plate='#6a4a30',lace='#c9b58a');hands('#3a2c22',LE);hakama('#4a4632','#2f2c20',.26,.8);feet('#3a3524','#8a7048','#2f2c20');obi('#6a4a30','#8a6440','#c9b58a');bow()
tube([(.06,1.12,-.14),(-.06,1.50,-.15)],[.040,.046],'#6a4a30',LE,'spine',10,steps=4)
for k in range(5):tube([(-.055+.012*k-.02,1.48,-.15),(-.075+.012*k-.02,1.62,-.155+.01*(k%2))],[.004,.011],'#f3e8d6',CL,'spine',5,steps=4)
"""),
'brute':('',"""
topknot('#2a2430','#17131d');oni('#5a2a6a','#2a1236','#f0e2c4','#ff5a2e');kimono('#4a2c3a','#2c1a24','#c9a35a');sleeves('#4a2c3a','#2c1a24',False,1.10);forearms('#8a5a48',SK,plate='#4c5058',lace='#c9a35a');hands('#8a5a48',SK);hakama('#3a2836','#241824',.22,1.0);feet('#241824','#8a7048','#c9a35a');obi('#c9a35a','#e6c67a','#5a2a6a',1.0,.085);cuirass('#4c5058','#c9a35a','#c9a35a',1.08,1.40,6);plates('#4c5058','#c9a35a','#c9a35a',.78,7,5);sode('#4c5058','#c9a35a','#c9a35a',(1,-1),6,.10,.24,.012);club()
"""),
'farmer':('',"""
topknot('#3a302c','#221c1a');kasa('#d9b878','#a8854a',.30,.14,.21);kimono('#6b7a5a','#4c5a40','#e8dcc4');sleeves('#6b7a5a','#4c5a40',True,1.10);forearms(SKIN,SK);hands(SKIN,SK);hakama('#8a7a5c','#655a44',.34,.72);feet('#e8dcc4','#a98a55','#6b5a3a');obi('#4c4030','#6b5a40','#d9b878')
"""),
'woman':('',"""
bun('#3a2a30','#20161c','#e0a84a');kimono('#c4574a','#9a3c38','#fff4e2',band='#fff4e2');sleeves('#c4574a','#8e3230',True,.98,trim='#e0a84a');forearms(SKIN,SK);hands(SKIN,SK);skirt('#c4574a','#8e3230',.10,'#e0a84a');feet('#fff4e2','#6a3a30','#e0a84a');obi('#e0a84a','#f3cf7a','#4a7a72',.99,.11)
"""),
'smith':('',"""
topknot('#4a4a52','#2c2c34');kimono('#4a5866','#323c48','#d8ccb4');sleeves('#4a5866','#323c48',False,1.16);forearms('#e0a88c',SK);hands('#4b2f2b',LE);hakama('#3c3a44','#28262e',.30,.72);feet('#28262e','#8a7048','#4b2f2b');obi('#4b2f2b','#6a443b','#e0a84a');apron('#6a443b')
a=np.linspace(-np.pi,np.pi,40);tube(np.stack([np.sin(a)*.103,HY+.178+0*a+.012*np.cos(a),-.012+np.cos(a)*.108],-1),.011,'#fff4e2',CL,'head',7,closed=True)
"""),
'monk':('',"""
bun('#e8e4e0','#b8b4b8','#ff4f30');kimono('#fff8ec','#dcd2c2','#d8402c',band='#d8402c');sleeves('#fff8ec','#dcd2c2',True,1.0,trim='#d8402c');forearms(SKIN,SK);hands(SKIN,SK);hakama('#d8402c','#a82c20',.12,.95);feet('#fff8ec','#6a3a30','#d8402c');obi('#d8402c','#ff6a4a','#e0a84a')
""")}
for n in(sys.argv[1:] or V):
    hair,code=V[n];pk=PACK.replace("'../www/hero-data.js'",f"'out/{n}.js'")
    exec(compile(KIT+'# ---------- palette\n'+S['palette']+S['head']+(HAIR if hair else HAIR.split('# scalp cap')[0])+'\ndef ssd(a,b,x):return 1-ss(b,a,x)\n'+KATANA+CLOTH+'HANDS='+repr(HANDS)+'\n'+code+'\n'+pk,n,'exec'),{'__name__':'x'})
    print(n)
