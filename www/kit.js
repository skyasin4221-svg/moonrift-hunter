// Shared look: cel shading, ink outlines and small geometry helpers.
import * as T from './three.module.min.js';

export const ramp=(()=>{const t=new T.DataTexture(new Uint8Array([105,105,190,255]),4,1,T.RedFormat);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})();

export function toon({rim,...o}={}){
  const m=new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp,...o});
  const u=m.userData.u={uFlash:{value:0},uEcho:{value:0},uDis:{value:0},uRim:{value:new T.Color(rim||'#c3b2ff')}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader='attribute float mt;varying float vM;varying vec3 vNW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=mt;').replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\nvNW=inverseTransformDirection(normalize(transformedNormal),viewMatrix);');
    s.fragmentShader='varying float vM;varying vec3 vNW;uniform float uFlash,uEcho,uDis;uniform vec3 uRim;float hs(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*43758.5);}\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    float rim=smoothstep(.66,.72,1.-max(dot(normalize(vViewPosition),normal),0.));
    vec3 vv=normalize(vViewPosition);
    if(vM>.5&&vM<1.5){outgoingLight=max(outgoingLight,diffuseColor.rgb*vec3(.78,.56,.57))*1.12;rim*=.45;}
    else if(vM>1.5&&vM<2.5){outgoingLight=max(outgoingLight,diffuseColor.rgb*vec3(.34,.32,.46));float hy=vNW.y+.05*sin(vNW.x*34.+vNW.z*29.);outgoingLight+=diffuseColor.rgb*vec3(.5,.48,.55)*smoothstep(.50,.54,hy)*(1.-smoothstep(.66,.70,hy));rim*=.7;}
    else if(vM>2.5&&vM<3.5){vec3 rr=reflect(-vv,normal);float e=smoothstep(.25,.3,rr.y)*(1.-smoothstep(.62,.66,rr.y))+.5*smoothstep(-.45,-.4,rr.y)*(1.-smoothstep(-.2,-.15,rr.y));outgoingLight=max(outgoingLight,diffuseColor.rgb*vec3(.42,.34,.36))+diffuseColor.rgb*e*.9;}
    else if(vM>3.5){float e=smoothstep(.86,.9,reflect(-vv,normal).y);outgoingLight+=vec3(.20,.17,.2)*e;}
    outgoingLight+=uRim*rim*.7*(normal.y*.5+.5);
    outgoingLight=mix(outgoingLight,vec3(.004,.05,.065)+outgoingLight*vec3(.08,.32,.34)+rim*vec3(.1,.95,.78),uEcho);
    outgoingLight=mix(outgoingLight,vec3(1.,.93,.8),uFlash);
    if(uDis>0.){float n=hs(vViewPosition*16.);if(n<uDis)discard;if(n<uDis+.12)outgoingLight=mix(vec3(1.,.55,.15),vec3(.2,1.,.85),uEcho);}
    #include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'toonx';
  return m;
}
export function ink(w=.014,col='#06151a'){
  const m=new T.MeshBasicMaterial({color:col,side:T.BackSide});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${w.toFixed(4)};`)};
  m.customProgramCacheKey=()=>'ink'+w;
  return m;
}

// ---- geometry helpers
const M=(p=[0,0,0],r=[0,0,0],s=[1,1,1])=>new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new T.Vector3(...(s.length?s:[s,s,s])));
const ball=(r=1,a=16,b=12)=>new T.SphereGeometry(r,a,b);
const cap=(r,l)=>new T.CapsuleGeometry(r,l,4,10);
const cyl=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n);
export function spike(r,len,bend=0,n=6){const g=new T.ConeGeometry(r,len,n,5);g.translate(0,len/2,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const k=Math.max(0,p.getY(i)/len);p.setZ(i,p.getZ(i)+bend*k*k)}g.computeVertexNormals();return g}
export function blade(pts,d=.02){const s=new T.Shape();s.moveTo(...pts[0]);for(const p of pts.slice(1))p.length===2?s.lineTo(...p):s.quadraticCurveTo(...p);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1,curveSegments:10});g.translate(0,0,-d/2);return g}

export function merge(parts,bones){
  const P=[],N=[],C=[],I=[],SI=[],SW=[];const v=new T.Vector3(),c=new T.Color(),nm=new T.Matrix3();
  for(const [b,g,col,m,glow=1] of parts){
    const mat=bones?bones[b].matrixWorld.clone().multiply(m||M()):(m||M());nm.getNormalMatrix(mat);
    const o=P.length/3,p=g.attributes.position,n=g.attributes.normal;c.set(col).multiplyScalar(glow);
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(mat);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b);if(bones){SI.push(bones[b].idx,0,0,0);SW.push(1,0,0,0)}}
    if(g.index)for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i)+o);else for(let i=0;i<p.count;i++)I.push(i+o);
  }
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));
  if(bones){G.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));G.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4))}
  G.setIndex(I);return G;
}
export {M,ball,cap,cyl};

