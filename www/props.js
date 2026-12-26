// Procedural surfaces for buildings, plus particles and flat combat effects.
import * as T from './three.module.min.js';
import {merge} from './kit.js';
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const OUT='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const K={wood:0,stone:1,tile:2,cloth:3,glow:4,thatch:5,gravel:6,flag:1.4};

// seeded so every player sees the same painted patterns
const seeded=q=>()=>(q=(q*16807)%2147483647)/2147483647;
const data=(d,n)=>{const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t};
function noiseTex(){
  const n=256,d=new Uint8Array(n*n*4),R=seeded(4242);
  const lat=s=>{const a=Float32Array.from({length:s*s},R),X=[];for(let x=0;x<n;x++){const u=x*s/n,i=u|0;let f=u-i;f=f*f*(3-2*f);X.push([i,(i+1)%s,f])}return(x,y)=>{const[i,i1,f]=X[x],[j,j1,h]=X[y];return(a[i+j*s]*(1-f)+a[i1+j*s]*f)*(1-h)+(a[i+j1*s]*(1-f)+a[i1+j1*s]*f)*h}};
  const A=[4,8,16,32,64,128].map(lat),B=[8,16,32,64].map(lat);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0,a=.5,w=0,b=.5;for(const f of A){v+=f(x,y)*a;a*=.55}for(const f of B){w+=f(x,y)*b;b*=.5}const i=(y*n+x)*4;d[i]=Math.min(255,v/1.08*255);d[i+1]=Math.min(255,w/.94*255);d[i+3]=255}
  return data(d,n)}
// cells: r = tone of the cell, g = distance to its edge (cracks, light webs, foam), b = second tone, a = distance to its centre
function cellTex(){
  const n=256,s=8,d=new Uint8Array(n*n*4),R=seeded(977),C=[];for(let i=0;i<s*s;i++)C.push([R()*.86+.07,R()*.86+.07,R(),R()]);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x*s/n,v=y*s/n,i=u|0,j=v|0;let a=9,b=9,c=null;for(let k=-1;k<2;k++)for(let l=-1;l<2;l++){const q=C[(i+k+s)%s+((j+l+s)%s)*s],e=Math.hypot(i+k+q[0]-u,j+l+q[1]-v);if(e<a){b=a;a=e;c=q}else if(e<b)b=e}const o=(y*n+x)*4;d[o]=c[2]*255;d[o+1]=Math.min(255,(b-a)*255);d[o+2]=c[3]*255;d[o+3]=Math.min(255,a*255)}
  return data(d,n)}
export const NT=noiseTex(),CT=cellTex(),time={value:0};

// ---- paint shared by the ground, the grass, the rocks and the buildings. TX is the texture read (plain in fragment shaders, fixed level in vertex shaders).
export const PAINT=`
vec3 grassTint(vec2 p,float fld,float fo){float a=TX(nt,p*.0105).r,b=TX(nt,p*.041+.3).g,c=TX(nt,p*.15+.7).r;
  vec3 g=mix(vec3(.045,.165,.008),vec3(.205,.400,.012),smoothstep(.34,.60,a*.45+b*.55));
  g=mix(g,vec3(.44,.53,.03),smoothstep(.50,.72,b*.55+c*.25+fld*.24)*.85);
  g=mix(g,vec3(.035,.150,.018),smoothstep(.57,.66,c*.7+a*.3)*.45);
  return mix(g,vec3(.040,.135,.012),fo*.45);}
vec3 rockPaint(vec3 p,vec3 n){vec3 an=abs(n);vec2 q=an.y>.72?p.xz:an.x>an.z?vec2(p.z,p.y*1.3):vec2(p.x,p.y*1.3);
  vec4 c=TX(ct,q*.055+vec2(p.y*.01)),e=TX(ct,q*.23+.37);float a=TX(nt,q*.09).r,b=TX(nt,q*vec2(.5,.9)).g,k=TX(nt,vec2(q.x*.8+q.y*.5,q.y*.35-q.x*.2)).r,f=TX(nt,q*2.3).g;
  vec3 r=mix(vec3(.205,.145,.105),vec3(.60,.465,.31),smoothstep(.12,.88,c.r*.40+e.r*.25+a*.25+k*.35-.10));r=mix(r,vec3(.38,.31,.30),smoothstep(.5,.8,c.b)*.45);
  r*=.72+.36*b+.26*f;r*=mix(1.,1.28,smoothstep(.56,.64,k));r*=mix(.34,1.,smoothstep(.0,.085,c.g+(b-.5)*.10))*mix(.62,1.,smoothstep(.0,.07,e.g+(f-.5)*.06));
  r*=mix(vec3(.74,.72,.80),vec3(1.16,1.08,.96),smoothstep(-.35,.75,n.y));float mo=smoothstep(.55,.62,a*.7+b*.3+n.y*.13-.05)*smoothstep(.10,.5,n.y)*smoothstep(1.2,2.4,p.y+b);return mix(r,mix(vec3(.075,.15,.012),vec3(.27,.34,.035),b*.6+f*.4),mo*.88);}
`;

