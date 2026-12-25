// Adds a lighter index list for phones. Same vertices, fewer triangles.
import {MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';
await S.ready;const f=new URL('../www/hero-data.js',import.meta.url),t=fs.readFileSync(f,'utf8'),i=t.indexOf('{'),D=JSON.parse(t.slice(i,t.lastIndexOf('}')+1));
const u=(s,A)=>{const b=Buffer.from(s,'base64');return new A(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const p=Float32Array.from(u(D.pos,Int16Array),v=>v/32767*D.scale),c=u(D.col,Uint8Array),n=u(D.nrm,Int8Array),k=p.length/3,at=new Float32Array(k*6);
for(let j=0;j<k;j++)for(let q=0;q<3;q++){at[j*6+q]=c[j*3+q]/255;at[j*6+3+q]=n[j*3+q]/127}
const mt=u(D.mat,Uint8Array),lock=Uint8Array.from(mt,m=>m==1?1:0); // never simplify the face
const idx=Uint32Array.from(u(D.idx,Uint16Array)),[o,e]=S.simplifyWithAttributes(idx,p,3,at,6,[.6,.6,.6,.25,.25,.25],lock,50000*3,.01,[]);
D.low=Buffer.from(Uint16Array.from(o).buffer).toString('base64');fs.writeFileSync(f,t.slice(0,i)+JSON.stringify(D)+';\n');console.log('full',idx.length/3,'phone',o.length/3,'error',e);
