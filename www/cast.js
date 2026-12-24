// Builds people from the sculpted meshes in cast-data.js, and draws their faces.
import * as T from './three.module.min.js';
import D from './cast-data.js';
import {toon,ink,merge} from './kit.js';
import {BONES} from './anim.js';
const raw=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
const RIG=[['hips',null,0,.95,0],['spine','hips',0,.12,0],['head','spine',0,.47,0],['armL','spine',.185,.38,0],['foreL','armL',0,-.29,0],['armR','spine',-.185,.38,0],['foreR','armR',0,-.29,0],['wpn','foreR',0,-.29,0],['thighL','hips',.08,-.02,0],['shinL','thighL',0,-.44,0],['thighR','hips',-.08,-.02,0],['shinR','thighR',0,-.44,0],['coatL','hips',.09,.02,-.07],['coatR','hips',-.09,.02,-.07],['scarf1','spine',.03,.43,-.09],['scarf2','scarf1',0,-.05,-.42],['pony1','head',0,.155,-.13],['pony2','pony1',0,-.17,-.05]];
export function rig(){const b={};RIG.forEach(([n,p,x,y,z],i)=>{const o=new T.Bone();o.name=n;o.idx=i;o.position.set(x,y,z);b[n]=o;if(p)b[p].add(o)});b.hips.updateMatrixWorld(true);return b}
const geos={};
function geometry(type,low){const key=type+(low?'L':'');if(geos[key])return geos[key];const d=D[type];let g=geos[type];
  if(!g){const p=raw(d.pos,Int16Array),n=raw(d.nrm,Int8Array),c=raw(d.col,Uint8Array),gl=raw(d.glow,Uint8Array),k=p.length/3,P=new Float32Array(k*3),C=new Float32Array(k*3),A=new T.Color();for(let i=0;i<k;i++){for(let j=0;j<3;j++)P[i*3+j]=p[i*3+j]/32767*d.scale;A.setRGB(c[i*3]/255,c[i*3+1]/255,c[i*3+2]/255,T.SRGBColorSpace).multiplyScalar(gl[i]/50);A.toArray(C,i*3)}
    g=geos[type]=new T.BufferGeometry();const a=(q,x,s,z)=>g.setAttribute(q,new T.BufferAttribute(x,s,z));a('position',P,3);a('normal',Float32Array.from(n,v=>v/127),3);a('color',C,3);a('mt',Float32Array.from(raw(d.mat,Uint8Array)),1);a('skinIndex',raw(d.si,Uint8Array),4);a('skinWeight',raw(d.sw,Uint8Array),4,true);g.setIndex(new T.BufferAttribute(raw(d.idx,Uint16Array),1))}
  if(low&&d.low){const l=geos[key]=new T.BufferGeometry();for(const q in g.attributes)l.setAttribute(q,g.attributes[q]);l.setIndex(new T.BufferAttribute(raw(d.low,Uint16Array),1));return l}return g}