// local = true: the grain attribute already holds coordinates in each part's own axes (see build), so timber turned at any angle keeps its grain
export function surf(local=false){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0});
  m.onBeforeCompile=s=>{s.uniforms.nt={value:NT};s.uniforms.ct={value:CT};s.uniforms.t=time;
    s.vertexShader='attribute float kind;attribute vec3 grain;varying float vK;varying vec3 vW,vN,vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=kind;vG=grain;vW=position;vN=normal;');
    s.fragmentShader='uniform sampler2D nt,ct;uniform float t;varying float vK;varying vec3 vW,vN,vG;float gH;float gWet;\n'+s.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 an=abs(vN);vec2 q=an.y>.6?vW.xz:(an.x>an.z?vW.zy:vW.xy);gH=0.;gWet=0.;
      if(vK<.5){vec2 g=${local?'vG.xy':'vG.y>.5?vec2(vW.y,vW.x+vW.z):vG.x>.5?vec2(vW.x,vW.z+vW.y):vec2(vW.z,vW.x+vW.y)'};
        float a=texture2D(nt,vec2(g.x*.035+vG.z,g.y*.75)).r,b=texture2D(nt,vec2(g.x*.012,g.y*2.3+vG.z)).g;gH=a*.65+b*.35;diffuseColor.rgb*=mix(.50,1.42,smoothstep(.28,.7,gH))*(.86+.3*fract(vG.z*7.));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.06,.80),max(vN.y,0.)*.8);}
      else if(vK<1.5){vec4 e=texture2D(ct,q*.19);float a=texture2D(nt,q*.11).r,b=texture2D(nt,q*.55).g;gH=a*.5+b*.5;diffuseColor.rgb*=mix(.62,1.40,b*.5+e.r*.35+a*.15)*mix(.55,1.,smoothstep(.0,.08,e.g));diffuseColor.rgb*=mix(vec3(.80,.80,.92),vec3(1.16,1.06,.90),smoothstep(-.2,.8,vN.y));float mo=smoothstep(.50,.60,a+vN.y*.14-.07)*(vK>1.2?.16*smoothstep(.55,.75,b):1.);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.10,.19,.012),vec3(.30,.38,.03),b),mo*step(.15,vN.y)*.8);}
      else if(vK<2.5){float a=texture2D(nt,q*.3).r;gH=a*.4;diffuseColor.rgb*=mix(.7,1.45,a);}
      else if(vK<3.5){diffuseColor.rgb*=.85+.3*texture2D(nt,q*1.3).g;}
      else if(vK>4.5&&vK<5.5){vec2 g=${local?'vG.xy':'vG.x>.5?vec2(vW.x,vW.y):vec2(vW.x+vW.z,vW.y)'};float a=texture2D(nt,vec2(g.x*1.3+vG.z,g.y*.12)).r,b=texture2D(nt,vec2(g.x*.12,g.y*.6)).g;gH=a;diffuseColor.rgb*=mix(.45,1.5,smoothstep(.28,.72,a*.65+b*.35));}
      else if(vK>5.5){vec2 c=vW.xz-vG.xy;float r=length(c),b=texture2D(nt,vW.xz*.9).g;gH=.5+.5*sin(r*16.+b*1.5);diffuseColor.rgb*=(.74+.30*gH)*(.8+.4*b);}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vK<.5?mix(.78,.12,gWet):vK<1.5?.85:vK<2.5?.42:.9;')
    .replace('#include <normal_fragment_maps>','if(vK<2.5||vK>4.5){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(gH),hy=dFdy(gH);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);normal=normalize(abs(dt)*normal-gr*.035*(1.-gWet*.9));}')
    .replace('#include <opaque_fragment>','if(vK>3.5&&vK<4.5)outgoingLight=vColor*(.92+.08*sin(t*3.+vW.x*2.));else{float fr=pow(1.-max(dot(normalize(vViewPosition),normal),0.),4.);outgoingLight+=diffuseColor.rgb*vec3(.9,.8,.6)*fr*.5*(vN.y*.5+.5);}\n#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>'surf'+local;return m}

// part: [kind, geometry, colour, matrix, glow, grain direction in the part's own axes, or [x,z] centre for raked gravel]
export function build(list,local=false){
  const g=merge(list.map(p=>[0,p[1],p[2],p[3],p[4]||1])),k=[],gr=[];
  for(const p of list){const n=p[1].attributes.position.count,s=Math.random(),d=p[5]||'z',q=p[1].attributes.position,th=p[0]=='thatch';for(let i=0;i<n;i++){k.push(K[p[0]]);const x=q.getX(i),y=q.getY(i),z=q.getZ(i);if(d.length>1)gr.push(d[0],d[1],s);else if(!local)gr.push(d=='x'?1:0,d=='y'?1:0,s);else if(th)gr.push(d=='x'?y:x+z,d=='x'?x+z:y,s);else if(d=='x')gr.push(x,y+z,s);else if(d=='y')gr.push(y,x+z,s);else gr.push(z,x+y,s)}}
  g.setAttribute('kind',new T.Float32BufferAttribute(k,1));g.setAttribute('grain',new T.Float32BufferAttribute(gr,3));return g}
const box=(a,b,c)=>new T.BoxGeometry(a,b,c);
const tweak=(g,f)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)f(p,i);g.computeVertexNormals();return g};

export function roofGeo(w,d,h){
  const cols=Math.round(w/(w<4?.28:.44)),nu=cols*4,nv=7,P=[],I=[];
  for(const s of[-1,1]){const b=P.length/3;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,e=Math.pow(Math.abs(u*2-1),3)*.55*Math.min(1,w/6.5)*v*v;P.push((u-.5)*w*(1+.03*v),h*Math.pow(1-v,1.5)+e+Math.max(0,Math.sin(u*cols*Math.PI*2))*.085*Math.min(1,w/6),s*d/2*v)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,c=a+nu+1;if(s>0)I.push(a,c,a+1,c,c+1,a+1);else I.push(a,a+1,c,c,a+1,c+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
export function lantern(r){const p=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI;p.push(new T.Vector2(Math.max(.1*r,Math.pow(Math.sin(a),.6)*r+(i%2?.04*r:0)),-Math.cos(a)*r*1.3))}return new T.LatheGeometry(p,10)}


// ---- particles (one draw call)
export function makeParts(scene,N=700){
  const pos=new Float32Array(N*3),col=new Float32Array(N*3),siz=new Float32Array(N),P=[];for(let i=0;i<N;i++){P.push({l:0});pos[i*3+1]=-99}
  const g=new T.BufferGeometry(),at=(n,a,k)=>g.setAttribute(n,new T.BufferAttribute(a,k));at('position',pos,3);at('tint',col,3);at('size',siz,1);
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{h:{value:800}},vertexShader:'attribute float size;attribute vec3 tint;varying vec3 c;uniform float h;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(90.,size*h/-p.z);gl_Position=projectionMatrix*p;}',fragmentShader:`varying vec3 c;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float d=p.x+p.y;if(d>1.)discard;gl_FragColor=vec4(d<.4?c*2.2+.3:c*1.5,1.);${OUT}}`});
  const obj=new T.Points(g,mat),C=new T.Color();obj.frustumCulled=false;scene.add(obj);let k=0;
  return{mat,obj,
    add(x,y,z,vx,vy,vz,life,size,c,grav=0,drag=2){C.set(c);pos.set([x,y,z],k*3);col.set([C.r,C.g,C.b],k*3);Object.assign(P[k],{l:life,m:life,vx,vy,vz,s:size,g:grav,d:drag});k=(k+1)%N},
    burst(p,n,c,sp=5,size=.16,up=2,life=.5){for(let i=0;i<n;i++){const a=rnd(0,6.283),s=sp*rnd(.3,1);this.add(p.x,p.y,p.z,Math.cos(a)*s,rnd(-.3,1)*up+up*.4,Math.sin(a)*s,life*rnd(.5,1.2),size*rnd(.5,1.2),c,6)}},
    update(dt){for(let i=0;i<N;i++){const p=P[i];if(p.l<=0)continue;p.l-=dt;if(p.l<=0){pos[i*3+1]=-99;siz[i]=0;continue}const f=Math.max(0,1-p.d*dt);p.vx*=f;p.vz*=f;p.vy=p.vy*f-p.g*dt;pos[i*3]+=p.vx*dt;pos[i*3+1]+=p.vy*dt;pos[i*3+2]+=p.vz*dt;siz[i]=p.s*Math.min(1,p.l/p.m*1.6)}for(const n of['position','tint','size'])g.attributes[n].needsUpdate=true}}}

