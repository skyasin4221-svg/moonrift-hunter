// Builds people from the sculpted meshes in cast-data.js, and paints their faces.
// hRen is the player's own design: Ren in Crescent armour. save.classic brings back the armour that grows with its level.
// Growth: heroFor(save) gives the mesh type for save.body ('he' or 'she') and save.armor (1 to 6).
// Tint: makeChar(type).u.uTint.value.set('#7a2f2a') recolours only the main cloth and lacquer of that one person,
// so two players can look different. Black (the default) leaves the outfit as it is. TINTS has colours that suit it.
import * as T from './three.module.min.js';
import D from './cast-data.js';
import {toon,ink,merge} from './kit.js';
import {BONES} from './anim.js';
const raw=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
const RIG=[['hips',null,0,.95,0],['spine','hips',0,.12,0],['head','spine',0,.47,0],['armL','spine',.185,.38,0],['foreL','armL',0,-.29,0],['armR','spine',-.185,.38,0],['foreR','armR',0,-.29,0],['wpn','foreR',0,-.29,0],['thighL','hips',.08,-.02,0],['shinL','thighL',0,-.44,0],['thighR','hips',-.08,-.02,0],['shinR','thighR',0,-.44,0],['coatL','hips',.09,.02,-.07],['coatR','hips',-.09,.02,-.07],['scarf1','spine',.03,.43,-.09],['scarf2','scarf1',0,-.05,-.42],['pony1','head',0,.155,-.13],['pony2','pony1',0,-.17,-.05],['footL','shinL',0,-.42,0],['footR','shinR',0,-.42,0]];
export function rig(arm=.185){const b={};RIG.forEach(([n,p,x,y,z],i)=>{const o=new T.Bone();o.name=n;o.idx=i;o.position.set(n.startsWith('arm')?Math.sign(x)*arm:x,y,z);b[n]=o;if(p)b[p].add(o)});b.hips.updateMatrixWorld(true);return b}
const geos={};
function geometry(type,low){const key=type+(low?'L':'');if(geos[key])return geos[key];const d=D[type];let g=geos[type];
  if(!g){const p=raw(d.pos,Int16Array),n=raw(d.nrm,Int8Array),c=raw(d.col,Uint8Array),gr=raw(d.glow,Uint16Array),k=p.length/3,P=new Float32Array(k*3),C=new Float32Array(k*3),A=new T.Color(),gl=new Float32Array(k).fill(50),bt=raw(d.bt,Uint8Array),bi=raw(d.bi,Uint16Array),SI=new Uint8Array(k*4),SW=new Uint8Array(k*4);for(let i=0;i<gr.length;i+=2)gl[gr[i]]=gr[i+1];for(let i=0;i<k;i++)for(let j=0;j<4;j++){SI[i*4+j]=bt[bi[i]*8+j];SW[i*4+j]=bt[bi[i]*8+4+j]}for(let i=0;i<k;i++){for(let j=0;j<3;j++)P[i*3+j]=p[i*3+j]/32767*d.scale;A.setRGB(c[i*3]/255,c[i*3+1]/255,c[i*3+2]/255,T.SRGBColorSpace).multiplyScalar(gl[i]/50);A.toArray(C,i*3)}
    g=geos[type]=new T.BufferGeometry();const a=(q,x,s,z)=>g.setAttribute(q,new T.BufferAttribute(x,s,z));a('position',P,3);a('normal',Float32Array.from(n,v=>v/127),3);a('color',C,3);a('mt',Float32Array.from(raw(d.mat,Uint8Array),v=>v>9?v-9.7:v),1);a('skinIndex',SI,4);a('skinWeight',SW,4,true);g.setIndex(new T.BufferAttribute(raw(d.idx,Uint16Array),1))}
  if(low&&d.low){const l=geos[key]=new T.BufferGeometry();for(const q in g.attributes)l.setAttribute(q,g.attributes[q]);l.setIndex(new T.BufferAttribute(raw(d.low,Uint16Array),1));return l}return g}

