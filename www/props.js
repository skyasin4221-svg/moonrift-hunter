// Procedural surfaces for buildings, plus particles and flat combat effects.
import * as T from './three.module.min.js';
import {merge} from './kit.js';
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const OUT='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const K={wood:0,stone:1,tile:2,cloth:3,glow:4};

function noiseTex(){
  const n=256,d=new Uint8Array(n*n*4);
  const lat=s=>{const a=Float32Array.from({length:s*s},Math.random);return(x,y)=>{x*=s/n;y*=s/n;const i=x|0,j=y|0;let f=x-i,h=y-j;f=f*f*(3-2*f);h=h*h*(3-2*h);const q=(p,o)=>a[(p%s)+(o%s)*s];return(q(i,j)*(1-f)+q(i+1,j)*f)*(1-h)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*h}};
  const A=[4,8,16,32,64,128].map(lat),B=[8,16,32,64].map(lat);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0,a=.5,w=0,b=.5;for(const f of A){v+=f(x,y)*a;a*=.55}for(const f of B){w+=f(x,y)*b;b*=.5}const i=(y*n+x)*4;d[i]=Math.min(255,v/1.08*255);d[i+1]=Math.min(255,w/.94*255);d[i+3]=255}
  const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
export const NT=noiseTex(),time={value:0};

export function surf(){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0});
  m.onBeforeCompile=s=>{s.uniforms.nt={value:NT};s.uniforms.t=time;
    s.vertexShader='attribute float kind;attribute vec3 grain;varying float vK;varying vec3 vW,vN,vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=kind;vG=grain;vW=position;vN=normal;');
    s.fragmentShader='uniform sampler2D nt;uniform float t;varying float vK;varying vec3 vW,vN,vG;float gH;float gWet;\n'+s.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 an=abs(vN);vec2 q=an.y>.6?vW.xz:(an.x>an.z?vW.zy:vW.xy);gH=0.;gWet=0.;
      if(vK<.5){vec2 g=vG.y>.5?vec2(vW.y,vW.x+vW.z):vG.x>.5?vec2(vW.x,vW.z+vW.y):vec2(vW.z,vW.x+vW.y);
        float a=texture2D(nt,vec2(g.x*.035+vG.z,g.y*.75)).r,b=texture2D(nt,vec2(g.x*.012,g.y*2.3+vG.z)).g;gH=a*.65+b*.35;diffuseColor.rgb*=mix(.42,1.22,smoothstep(.28,.7,gH));
        if(false){gWet=smoothstep(.52,.62,texture2D(nt,vW.xz*.022+.3).g);diffuseColor.rgb*=1.-.35*gWet;}}
      else if(vK<1.5){float a=texture2D(nt,q*.11).r,b=texture2D(nt,q*.55).g;gH=a*.6+b*.4;diffuseColor.rgb*=mix(.55,1.25,gH);float mo=smoothstep(.47,.56,a+vN.y*.10-.05);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.17,.045)*(.6+b),mo*step(.15,vN.y)*.9);}
      else if(vK<2.5){float a=texture2D(nt,q*.3).r;gH=a*.4;diffuseColor.rgb*=mix(.6,1.3,a);}
      else if(vK<3.5){diffuseColor.rgb*=.85+.3*texture2D(nt,q*1.3).g;}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vK<.5?mix(.78,.12,gWet):vK<1.5?.85:vK<2.5?.42:.9;')
    .replace('#include <normal_fragment_maps>','if(vK<2.5){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(gH),hy=dFdy(gH);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);normal=normalize(abs(dt)*normal-gr*.035*(1.-gWet*.9));}')
    .replace('#include <opaque_fragment>','if(vK>3.5)outgoingLight=vColor*(.92+.08*sin(t*3.+vW.x*2.));else{float fr=pow(1.-max(dot(normalize(vViewPosition),normal),0.),4.);outgoingLight+=vec3(.30,.20,.42)*fr*.35*(vN.y*.5+.5);}\n#include <opaque_fragment>')};
  return m}

// part: [kind, geometry, colour, matrix, glow, grain direction]
export function build(list){
  const g=merge(list.map(p=>[0,p[1],p[2],p[3],p[4]||1])),k=[],gr=[];
  for(const p of list){const n=p[1].attributes.position.count,s=Math.random(),d=p[5]||'z';for(let i=0;i<n;i++){k.push(K[p[0]]);gr.push(d=='x'?1:0,d=='y'?1:0,s)}}
  g.setAttribute('kind',new T.Float32BufferAttribute(k,1));g.setAttribute('grain',new T.Float32BufferAttribute(gr,3));return g}
const box=(a,b,c)=>new T.BoxGeometry(a,b,c);
const tweak=(g,f)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)f(p,i);g.computeVertexNormals();return g};

export function roofGeo(w,d,h){
  const cols=Math.round(w/.36),nu=cols*4,nv=12,P=[],I=[];
  for(const s of[-1,1]){const b=P.length/3;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,e=Math.pow(Math.abs(u*2-1),3)*.55*v*v;P.push((u-.5)*w*(1+.03*v),h*Math.pow(1-v,1.5)+e+Math.max(0,Math.sin(u*cols*Math.PI*2))*.085,s*d/2*v)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,c=a+nu+1;if(s>0)I.push(a,c,a+1,c,c+1,a+1);else I.push(a,a+1,c,c,a+1,c+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
export function lantern(r){const p=[];for(let i=0;i<=20;i++){const a=i/20*Math.PI;p.push(new T.Vector2(Math.max(.1*r,Math.pow(Math.sin(a),.6)*r+(i%2?.04*r:0)),-Math.cos(a)*r*1.3))}return new T.LatheGeometry(p,14)}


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