// ---- flat effects: slash arcs, danger zones, rings, seals
const plane=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);
const V='varying vec2 p;void main(){p=vec2(position.x,position.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',H='varying vec2 p;uniform float k,arc,dir;uniform vec3 c;void main(){float r=length(p);vec4 o;';
const FX={
  slash:H+'float a=atan(p.x,p.y)*dir/arc+.5;if(a<0.||a>1.||r>1.)discard;float h=min(1.,k*2.4);if(a>h)discard;float tail=smoothstep(h-.85,h,a)*(1.-smoothstep(.45,1.,k));float th=.42*pow(sin(3.1416*clamp(a,.02,.98)),.7)*tail+.01;float e=(1.-r)/th;if(e>1.||tail<.05)discard;o=vec4(e<.3?vec3(2.):e<.62?c*1.8+.3:c*1.2,tail*(e<.62?1.:.6));',
  warn:H+'float a=abs(atan(p.x,p.y));if(r>1.||a>arc*.5)discard;float ed=step(.965,r)+(arc<6.2?step(arc*.5-.03/max(r,.15),a):0.);o=vec4(c*(ed>0.?1.6:1.),ed>0.?.95:step(r,k)*.42+.14);',
  ring:H+'float w=.22*(1.-k)+.015;if(r>1.||r<1.-w)discard;float e=(1.-r)/w;o=vec4(e<.4?c+1.:c*1.3,(1.-k)*(e<.4?1.:.6));',
  wave:H+'if(r>1.||length(p+vec2(0.,.36))<.98)discard;o=vec4(r>.9?vec3(2.):c*1.8+step(.8,r)*.5,1.-smoothstep(.8,1.,k));',
  seal:H+'if(r>1.)discard;float a=atan(p.x,p.y)+dir;float l=step(.93,r)+step(abs(r-.7),.018)+step(abs(fract(a*1.2732)-.5),.06)*step(.7,r)+step(abs(r-.38-.1*cos(a*6.)),.03);o=vec4(c*1.6,l>0.?.9*(1.-k*k):.12*(1.-k));'};
const fxMat={};for(const n in FX)fxMat[n]=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:n=='warn'?T.NormalBlending:T.AdditiveBlending,uniforms:{k:{value:0},arc:{value:6.3},dir:{value:1},c:{value:new T.Color()}},vertexShader:V,fragmentShader:FX[n]+`gl_FragColor=o;${OUT}}`});
export function fxMesh(kind,c,size,arc=6.3,dir=1){const m=new T.Mesh(plane,fxMat[kind].clone()),u=m.material.uniforms;u.arc.value=arc;u.dir.value=dir;u.c.value.set(c);m.scale.setScalar(size);m.renderOrder=kind=='warn'?1:3;return m}

// ---- plants. Each vertex has a colour, and fx = (tone between shaded underside and sunlit top, mode, sway in metres).
// mode 0: own colour. mode 1: leaf, painted from the tint of the plant. mode 2: petal, own colour times the tint.
const V3=(x,y,z)=>new T.Vector3(x,y,z),CL=c=>new T.Color(c),UP=V3(0,1,0);
let gs=seeded(31);const gr=(a=0,b=1)=>a+gs()*(b-a);
class Plant{constructor(){this.p=[];this.n=[];this.c=[];this.f=[]}
  v(p,n,c,t,m,s){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.c.push(c.r,c.g,c.b);this.f.push(t,m,s)}
  add(g,c,m,sw,t=0){const G=g.index?g.toNonIndexed():g,p=G.attributes.position,n=G.attributes.normal,a=V3(),b=V3();for(let i=0;i<p.count;i++)this.v(a.fromBufferAttribute(p,i),b.fromBufferAttribute(n,i),c,t,m,sw(a.y));return this}
  geo(){const g=new T.BufferGeometry(),A=(n,a,k)=>g.setAttribute(n,new T.Float32BufferAttribute(a,k));A('position',this.p,3);A('normal',this.n,3);A('color',this.c,3);A('fx',this.f,3);return g}}