// ---- faces: 1024 px covers 22 cm across and up from the chin
const S=1024,px=x=>S/2+x/.22*S,py=y=>S-y/.22*S,IR={red:['#5c0f16','#d23420','#ff7a3e','#ffd08a','#2c060c','#8c88ab'],brown:['#2a1614','#5a3626','#8a5a3a','#c99a68','#160a0a','#3a2c2c']};
function draw(mode,iris){const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),I=IR[iris];x.lineCap=x.lineJoin='round';const LA='#2b1a24',war=mode=='war';
  for(const s of[-1,1]){x.save();x.translate(px(s*.0405),py(.1095));x.scale(s*1.24,1.24);
    if(mode=='shut'){x.strokeStyle=LA;x.lineWidth=15;x.beginPath();x.moveTo(-92,14);x.quadraticCurveTo(0,62,98,4);x.stroke();x.lineWidth=9;x.beginPath();x.moveTo(84,14);x.lineTo(112,2);x.stroke()}
    else{const t=war?-52:-78;x.beginPath();x.moveTo(-92,20);x.bezierCurveTo(-78,t*.75,-34,t-8,14,t);x.bezierCurveTo(62,t+6,92,t*.42,100,-12);x.bezierCurveTo(96,30,64,66,16,70);x.bezierCurveTo(-36,72,-72,52,-92,20);x.closePath();x.fillStyle='#fffaf6';x.fill();x.save();x.clip();
      const g=x.createLinearGradient(0,-80,0,80);[0,.42,.75,1].forEach((p,i)=>g.addColorStop(p,I[i]));x.fillStyle=g;x.beginPath();x.ellipse(4,0,53,74,0,0,7);x.fill();x.strokeStyle=I[4];x.lineWidth=7;x.stroke();x.fillStyle=I[4];x.beginPath();x.ellipse(4,-4,19,31,0,0,7);x.fill();x.globalAlpha=.7;x.fillStyle=I[3];x.beginPath();x.ellipse(4,40,24,11,0,0,7);x.fill();x.globalAlpha=1;
      x.fillStyle='#3a1a3a66';x.beginPath();x.moveTo(-110,-110);x.lineTo(120,-110);x.lineTo(120,t*.35);x.quadraticCurveTo(10,t+42,-110,t*.25+22);x.fill();x.restore();x.fillStyle='#fff';x.beginPath();x.ellipse(-s*17+4,t*.45+4,14,17,0,0,7);x.fill();x.beginPath();x.ellipse(s*20+4,30,7,8,0,0,7);x.fill();
      x.fillStyle=LA;x.beginPath();x.moveTo(-98,28);x.bezierCurveTo(-84,t*.85,-38,t-24,14,t-17);x.bezierCurveTo(66,t-10,96,t*.5-6,126,-34);x.bezierCurveTo(116,-14,112,-6,106,6);x.bezierCurveTo(94,-22,64,t+18,14,t+7);x.bezierCurveTo(-34,t+2,-72,t*.62+8,-98,28);x.fill();x.strokeStyle='#7a4650';x.lineWidth=5;x.beginPath();x.moveTo(-14,75);x.quadraticCurveTo(40,78,78,44);x.stroke();x.strokeStyle='#c98f88';x.beginPath();x.moveTo(-62,t-24);x.quadraticCurveTo(6,t-48,76,t-20);x.stroke()}
    x.fillStyle=I[5];x.beginPath();const b=war?22:0,o=war?-10:0;x.moveTo(-88,-128+b);x.quadraticCurveTo(0,-166+o,112,-126+o);x.quadraticCurveTo(4,-146+o,-84,-108+b);x.closePath();x.fill();x.restore()}
  x.fillStyle='#e9a490';x.beginPath();x.ellipse(px(.0012),py(.0735),11,5,0,0,7);x.fill();x.strokeStyle='#9c4640';x.lineWidth=6.5;x.beginPath();const y=war?[.0448,.0478,.0445]:[.0468,.0438,.0478];x.moveTo(px(-.012),py(y[0]));x.quadraticCurveTo(px(.001),py(y[1]),px(.013),py(y[2]));x.stroke();x.strokeStyle='#d98d7c';x.lineWidth=5;x.beginPath();x.moveTo(px(-.0045),py(.0395));x.quadraticCurveTo(px(0),py(.0382),px(.005),py(.0395));x.stroke();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const tex={};let fg;
function face(iris){const t=tex[iris]||(tex[iris]={open:draw('open',iris),shut:draw('shut',iris),war:draw('war',iris)}),h=D.hero;
  if(!fg){const p=raw(h.fpos,Float32Array),uv=new Float32Array(p.length/3*2);for(let i=0;i<p.length/3;i++){uv[i*2]=p[i*3]/.22+.5;uv[i*2+1]=p[i*3+1]/.22}fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(p,3));fg.setAttribute('uv',new T.BufferAttribute(uv,2));fg.setIndex(new T.BufferAttribute(raw(h.fidx,Uint16Array),1))}
  const m=new T.Mesh(fg,new T.MeshBasicMaterial({map:t.open,transparent:true,alphaTest:.02,polygonOffset:true,polygonOffsetFactor:-2}));m.renderOrder=1;let next=Math.random()*4;m.userData.live=(n,war)=>{if(n>next+.13)next=n+1.6+Math.random()*3.4;m.material.map=n>next?t.shut:war?t.war:t.open};return m}
const line=ink(.0027,'#1a1018'),line2=ink(.006,'#140e14');
const HASFACE={hero:'red',farmer:'brown',woman:'brown',smith:'brown',monk:'brown'};
// parts: optional rigid pieces [bone, geometry, colour, matrix, glow, mat] for machines that stand like people
export function makeChar(type,scale=1,low=false,parts){
  const b=rig(),key=parts?'P'+type:null;let geo;if(parts){geo=geos[key];if(!geo){const P=parts();geo=geos[key]=merge(P,b);const mt=[];for(const p of P)for(let i=0;i<p[1].attributes.position.count;i++)mt.push(p[5]??3);geo.setAttribute('mt',new T.Float32BufferAttribute(mt,1))}}else geo=geometry(type,low);
  const mat=toon(),g=new T.Group(),body=new T.SkinnedMesh(geo,mat),out=new T.SkinnedMesh(geo,parts?line2:line);body.add(b.hips);b.hips.updateMatrixWorld(true);const sk=new T.Skeleton(BONES.map(n=>b[n]));body.bind(sk,new T.Matrix4());out.bind(sk,new T.Matrix4());body.castShadow=true;body.frustumCulled=out.frustumCulled=false;const piv=new T.Group();piv.add(body,out);g.add(piv);g.scale.setScalar(scale);
  let f=null;if(HASFACE[type]&&!parts){f=face(HASFACE[type]);b.head.add(f)}const cur={};for(const n of BONES)cur[n]=[0,0,0];
  return{g,piv,b,u:mat.userData.u,line:out,face:f,cur,lift:0,two:0,drop:0,scale,spr:{t:Math.random()*9,v:{}},dispose(){sk.dispose();mat.dispose()}}}
