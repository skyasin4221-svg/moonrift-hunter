// Simplifies every character, drops unused vertices and writes one data file.
import {MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';await S.ready;const HU=new Set(['hero','he1','he2','she1','she3','master']);
const u=(s,A)=>{const b=Buffer.from(s,'base64');return new A(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))},B=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64'),out={};
const T={hero:[60000,24000],he1:[34000],he2:[36000],she1:[36000],she3:[42000],master:[26000],raider:[9500],lancer:[9500],archer:[9000],brute:[10000],farmer:[8000],woman:[8500],smith:[8500],monk:[8500]};
for(const n in T){const t=fs.readFileSync(`out/${n}.js`,'utf8'),i=t.indexOf('{'),D=JSON.parse(t.slice(i,t.lastIndexOf('}')+1)),p=Float32Array.from(u(D.pos,Int16Array),v=>v/32767*D.scale),c=u(D.col,Uint8Array),nr=u(D.nrm,Int8Array),mt=u(D.mat,Uint8Array),k=p.length/3,at=new Float32Array(k*6);
  for(let j=0;j<k;j++)for(let q=0;q<3;q++){at[j*6+q]=c[j*3+q]/255;at[j*6+3+q]=nr[j*3+q]/127}
  const lock=Uint8Array.from(mt,(m,j)=>m==1&&p[j*3+1]>1.545&&p[j*3+2]>.03&&Math.abs(p[j*3])<.08&&HU.has(n)?1:0),idx=Uint32Array.from(u(D.idx,Uint16Array)),L=T[n].map(tg=>S.simplifyWithAttributes(idx,p,3,at,6,HU.has(n)?[.6,.6,.6,.25,.25,.25]:[.35,.35,.35,.12,.12,.12],lock,Math.min(tg*3,idx.length),HU.has(n)?.03:.06,HU.has(n)?[]:['Permissive'])[0]);
  const map=new Int32Array(k).fill(-1),keep=[];for(const l of L)for(const v of l)if(map[v]<0){map[v]=keep.length;keep.push(v)}
  const pick=(s,A,w)=>{const a=u(s,A),o=new A(keep.length*w);keep.forEach((v,j)=>{for(let q=0;q<w;q++)o[j*w+q]=a[v*w+q]});return B(o)};
  const o={scale:D.scale,pos:pick(D.pos,Int16Array,3),nrm:pick(D.nrm,Int8Array,3),col:pick(D.col,Uint8Array,3),glow:pick(D.glow,Uint8Array,1),mat:pick(D.mat,Uint8Array,1),si:pick(D.si,Uint8Array,4),sw:pick(D.sw,Uint8Array,4),idx:B(Uint16Array.from(L[0],v=>map[v]))};if(L[1])o.low=B(Uint16Array.from(L[1],v=>map[v]));
  if(n=='hero'){o.fpos=D.fpos;o.fnrm=D.fnrm;o.fidx=D.fidx}out[n]=o;console.log(n,keep.length,L.map(l=>l.length/3).join(' / '))}
fs.writeFileSync('../www/cast-data.js','// Character meshes, packed. Made by hero/folk.py and hero/pack.mjs.\nexport default '+JSON.stringify(out)+';\n');console.log((fs.statSync('../www/cast-data.js').size/1e6).toFixed(2)+' MB');