const WHITE=CL('#fff'),treeSway=y=>Math.max(0,y-1)*.022;
const limb=(G,a,b,r0,r1,col,n=6,sw=treeSway)=>{const A=V3(...a),B=V3(...b),g=new T.CylinderGeometry(r1,r0,A.distanceTo(B)*1.04,n,1,true);g.applyMatrix4(new T.Matrix4().compose(A.clone().lerp(B,.5),new T.Quaternion().setFromUnitVectors(UP,B.clone().sub(A).normalize()),V3(1,1,1)));G.add(g,CL(col).multiplyScalar(1.45),0,sw)};
const bark=(G,h,r,lean,col,n=8)=>{for(let i=0;i<n;i++){const a=i/n*6.283,g=new T.ConeGeometry(r*.55,h*gr(.5,.9),3,1);g.translate(0,h*.3,0);g.rotateX(.10);g.rotateY(a);g.translate(Math.sin(a)*r*.75,-.25,Math.cos(a)*r*.75);G.add(g,CL(col).multiplyScalar(gr(.9,1.8)),0,()=>0)}};
// one broad painted leaf: centre crease, bright tip, dark base
const leafAt=(G,c,out,down,s,t,cc,w=.5,simple=false,sw=treeSway,m=1,col=WHITE)=>{const side=V3().crossVectors(out,down).normalize(),P=(d,l,o)=>c.clone().addScaledVector(down,d*s).addScaledVector(side,l*s).addScaledVector(out,o*s);
  const n=out.clone().multiplyScalar(.55).add(c.clone().sub(cc).normalize().multiplyScalar(.6)).add(V3(0,.25,0)).normalize(),nl=n.clone().addScaledVector(side,-.35).normalize(),nr=n.clone().addScaledVector(side,.35).normalize();
  const base=P(-.55,0,-.06),tip=P(.72,0,-.16),l1=P(-.12,-w,.0),r1=P(-.12,w,.0),mid=P(.04,0,.16),q=(a,b,d,N,ta,tb,td)=>{G.v(a,N,col,ta,m,sw(a.y));G.v(b,N,col,tb,m,sw(b.y));G.v(d,N,col,td,m,sw(d.y))};
  if(simple){q(base,l1,tip,nl,t-.16,t,t+.18);q(base,tip,r1,nr,t-.16,t+.18,t+.06);return}
  const l2=P(.34,-w*.78,-.04),r2=P(.34,w*.78,-.04);q(base,l1,mid,nl,t-.24,t-.02,t-.05);q(l1,l2,mid,nl,t-.02,t+.10,t-.05);q(l2,tip,mid,nl,t+.10,t+.20,t-.05);q(base,mid,r1,nr,t-.24,t+.03,t+.08);q(r1,mid,r2,nr,t+.08,t+.03,t+.18);q(r2,mid,tip,nr,t+.18,t+.03,t+.26)};
// a clump of overlapping leaves laid like shingles over a dark core
const leafClump=(G,x,y,z,r,rows,size,{sy=.72,lo=0,simple=false,w=.5,t0=.30,t1=.55,sw=treeSway,core=.84,m=1,col=WHITE}={})=>{const cc=V3(x,y-r*.5,z);if(core){const g=new T.IcosahedronGeometry(r*(core===true?.84:core),simple&&core===.84?0:1);g.scale(1,sy,1);g.translate(x,y,z);G.add(g,col,m,sw,.16+lo)}
  for(let k=0;k<rows;k++){const th=(.16+k/(rows-1||1)*(simple&&core===.84?1.72:2.2))+gr(-.08,.08),n=Math.max(3,Math.round(Math.sin(Math.min(th,1.6))*r*6.0/size/1.9)),ph=gr(0,6);for(let i=0;i<n;i++){const a=ph+i/n*6.283+gr(-.12,.12),st=Math.sin(th),ct=Math.cos(th),o=V3(Math.cos(a)*st,ct,Math.sin(a)*st),d=V3(Math.cos(a)*ct,-st,Math.sin(a)*ct);const c=V3(x+o.x*r*gr(.92,1.08),y+o.y*r*sy*gr(.95,1.08),z+o.z*r*gr(.92,1.08));o.applyAxisAngle(V3().crossVectors(o,d).normalize(),gr(-.25,.1));d.addScaledVector(o,gr(.0,.35)).normalize();leafAt(G,c,o,d,size*gr(.8,1.25),t0+lo+t1*(ct*.5+.5)+gr(-.07,.07),cc,w,simple,sw,m,col)}}};
const conifer=(G,H,R,tiers,br,fine)=>{for(let k=0;k<tiers;k++){const u=k/tiers,y=H*(.16+.80*Math.pow(u,.9)),r=R*Math.pow(1-u,.82)*gr(.92,1.08)+.12,n=Math.max(4,Math.round(br*(1-u*.55))),ph=gr(0,6);for(let i=0;i<n;i++){const a=ph+i/n*6.283+gr(-.1,.1),L=r*gr(.85,1.12),dr=L*(.52+.2*(1-u)),dx=Math.cos(a),dz=Math.sin(a),sx=-dz,sz=dx,wd=L*(fine?.30:.42),pt=(d,s,o)=>V3(dx*L*d+sx*wd*s,y-dr*d*d+o,dz*L*d+sz*wd*s),N=V3(dx*.55,.75,dz*.55).normalize(),nl=N.clone().add(V3(-sx*.4,0,-sz*.4)).normalize(),nr=N.clone().add(V3(sx*.4,0,sz*.4)).normalize(),b=.12+.32*u,q=(A,B,C,n,ta,tb,tc)=>{for(const[p,t]of[[A,ta],[B,tb],[C,tc]])G.v(p,n,WHITE,b+t,1,treeSway(p.y))};
      const root=pt(.02,0,.16),mid=pt(.55,0,.10),tip=pt(1.05,0,-.02);if(fine){const l=pt(.42,-.8,-.06),l2=pt(.82,-1.0,-.14),r1=pt(.42,.8,-.06),r2=pt(.82,1.0,-.14),m2=pt(.72,0,.06);q(root,l,mid,nl,-.12,.10,.10);q(mid,l2,m2,nl,.06,.36,.14);q(m2,pt(.8,-.42,-.03),tip,nl,.12,.2,.52);q(root,mid,r1,nr,-.12,.12,.18);q(mid,m2,r2,nr,.10,.18,.46);q(m2,tip,pt(.8,.42,-.03),nr,.16,.56,.30);q(root,l2,mid,nl,-.1,.3,.1);q(root,mid,r2,nr,-.1,.1,.36)}else{q(root,pt(.6,-1,-.1),tip,nl,-.1,.12,.42);q(root,tip,pt(.6,1,-.1),nr,-.1,.46,.2)}}}
  const g=new T.ConeGeometry(.16*R/1.6,H*.12,5);g.translate(0,H*.98,0);G.add(g,WHITE,1,treeSway,.6)};