export const TINTS=['#000000','#7e2a22','#3c5a2c','#5a3a78','#8a6420','#23447e','#7a7468','#2e2c34'];
export const heroFor=v=>{const a=v&&v.armor||1;return v&&v.body=='she'?a<3?'she1':'she3':!(v&&v.classic)?'hRen':a<3?'he1':a<5?'he2':'hero'};

// ---- faces: a 1024 px sheet covers 22 cm across and up from the chin of the sculpted head
const S=1024,PX=S/.22,px=x=>S/2+x*PX,py=y=>S-y*PX,PI2=Math.PI*2;
// skin, sex (0 man, 1 woman), age 0..1, iris rim, iris, iris light, brow, lips, stubble, eye opening, brow weight, seed
const FACE={
  he:{sk:'#d9a883',f:0,o:0,ir:['#2c1a10','#6d431f','#b98242'],br:'#2a1d18',lip:'#a8604c',st:.16,op:1,bw:1,n:3},
  she:{sk:'#ecc3a4',f:1,o:0,ir:['#2a1c12','#6a4a22','#b88a48'],br:'#3a2820',lip:'#b4504a',st:0,op:1,bw:1,n:5},
  master:{sk:'#cf9c78',f:0,o:1,ir:['#26221e','#54483a','#8d7c62'],br:'#b8b2ae',lip:'#96604e',st:0,op:.72,bw:.4,n:7},
  farmer:{sk:'#bd8460',f:0,o:.55,ir:['#1c120c','#42291a','#6e482c'],br:'#241a15',lip:'#8c5442',st:.55,op:.82,bw:1.15,n:11},
  woman:{sk:'#e6b896',f:1,o:.12,ir:['#1c120c','#452b1a','#7a5232'],br:'#2c1e1a',lip:'#b85a4c',st:0,op:.95,bw:.85,n:13},
  smith:{sk:'#c08a68',f:0,o:.4,ir:['#1c1612','#4a3a28','#7d6444'],br:'#2c2622',lip:'#8c5040',st:.8,op:.84,bw:1.4,n:17},
  monk:{sk:'#d6a27c',f:0,o:.35,ir:['#1c120c','#3c271a','#6a482e'],br:'#3a2e28',lip:'#a0604c',st:.12,op:.78,bw:.8,n:19}};