export function floraGeos(q){gs=seeded(31);const mk=f=>{const G=new Plant();f(G);return G.geo()},R=q?1:.6,o={};
  const crownA=[[.1,3.5,.1,1.35],[1.55,3.1,.5,1.12],[-1.35,3.2,-.45,1.15],[.35,3.25,-1.5,1.08],[-.35,3.0,1.5,1.08],[.15,4.75,.05,1.22],[1.05,4.35,-.65,.95],[-.95,4.45,.6,.98],[1.2,2.5,-1.0,.8],[-1.3,2.45,.95,.8]],crownB=[[0,3.0,0,1.25],[1.1,2.9,.2,.95],[-1.0,3.2,.3,.95],[0,3.4,-1.0,.95],[.2,4.4,.1,1.1],[.5,3.6,.95,.9],[-.35,5.4,0,.85],[.7,4.9,-.4,.75]];
  const broad=(L,h,barkC)=>[mk(G=>{limb(G,[0,-.6,0],[.12,h*.55,.06],.36,.24,barkC,8);limb(G,[.12,h*.55,.06],[.1,h,.05],.24,.13,barkC,7);bark(G,1.3,.36,0,barkC,7);for(const l of L){limb(G,[.12,h*.62,.05],[l[0]*.75,l[1]-.35,l[2]*.75],.12,.05,barkC,4);leafClump(G,l[0],l[1],l[2],l[3],q?7:4,(q?.50:.74),{lo:(l[1]-3.6)*.09})}}),
    mk(G=>{limb(G,[0,-.6,0],[.1,h,.05],.34,.15,barkC,5);for(const l of L)leafClump(G,l[0],l[1],l[2],l[3]*1.02,q?4:3,q?.70:.98,{simple:true,lo:(l[1]-3.6)*.09})}),
    mk(G=>{limb(G,[0,-.6,0],[.1,h,.05],.34,.2,barkC,3);const c=[[0,3.2,0,2.25],[.1,4.7,0,1.5]];for(const l of c)leafClump(G,l[0],l[1],l[2],l[3],2,2.5,{simple:true,lo:(l[1]-3.6)*.10})})];
  o.broadA=broad(crownA,3.0,'#5a3826');o.broadB=broad(crownB,3.2,'#64422e');
  const crownC=crownA.map(l=>[l[0],l[1]+.5,l[2],l[3]]);
  o.cherry=[mk(G=>{limb(G,[0,-.6,0],[.25,1.6,.1],.34,.24,'#5a3a34',8);limb(G,[.25,1.6,.1],[-.1,3.6,.05],.24,.12,'#5a3a34',7);bark(G,1.1,.33,0,'#6a463e',7);for(const l of crownC){limb(G,[.1,1.9,.05],[l[0]*.8,l[1]-.35,l[2]*.8],.12,.05,'#5a3a34',4);leafClump(G,l[0]*1.12,l[1]-.1,l[2]*1.12,l[3]*.98,q?8:4,(q?.23:.5),{core:.8,simple:true,w:.62,t0:.38,t1:.5,sy:.66,lo:(l[1]-3.6)*.08})}}),mk(G=>{limb(G,[0,-.6,0],[.1,3,.05],.32,.13,'#5a3a34',5);for(const l of crownC)leafClump(G,l[0]*1.12,l[1]-.1,l[2]*1.12,l[3],q?5:4,q?.44:.62,{core:.8,simple:true,w:.62,t0:.38,sy:.66,lo:(l[1]-3.6)*.08})}),mk(G=>{limb(G,[0,-.6,0],[.1,3,.05],.32,.2,'#5a3a34',3);for(const l of[[0,3.1,0,2.4],[.1,4.4,0,1.6]])leafClump(G,l[0],l[1],l[2],l[3],3,1.5,{simple:true,w:.6,t0:.38,sy:.66})})];
  o.conifer=[mk(G=>{limb(G,[0,-.6,0],[0,8.4,0],.27,.04,'#5e3826',7);bark(G,1.0,.26,0,'#6a402a',6);conifer(G,8.6,2.05,q?12:8,q?12:9,true)}),mk(G=>{limb(G,[0,-.6,0],[0,6,0],.26,.08,'#5e3826',4);conifer(G,8.6,2.1,8,8,false)}),mk(G=>{limb(G,[0,-.6,0],[0,3,0],.26,.2,'#5e3826',3);for(let k=0;k<4;k++){const g=new T.ConeGeometry(2.0*(1-k*.21),3.0,6,1,true);g.translate(0,2.9+k*1.75,0);G.add(g,WHITE,1,treeSway,.22+k*.09)}})];
  const pads=[[1.6,3.0,.3,1.25],[-1.5,3.6,.1,1.3],[.5,4.95,0,1.45],[.2,3.9,1.4,1.0],[.3,4.2,-1.4,1.05]],bend=[[0,-.5,0],[.38,1.5,.1],[-.15,3.0,.2],[.45,4.6,0]];
  o.pine=[mk(G=>{for(let i=0;i<3;i++)limb(G,bend[i],bend[i+1],.30-i*.07,.23-i*.07,'#5a3a2c',7);for(const[x,y,z,r]of pads){limb(G,[.1,y-.9,.1],[x*.8,y-.1,z*.8],.09,.03,'#5a3a2c',4);leafClump(G,x,y,z,r,q?4:3,q?.44:.6,{sy:.34,w:.30,t0:.16,t1:.52});}}),mk(G=>{limb(G,[0,-.5,0],[.3,4.5,0],.28,.1,'#5a3a2c',4);for(const[x,y,z,r]of pads)leafClump(G,x,y,z,r,3,.85,{sy:.36,w:.34,simple:true,t0:.16})}),mk(G=>{limb(G,[0,-.5,0],[.3,4.5,0],.28,.1,'#5a3a2c',3);for(const[x,y,z,r]of pads.slice(0,3))leafClump(G,x,y,z,r*1.15,2,1.4,{sy:.36,simple:true,t0:.16})})];
  const culm=(G,k,n,s,simple)=>{for(let i=0;i<k;i++){const x=gr(-.85,.85),z=gr(-.85,.85),h=gr(5.8,8.8),lx=gr(-.9,.9),lz=gr(-.9,.9),a=[x,-.4,z],b=[x+lx*.3,h*.5,z+lz*.3],c=[x+lx,h,z+lz];limb(G,a,b,.07,.06,'#93a83a',simple?3:5);limb(G,b,c,.06,.02,'#a9b84a',simple?3:5);for(let j=0;j<n;j++){const u=.42+.58*(j+1)/n,X=x+lx*(.3+.7*(u-.5)*1.4),Z=z+lz*(.3+.7*(u-.5)*1.4);leafClump(G,X,h*u,Z,.62*(1.2-u*.5),2,s,{sy:.55,w:.20,core:false,simple:true,t0:.34})}}};
  o.bamboo=[mk(G=>culm(G,7,6,.50)),mk(G=>culm(G,5,4,.80,true)),mk(G=>culm(G,3,3,1.4,true))];
  // bushes, ferns, flowers, reeds
  const low=k=>y=>Math.max(0,y)*k;
  o.bush=mk(G=>{for(const[x,y,z,r]of[[0,.42,0,.55],[.5,.28,.15,.38],[-.45,.30,-.12,.42],[.1,.26,.48,.36]])leafClump(G,x,y,z,r,3,.30,{sy:.8,simple:!q,t0:.26,sw:low(.05)})});
  o.azalea=mk(G=>{leafClump(G,0,.34,0,.62,3,.34,{sy:.72,simple:true,t0:.2,sw:low(.04),m:0,col:CL('#3f7a1c')});for(let i=0;i<34;i++){const a=gr(0,6.28),h=Math.pow(gr(),.6),r=Math.sqrt(1-h*h*.9)*.66,c=V3(Math.cos(a)*r,.36+h*.46,Math.sin(a)*r),o_=c.clone().sub(V3(0,.2,0)).normalize();const s=V3().crossVectors(o_,UP).normalize(),d=V3().crossVectors(s,o_);const C=CL('#fff').multiplyScalar(gr(.7,1.15));for(let k=0;k<5;k++){const p=k*1.2566,e=p+.55,f=p-.55,R_=.085,P=(x,y,z)=>c.clone().addScaledVector(s,Math.cos(x)*y).addScaledVector(d,Math.sin(x)*y).addScaledVector(o_,z);G.v(P(0,0,.0),o_,C,0,2,.02);G.v(P(f,R_*.8,.03),o_,C,0,2,.02);G.v(P(e,R_*.8,.03),o_,C,0,2,.02)}}});
  o.fern=mk(G=>{for(let i=0;i<9;i++){const a=i*.698+gr(-.2,.2),L=gr(.55,.85),dx=Math.cos(a),dz=Math.sin(a);let p0=V3(0,0,0);const n=5;for(let k=0;k<n;k++){const u=(k+1)/n,w=.13*Math.sin(Math.min(1,u+.12)*2.9)+.01,p=V3(dx*L*u,.62*L*Math.sin(u*2.1),dz*L*u),N=V3(-dx*.2,1,-dz*.2).normalize(),s=V3(-dz,0,dx),q0=p0.clone(),t=.25+.5*u;for(const e of[-1,1]){const tip=p.clone().addScaledVector(s,e*w*1.7).add(V3(dx*.05,-.05,dz*.05));G.v(q0,N,WHITE,t-.2,1,.03*u);G.v(tip,N,WHITE,t+.25,1,.05*u);G.v(p,N,WHITE,t,1,.04*u)}p0=p}}});
  const stem=(G,x,z,h,c='#3f8a1c')=>{const n=V3(0,1,0),C=CL(c),a=gr(0,3.1),d=.012,dx=Math.cos(a)*d,dz=Math.sin(a)*d;G.v(V3(x*.8-dx,-.02,z*.8-dz),n,C,0,0,0);G.v(V3(x*.8+dx,-.02,z*.8+dz),n,C,0,0,0);G.v(V3(x,h,z),n,C,0,0,h*.25);for(let i=0;i<2;i++){const b=gr(0,6.28),l=gr(.10,.17);G.v(V3(x*.8,0,z*.8),n,C.clone().multiplyScalar(.7),0,0,0);G.v(V3(x*.8+Math.cos(b)*l+.03,l*1.1,z*.8+Math.sin(b)*l),n,C,0,0,.03);G.v(V3(x*.8+Math.cos(b)*l-.03,l*1.1,z*.8+Math.sin(b)*l),n,C,0,0,.03)}};
  // round daisies and cosmos
  o.daisy=mk(G=>{for(let i=0;i<(q?7:4);i++){const a=gr(0,6.28),r=Math.sqrt(gr())*.42,x=Math.cos(a)*r,z=Math.sin(a)*r,h=gr(.20,.36),s=gr(.052,.078);stem(G,x,z,h);const tx=gr(-.35,.35),tz=gr(-.35,.35),N=V3(tx,1,tz).normalize(),C=CL('#fff').multiplyScalar(gr(.78,1.12)),n=6;for(let k=0;k<n;k++){const p=k/n*6.283,P=(b,R_,y)=>V3(x+Math.cos(b)*R_,h+y-(Math.cos(b)*tx+Math.sin(b)*tz)*R_,z+Math.sin(b)*R_);G.v(P(p,0,0),N,C,0,2,h*.25);G.v(P(p-.46,s,.012),N,C,0,2,h*.25);G.v(P(p+.46,s,.012),N,C,0,2,h*.25)}const Y=CL('#ffc21c');for(let k=0;k<3;k++){const p=k*2.094,P=b=>V3(x+Math.cos(b)*s*.36,h+.016,z+Math.sin(b)*s*.36);G.v(V3(x,h+.035,z),N,Y,0,0,h*.25);G.v(P(p+2.094),N,Y,0,0,h*.25);G.v(P(p),N,Y,0,0,h*.25)}}});
  // tall flower spikes
  o.spike=mk(G=>{for(let i=0;i<(q?4:3);i++){const a=gr(0,6.28),r=Math.sqrt(gr())*.34,x=Math.cos(a)*r,z=Math.sin(a)*r,h=gr(.48,.8);stem(G,x,z,h*.5);for(let k=0;k<5;k++){const y=h*(.38+k*.14),R_=.062*(1-k*.17),C=CL('#fff').multiplyScalar(.75+k*.12);for(let j=0;j<4;j++){const p=j*1.571+k*.8,P=(b,rr,yy)=>V3(x+Math.cos(b)*rr,y+yy,z+Math.sin(b)*rr),n=V3(Math.cos(p),.6,Math.sin(p)).normalize();G.v(P(p,0,.10),n,C,0,2,h*.2);G.v(P(p+.8,R_,-.01),n,C,0,2,h*.2);G.v(P(p-.8,R_,-.01),n,C,0,2,h*.2)}}}});
  const blades=(G,n,h0,h1,sp,w,c0,c1,sw)=>{for(let i=0;i<n;i++){const a=gr(0,6.28),r=gr(0,.16),x=Math.cos(a)*r,z=Math.sin(a)*r,h=gr(h0,h1),l=sp*gr(.5,1.2)*h,s=V3(-Math.sin(a),0,Math.cos(a)).multiplyScalar(w),N=V3(Math.cos(a)*.3,1,Math.sin(a)*.3).normalize(),A=CL(c0),B=CL(c1).multiplyScalar(gr(.8,1.2)),P=(u,k)=>V3(x+Math.cos(a)*l*u*u,h*(u-.12*u*u*sp),z+Math.sin(a)*l*u*u).addScaledVector(s,k),q_=(p,c,u)=>G.v(p,N,c,0,0,sw*u*u*h),M_=A.clone().lerp(B,.6);q_(P(0,-1),A,0);q_(P(0,1),A,0);q_(P(.5,.8),M_,.5);q_(P(0,-1),A,0);q_(P(.5,.8),M_,.5);q_(P(.5,-.8),M_,.5);q_(P(.5,-.8),M_,.5);q_(P(.5,.8),M_,.5);q_(P(1,0),B,1)}};
  o.tuft=mk(G=>blades(G,q?16:9,.45,.95,.42,.014,'#4a8a10','#c8cc34',.22));
  o.pampas=mk(G=>{blades(G,q?15:9,.7,1.25,.5,.012,'#7a8a28','#cdb45a',.2);for(let i=0;i<5;i++){const a=gr(0,6.28),h=gr(1.35,1.9),l=gr(.2,.5),x=Math.cos(a)*l,z=Math.sin(a)*l,b=V3(0,0,0),t=V3(x,h,z),N=V3(0,1,0),C=CL('#c8a860'),s=V3(-Math.sin(a),0,Math.cos(a));G.v(b.clone().addScaledVector(s,-.01),N,C,0,0,0);G.v(b.clone().addScaledVector(s,.01),N,C,0,0,0);G.v(t,N,C,0,0,h*.2);for(let k=0;k<8;k++)for(const e of[-1,1]){const u=.72+k*.04,p=V3(x*u,h*u,z*u),D=CL(k%2?'#fff0d4':'#ecd2a6'),o_=V3(x,0,z).normalize(),w_=.062*(1-Math.abs(k-3)*.12);G.v(p,N,D,0,0,h*.18);G.v(p.clone().addScaledVector(s,e*w_).add(V3(o_.x*.06,.10,o_.z*.06)),N,D,0,0,h*.2);G.v(p.clone().add(V3(o_.x*.08,.20,o_.z*.08)),N,D,0,0,h*.22)}}});
  o.reed=mk(G=>{blades(G,q?14:8,1.0,1.9,.22,.018,'#3f7a18','#a8c040',.16);for(let i=0;i<4;i++){const a=gr(0,6.28),r=gr(.05,.25),h=gr(1.3,1.8),g=new T.CylinderGeometry(.035,.035,.26,5);g.translate(Math.cos(a)*r,h,Math.sin(a)*r);G.add(g,CL('#6a3c1c'),0,()=>.12);const s=new T.CylinderGeometry(.008,.01,h,3,1,true);s.translate(Math.cos(a)*r,h/2,Math.sin(a)*r);G.add(s,CL('#7a9a34'),0,low(.08))}});
  o.lily=mk(G=>{for(let i=0;i<4;i++){const a=i*1.6+gr(-.3,.3),r=i?gr(.55,.95):0,g=new T.CircleGeometry(gr(.24,.42),10,gr(0,6),5.75);g.rotateX(-1.5708);g.translate(Math.cos(a)*r,.03+i*.004,Math.sin(a)*r);G.add(g,CL(i%2?'#5c9a24':'#7cb430'),0,()=>0)}for(let k=0;k<12;k++){const a=k*1.047+(k>5?.5:0),R_=k>5?.10:.17,y=k>5?.20:.14,p=b=>V3(Math.cos(b)*R_*.55+.15,.10,Math.sin(b)*R_*.55+.1),n=V3(Math.cos(a)*.4,.9,Math.sin(a)*.4);G.v(V3(.15,.05,.1),n,WHITE,0,2,0);G.v(p(a-.5),n,WHITE,0,2,0);G.v(V3(.15+Math.cos(a)*R_,y,.1+Math.sin(a)*R_),n,WHITE,0,2,0);G.v(V3(.15,.05,.1),n,WHITE,0,2,0);G.v(V3(.15+Math.cos(a)*R_,y,.1+Math.sin(a)*R_),n,WHITE,0,2,0);G.v(p(a+.5),n,WHITE,0,2,0)}});
  return o}

// ---- chiselled rocks: small convex hulls with flat faces and worn, lighter edges
const hull=(n,sx,sy,sz)=>{const P=[];let g=0;while(P.length<n&&g++<4000){const y=1-2*(P.length+.5)/n,a=P.length*2.4+gr(-.5,.5),r=Math.sqrt(1-y*y),k=gr(.80,1.1);P.push(V3(Math.cos(a)*r*k*sx,(y+gr(-.1,.1))*k*sy,Math.sin(a)*r*k*sz))}const T3=[],N=V3(),e=V3(),f=V3();
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){N.crossVectors(e.subVectors(P[j],P[i]),f.subVectors(P[k],P[i])).normalize();const d=N.dot(P[i]);let a=0,b=0;for(let m=0;m<n&&!(a&&b);m++){if(m==i||m==j||m==k)continue;const s=N.dot(P[m])-d;if(s>1e-6)a++;else b++}if(a&&b)continue;T3.push(a?[P[i],P[k],P[j]]:[P[i],P[j],P[k]])}return T3};
export function rockGeo(kind=0){const p=[],n=[],c=[],b=[],put=(T3,m)=>{for(const t of T3){const q=t.map(v=>v.clone().applyMatrix4(m)),N=V3().crossVectors(q[1].clone().sub(q[0]),q[2].clone().sub(q[0])),ar=N.length();N.divideScalar(ar||1);const k=gr(.80,1.18);q.forEach((v,i)=>{p.push(v.x,v.y,v.z);n.push(N.x,N.y,N.z);c.push(k,k,k);const h=ar/(q[(i+1)%3].distanceTo(q[(i+2)%3])||1);b.push(i==0?h:0,i==1?h:0,i==2?h:0)})}},M=(x,y,z,a=0,s=1,r=0)=>new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(r,a,0)),V3(s,s,s));
  gs=seeded(100+kind*37);
  if(kind==0){put(hull(34,1.1,.85,.95),M(0,.25,0));put(hull(20,.6,.5,.55),M(.85,-.02,.45,1));put(hull(16,.5,.4,.5),M(-.75,-.05,.6,2))}
  else if(kind==1){put(hull(30,1.25,.62,.9),M(0,.15,0));put(hull(24,.8,.6,.7),M(-.45,.55,-.1,.8));put(hull(16,.5,.42,.5),M(.95,.0,-.55,2))}
  else if(kind==2){put(hull(32,.72,1.5,.66),M(0,.8,0,0,1,.08));put(hull(22,.55,.9,.5),M(.62,.3,.25,1,1,-.1));put(hull(16,.6,.5,.6),M(-.55,.05,.4,2))}
  else if(kind==3)put(hull(12,.5,.28,.42),M(0,.08,0));                                // pebble
  else for(const l of [[0,3.2,0,2.0,4.6,1.8],[1.6,2.0,.7,1.6,3.4,1.5],[-1.5,1.7,-.5,1.6,3.0,1.6],[.3,1.5,-1.7,1.5,2.7,1.3],[-.5,1.0,1.8,1.6,2.0,1.3],[2.6,.2,-.7,1.4,1.5,1.3],[-2.7,.1,.9,1.3,1.4,1.3],[.9,5.6,.2,1.1,2.4,1.0]])put(hull(26,l[3],l[4],l[5]),M(l[0],l[1],l[2],l[1],1,l[0]*.05)); // sea stack
  const g=new T.BufferGeometry(),A=(k,a)=>g.setAttribute(k,new T.Float32BufferAttribute(a,3));A('position',p);A('normal',n);A('color',c);A('bc',b);return g}