const HASFACE={hRen:'he',hero:'he',he1:'he',he2:'he',she1:'she',she3:'she',master:'master',farmer:'farmer',woman:'woman',smith:'smith',monk:'monk'}; // raiders, lancers, archers and brutes wear masks
const hex=(c,a)=>{const n=parseInt(c.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
function draw(mode,F){const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),war=mode=='war',shut=mode=='shut',W=F.f,O=F.o;let sd=F.n*7919;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=a=>(R()*2-1)*a;
  x.lineCap=x.lineJoin='round';x.fillStyle=hex(F.sk,.10);x.fillRect(0,0,S,S); // a faint veil keeps the small mip levels skin coloured
  const SH='#6e2f22',DP='#401a16',LA='#1d1210';
  const blob=(X,Y,rx,ry,col,a,rot=0)=>{x.save();x.translate(X,Y);x.rotate(rot);x.scale(rx,ry);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,hex(col,a));g.addColorStop(.45,hex(col,a*.62));g.addColorStop(1,hex(col,0));x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()};
  const soft=(P,w,col,a,n=5)=>{for(let i=n;i>0;i--){x.strokeStyle=hex(col,a/n*1.35);x.lineWidth=w*(i/n)**1.5*2.2;x.beginPath();x.moveTo(P[0],P[1]);P.length>4?x.bezierCurveTo(P[2],P[3],P[4],P[5],P[6],P[7]):x.quadraticCurveTo(P[2],P[3],P[4]??P[2],P[5]??P[3]);x.stroke()}};
  const q=(a,b,c1,d,e,f)=>[px(a),py(b),px(c1),py(d),px(e),py(f)];
  // skin: uneven tone, a few marks
  for(let i=0;i<70;i++)blob(px(rr(.075)),py(.02+R()*.17),18+R()*46,16+R()*36,R()<.6?'#a8452e':'#ffdca8',.035+.03*O);
  for(let i=0;i<8+O*46;i++)blob(px(rr(.07)),py(.03+R()*.165),2+R()*(2+4*O),2+R()*(2+3*O),'#5a2c1c',.18+.12*O);
  if(!W&&F.st)for(let i=0;i<1500*F.st;i++){const X=rr(.062),Y=.006+R()*.078,m=Math.hypot(X/.026,(Y-.062)/.012);if(m<1||Y>.045+Math.abs(X)*.75+.012*(Math.abs(X)<.03)||Y>.055&&Y<.069&&Math.abs(X)<.028)continue;x.strokeStyle=hex(F.br,.16+R()*.22);x.lineWidth=1.3;x.beginPath();x.moveTo(px(X),py(Y));x.lineTo(px(X+X*.03),py(Y)+4+R()*4);x.stroke()}
  for(const s of[-1,1]){
    // eye socket, cheek and temple shadow
    blob(px(s*.0175),py(.127),62,58,SH,.40-.10*W);blob(px(s*.036),py(.1315),100,34,SH,.28);blob(px(s*.0345),py(.109),92,30,SH,.17+.14*O);blob(px(s*.056),py(.068),88,120,SH,.17*(1-W)+.05+.16*O,s*.35);blob(px(s*.074),py(.150),60,90,SH,.14);
    blob(px(s*.045),py(.094),92,60,'#d8553c',.09+.05*W);blob(px(s*.050),py(.103),70,24,'#ffe9c8',.12,s*-.25);
    // nose: side plane, wing and nostril
    soft(q(s*.0085,.126,s*.0085,.105,s*.0125,.092),20,SH,.26);soft(q(s*.0150,.0915,s*.0185,.0855,s*.0135,.0812),4.2,DP,.34);blob(px(s*.0068),py(.0818),21,10.5,'#280c0a',.88,s*-.30);blob(px(s*.0125),py(.0795),30,16,SH,.32);
    if(O){soft(q(s*.0165,.0905,s*.028,.078,s*.0305,.056),6,DP,.40*O);soft(q(s*.020,.1085,s*.034,.1015,s*.048,.1085),5,DP,.34*O);for(let i=0;i<4;i++)soft(q(s*.053,.121-i*.003,s*.060,.121-i*.0055,s*.067,.1235-i*.008),3,DP,.32*O);soft(q(s*.026,.058,s*.030,.050,s*.029,.040),4,DP,.28*O)}
    x.save();x.translate(px(s*.0350),py(.1195));x.scale(s*1.32,1.32);
    // eye. local pixels: +x is outward, -y is up
    const op=F.op,U=(W?40:32)*op*(war?.76:1),L=(W?16:15)*(war?.8:1),iL=-69,oL=72,oy=W?-9:-3,iy=9;
    const lid=(d=0)=>{x.moveTo(iL,iy-d*.2);x.bezierCurveTo(-50,-U*.62-d,-26,-U*1.12-d,4,-U*1.08-d);x.bezierCurveTo(34,-U*1.04-d,56,-U*.55-d,oL,oy-d*.4)};
    const shape=()=>{x.beginPath();lid();x.bezierCurveTo(56,L*.95,30,L*1.32,2,L*1.28);x.bezierCurveTo(-26,L*1.2,-50,L*.95,iL,iy);x.closePath()};
    if(shut){soft([iL,iy,-30,L+6,30,L+8,oL,oy+6],W?6:5,LA,.95);if(W)for(let i=0;i<9;i++){const k=.35+i/9*.62,X=iL+(oL-iL)*k,Y=iy+(L+2)*Math.sin(k*3)*.95;x.strokeStyle=hex(LA,.8);x.lineWidth=2.4;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+5*k,Y+8,X+12*k,Y+10);x.stroke()}
      soft([-56,-12,-20,-28,30,-28,64,-12],5,DP,.36);blob(2,-6,70,24,'#ffe0c0',.14)}
    else{
      shape();x.save();x.clip();const sg=x.createLinearGradient(0,-U*1.1,0,L*1.3);sg.addColorStop(0,'#b7a89c');sg.addColorStop(.42,'#e6ddd2');sg.addColorStop(1,'#efe6dc');x.fillStyle=sg;x.fillRect(-90,-70,180,120);blob(iL+4,iy-4,30,24,'#b0584a',.62);blob(oL,0,30,30,'#a06a58',.42);
      const ix=0,iyy=-U*.30+1,r=W?33:30;let g=x.createRadialGradient(ix,iyy+r*.25,2,ix,iyy,r);g.addColorStop(0,F.ir[2]);g.addColorStop(.62,F.ir[1]);g.addColorStop(.9,F.ir[0]);g.addColorStop(1,hex(F.ir[0],.55));x.fillStyle=g;x.beginPath();x.arc(ix,iyy,r,0,PI2);x.fill();
      for(let i=0;i<46;i++){const a=i/46*PI2+rr(.06),l=.55+R()*.35;x.strokeStyle=hex(R()<.55?F.ir[2]:F.ir[0],.34);x.lineWidth=1.6;x.beginPath();x.moveTo(ix+Math.cos(a)*r*.36,iyy+Math.sin(a)*r*.36);x.lineTo(ix+Math.cos(a)*r*l,iyy+Math.sin(a)*r*l);x.stroke()}
      blob(ix,iyy+r*.52,r*.8,r*.42,F.ir[2],.55);x.fillStyle='#0b0706';x.beginPath();x.arc(ix,iyy,r*.40,0,PI2);x.fill();
      g=x.createLinearGradient(0,-U*1.12,0,-U*.12);g.addColorStop(0,'rgba(24,10,10,.80)');g.addColorStop(1,'rgba(24,10,10,0)');x.fillStyle=g;x.fillRect(-90,-80,180,90);
      x.fillStyle='rgba(255,250,240,.95)';x.beginPath();x.ellipse(ix-s*10,iyy-9,7,7.8,0,0,PI2);x.fill();x.restore();
      // lids: lash line, crease, wet lower rim
      x.fillStyle=hex(LA,.95);x.beginPath();lid();x.lineTo(oL+(W?16:4),oy-(W?10:1));const T1=W?12:8.5;x.bezierCurveTo(56,-U*.66-T1,34,-U*1.06-T1,4,-U*1.10-T1*.9);x.bezierCurveTo(-26,-U*1.12-T1*.6,-48,-U*.66-3,iL,iy);x.fill();
      if(W)for(let i=0;i<8;i++){const k=i/7,X=18+k*52,Y=-U*(1.06-k*k*.80);x.strokeStyle=hex(LA,.85);x.lineWidth=2.6-k*.6;x.beginPath();x.moveTo(X,Y-4);x.quadraticCurveTo(X+6+4*k,Y-10,X+10+8*k,Y-18+k*2);x.stroke()}
      soft([-58,-U*.62-6,-24,-U*1.2-(W?17:12),32,-U*1.2-(W?16:11),oL-2,-U*.35-9],W?3.6:4.4,DP,.62);if(O)soft([-40,-U-22,0,-U-34,46,-U-24,84,-2],7,DP,.42*O);
      soft([iL+8,iy+4,-30,L*1.3+4,30,L*1.36+4,oL-4,oy+5],2.8,DP,.62);soft([iL+14,L+2,-24,L*1.3-2,26,L*1.34-2,oL-14,4],1.4,'#ffd9c4',.42);soft([-50,L+14,-20,L+27+O*8,24,L+26+O*8,52,L+12],5,SH,.24+.30*O);x.fillStyle='rgba(190,96,82,.85)';x.beginPath();x.ellipse(iL+6,iy-2,6,4,0,0,PI2);x.fill()}
    // brow, drawn hair by hair
    const bd=war?15:0,n=W?92:150;if(!(O>.9))for(let i=0;i<n;i++){const k=R(),X=-60+k*142,ar=W?-74:-70,Y=ar-(W?26:17)*Math.sin(Math.min(1,k*1.35)*1.75)+k*k*26+(1-k)*bd*1.5+(k>.5?-bd*.3:0),w=((W?5.6:9)*(1-k*k*.85)*(.55+.45*Math.min(1,k*6)))*F.bw,Y2=Y+rr(w),le=16+R()*10,an=-1.05+k*1.35+rr(.12);x.strokeStyle=hex(F.br,.42+R()*.35);x.lineWidth=(W?2.1:2.7);x.beginPath();x.moveTo(X,Y2);x.quadraticCurveTo(X+Math.cos(an)*le*.5,Y2+Math.sin(an)*le*.5-1,X+Math.cos(an*.6)*le,Y2+Math.sin(an*.6)*le);x.stroke()}
    if(war)soft([-74,-72,-80,-92,-74,-108],5,DP,.36);x.restore()}
  if(O)for(let i=0;i<4;i++)soft([px(-.042+i*.004),py(.158+i*.0085),px(-.015),py(.163+i*.0085+rr(.001)),px(.015),py(.162+i*.0085+rr(.001)),px(.043-i*.004),py(.158+i*.0085)],4.6,DP,.34*O);
  // nose light and shade, philtrum
  soft(q(0,.128,.0004,.108,0,.095),9,'#ffe6c4',.20);blob(px(.0015),py(.0925),20,17,'#ffeed8',.34);blob(px(0),py(.0808),58,15,SH,.42);soft(q(-.0028,.078,-.003,.0745,-.0033,.0715),3.4,SH,.20);soft(q(.0028,.078,.003,.0745,.0033,.0715),3.4,SH,.20);
  // lips
  const Lw=W?.0215:.0240,my=.0622,hu=W?.0064:.0046,hl=W?.0074:.0058,cu=war?-.0012:W?.0012:.0004,A=W?.72:.46;
  x.fillStyle=hex(F.lip,A);x.beginPath();x.moveTo(px(-Lw),py(my+cu));x.bezierCurveTo(px(-Lw*.6),py(my+hu*.72),px(-.007),py(my+hu*1.18),px(-.0035),py(my+hu*1.06));x.quadraticCurveTo(px(0),py(my+hu*.80),px(.0035),py(my+hu*1.06));x.bezierCurveTo(px(.007),py(my+hu*1.18),px(Lw*.6),py(my+hu*.72),px(Lw),py(my+cu));x.bezierCurveTo(px(Lw*.62),py(my-hl*.95),px(.008),py(my-hl*1.18),px(0),py(my-hl*1.16));x.bezierCurveTo(px(-.008),py(my-hl*1.18),px(-Lw*.62),py(my-hl*.95),px(-Lw),py(my+cu));x.fill();
  blob(px(0),py(my+hu*.42),88,18,DP,W?.24:.30);blob(px(.001),py(my-hl*.52),44,11,'#ffd8c4',W?.42:.24);soft([px(-Lw*1.02),py(my+cu*1.4),px(-Lw*.4),py(my-.0012),px(-.003),py(my+.0010),px(0),py(my-.0004)],3,DP,.88);soft([px(Lw*1.02),py(my+cu*1.4),px(Lw*.4),py(my-.0012),px(.003),py(my+.0010),px(0),py(my-.0004)],3,DP,.88);
  for(const s of[-1,1])blob(px(s*Lw*1.05),py(my+cu),13,11,DP,.42);blob(px(0),py(.0492),74,20,SH,.44);blob(px(0),py(.027),52,34,'#ffe2c0',.10);blob(px(0),py(.006),150,34,SH,.26);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const tex={},fgs={};