export function thatchGeo(w,d,h){const P=[],I=[],nu=26,L=7;for(let k=0;k<L;k++){const u0=k/L,u1=(k+1.35)/L,ring=(u,dy,e)=>{const a=P.length/3;for(let i=0;i<nu*4;i++){const s=i/nu|0,f=(i%nu)/nu,r=1-u,W=w/2*(1-u*.42)+.0,D=d/2*r+.04;let x,z;if(s==0){x=-W+2*W*f;z=D}else if(s==1){x=W;z=D-2*D*f}else if(s==2){x=W-2*W*f;z=-D}else{x=-W;z=-D+2*D*f}const j=e*gr(-.05,.10);P.push(x*(1+j*.10),h*Math.pow(u,.92)+dy-j*1.1,z*(1+j*.10))}return a};const e=k==0?1.6:1,b=ring(u0,k==0?-.02:.0,e),t=ring(Math.min(1,u1),-.13,0),under=k==0?ring(.07,-.24,.2):null,n=nu*4;for(let i=0;i<n;i++){const j=(i+1)%n;I.push(b+i,b+j,t+j,b+i,t+j,t+i);if(under!=null)I.push(under+i,under+j,b+j,under+i,b+j,b+i)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const G=g.toNonIndexed();G.computeVertexNormals();return G}
export function boatGeo(L=5.2,B=1.5,H=.72){const P=[],I=[],n=14,m=9;const sec=(o)=>{const a=P.length/3;for(let i=0;i<=n;i++){const u=i/n*2-1,w=B/2*Math.pow(1-Math.pow(Math.abs(u),2.6),.62)+.03,sheer=.42*Math.pow(Math.abs(u),2.4),keel=.34*Math.pow(Math.abs(u),3.2);for(let j=0;j<=m;j++){const v=j/m*2-1,c=Math.pow(Math.abs(v),.8),y=Math.pow(Math.abs(v),2.3)*(H+sheer-keel)+keel;P.push(Math.sign(v)*(c*w-(o?.06:0)*c),y+(o?.06*(1-Math.abs(v)):0),u*L/2*(o?.975:1))}}return a};const a=sec(0),b=sec(1),k=m+1;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const p=a+i*k+j,q=b+i*k+j;I.push(p,p+1,p+k,p+1,p+k+1,p+k,q,q+k,q+1,q+1,q+k,q+k+1)}for(let i=0;i<n;i++)for(const j of[0,m]){const p=a+i*k+j,q=b+i*k+j;if(j)I.push(p,q,p+k,q,q+k,p+k);else I.push(p,p+k,q,q,p+k,q+k)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const G=g.toNonIndexed();G.computeVertexNormals();return G}