function face(type,u){const k=HASFACE[type],F=FACE[k],t=tex[k]||(tex[k]={open:draw('open',F),shut:draw('shut',F),war:draw('war',F)}),d=D[type];let g=fgs[type];
  if(!g){const p=Float32Array.from(raw(d.fpos,Int16Array),v=>v/160000),uv=Float32Array.from(raw(d.fuv,Int16Array),(v,i)=>v/1e5/.22+(i&1?0:.5)),[a,b]=d.fdim,I=[];for(let i=0;i<a-1;i++)for(let j=0;j<b-1;j++){const q=i*b+j;I.push(q,q+1,q+b,q+1,q+b+1,q+b)}
    g=fgs[type]=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(raw(d.fnrm,Int8Array),v=>v/127),3));g.setAttribute('mt',new T.BufferAttribute(new Float32Array(a*b).fill(1),1));g.setIndex(I)}
  const m=new T.Mesh(g,toon({u,vertexColors:false,map:t.open,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.renderOrder=1;m.receiveShadow=true;let next=Math.random()*4;m.userData.live=(n,war)=>{if(n>next+.13)next=n+1.6+Math.random()*3.4;m.material.map=n>next?t.shut:war?t.war:t.open};return m}
const line=ink(.0011,'#6a5048',true),line2=ink(.004,'#1c1412');
// parts: optional rigid pieces [bone, geometry, colour, matrix, glow, mat] for machines that stand like people
export function makeChar(type,scale=1,low=false,parts){
  const b=rig(!parts&&FACE[HASFACE[type]]?.f?.166:.185),key=parts?'P'+type:null;let geo;if(parts){geo=geos[key];if(!geo){const P=parts();geo=geos[key]=merge(P,b);const mt=[];for(const p of P)for(let i=0;i<p[1].attributes.position.count;i++)mt.push(p[5]??3);geo.setAttribute('mt',new T.Float32BufferAttribute(mt,1))}}else geo=geometry(type,low);
  const mat=toon(),g=new T.Group(),body=new T.SkinnedMesh(geo,mat),out=new T.SkinnedMesh(geo,parts?line2:line);body.add(b.hips);b.hips.updateMatrixWorld(true);const sk=new T.Skeleton(BONES.map(n=>b[n]));body.bind(sk,new T.Matrix4());out.bind(sk,new T.Matrix4());body.castShadow=body.receiveShadow=true;body.frustumCulled=out.frustumCulled=false;const piv=new T.Group();piv.add(body,out);g.add(piv);g.scale.setScalar(scale);
  let f=null;if(HASFACE[type]&&!parts){f=face(type,mat.userData.u);b.head.add(f)}const cur={};for(const n of BONES)cur[n]=[0,0,0];
  // sheathe(true) slides the blade into the scabbard at the hip (types with one), or hides the weapon of the others
  const HAS=!parts&&(type[0]=='h'||type[0]=='s'&&type[1]=='h'),sheathe=on=>{const w=b.wpn;if(!on==!c.sheathed)return;if(on){if(HAS){b.hips.add(w);w.position.copy(SHP).addScaledVector(SHD,-.108);c.sheathed=SHQ}else{w.scale.setScalar(.001);c.sheathed=w.quaternion.clone()}}else{b.foreR.add(w);w.position.set(0,-.29,0);w.scale.setScalar(1);c.sheathed=null}};
  const c={g,piv,b,nofoot:!!parts,sheathed:null,sheathe,u:mat.userData.u,line:out,face:f,cur,lift:0,two:0,drop:0,scale,spr:{t:Math.random()*9,v:{}},dispose(){sk.dispose();mat.dispose();f?.material.dispose()}};return c}
// where the scabbard sits in hip space, and the blade's direction inside it
const SHD=new T.Vector3(.10,-.30,-1).normalize(),SHP=new T.Vector3(.150,.085,.115),SHQ=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,1,0).cross(SHD).normalize(),SHD.clone().cross(new T.Vector3(0,1,0).cross(SHD)).normalize(),SHD));
