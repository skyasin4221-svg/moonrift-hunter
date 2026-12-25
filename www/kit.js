// Shared look: painted shading, thin outlines and small geometry helpers.
import * as T from './three.module.min.js';

// Painted shading with form: a soft light ramp with one gentle step, warm light into cool shade, and a surface
// look per vertex from the 'mt' attribute: 0 cloth, 1 skin, 2 hair, 3 metal, 4 leather or lacquer.
// mt + .3 (0.3 or 4.3) marks the main dyed cloth or lacquer, the only part that uTint recolours.
// uniforms in mat.userData.u: uFlash, uEcho, uDis (0..1), uRim (colour), uTint (colour, black = leave as it is).
const PARS=`varying float vM;varying vec3 vNW,vOP,vON;uniform float uFlash,uEcho,uDis;uniform vec3 uRim,uTint;float mk,kd=1.;vec3 hT;
float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const LIGHT=`varying vec3 vViewPosition;struct ToonMaterial{vec3 diffuseColor;};
vec3 painted(float d){ // d is N.L; one soft painterly step laid over a smooth falloff
  float s=mix(smoothstep(-.12,.95,d),.62*smoothstep(-.04,.16,d)+.38*smoothstep(.36,.72,d),.55);
  if(mk==1.)return vec3(mix(smoothstep(-.34,.85,d),s,.45),mix(smoothstep(-.16,.92,d),s,.55),mix(smoothstep(-.10,.95,d),s,.6));
  if(mk==2.)return vec3(smoothstep(-.3,1.,d));
  return vec3(s)+vec3(.035,.012,0.)*smoothstep(-.12,.06,d)*(1.-smoothstep(.06,.4,d));}
void RE_Direct_Toon(const in IncidentLight L,const in vec3 P,const in vec3 N,const in vec3 V,const in vec3 CN,const in ToonMaterial m,inout ReflectedLight r){
  float d=dot(N,L.direction);r.directDiffuse+=painted(d)*L.color*BRDF_Lambert(m.diffuseColor);
  vec3 H=normalize(L.direction+V);float nh=max(dot(N,H),0.),l=smoothstep(-.05,.25,d),fr=0.;
  if(mk==1.)r.directSpecular+=L.color*l*(pow(nh,22.)*.022+pow(nh,90.)*.030);
  else if(mk==2.){vec3 a=normalize(hT+N*(.10+kd*.22)),b=normalize(hT-N*(.12-kd*.25));float ta=dot(a,H),tb=dot(b,H);float s1=pow(sqrt(max(0.,1.-ta*ta)),110.),s2=pow(sqrt(max(0.,1.-tb*tb)),26.);r.directSpecular+=L.color*smoothstep(-.25,.4,d)*(s1*vec3(.060,.056,.052)+s2*(m.diffuseColor*.55+.004))*(.55+.9*kd);}
  else if(mk==3.){float s=pow(nh,42.)*.55+pow(nh,240.)*1.3;r.directSpecular+=L.color*l*s*(m.diffuseColor*.9+.05)*(.75+.5*kd);}
  else if(mk==4.)r.directSpecular+=L.color*l*(pow(nh,30.)*.030+pow(nh,150.)*.11)*(.6+.8*kd);
  else r.directSpecular+=L.color*l*pow(nh,7.)*m.diffuseColor*.055;}
void RE_IndirectDiffuse_Toon(const in vec3 ir,const in vec3 P,const in vec3 N,const in vec3 V,const in vec3 CN,const in ToonMaterial m,inout ReflectedLight r){r.indirectDiffuse+=ir*BRDF_Lambert(m.diffuseColor);}
#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`;
const COLOR=`#include <color_fragment>
  diffuseColor.rgb=clamp(diffuseColor.rgb,0.,4.);
  mk=floor(vM+.05);float dye=step(.15,vM-mk);if(dye>.5&&dot(uTint,vec3(1.))>.001){float lu=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=uTint*clamp(sqrt(lu/.075),.18,1.75);}
  vec3 oa=abs(vON);vec2 su=oa.x>oa.y&&oa.x>oa.z?vOP.zy:oa.y>oa.z?vOP.xz:vOP.xy;float px=length(fwidth(vOP)),fine=1.-smoothstep(.0008,.0030,px),mid=1.-smoothstep(.004,.014,px);vec2 bump=vec2(0.);
  if(mk==0.){ // woven cloth: crossing threads close up, uneven dye further away
    float m1=vn(vOP*34.),m2=vn(vOP*9.+7.);diffuseColor.rgb*=1.+((m1-.5)*.20*mid+(m2-.5)*.20);
    if(fine>0.){vec2 w=su*1650.;float c=mod(floor(w.x/3.1416)+floor(w.y/3.1416),2.);float th=mix(abs(sin(w.x)),abs(sin(w.y)),c);float sl=.75+.5*h1(vec3(floor(w/3.1416)*vec2(.15,1.),1.));diffuseColor.rgb*=mix(1.,(.80+.30*th)*sl,fine*.75);bump=vec2(cos(w.x)*(1.-c),cos(w.y)*c)*.16*fine;}}
  else if(mk==1.){float m1=vn(vOP*60.),m2=vn(vOP*22.+3.);diffuseColor.rgb*=1.+(m1-.5)*.045*mid;diffuseColor.rgb*=mix(vec3(1.),vec3(1.035,.965,.95),m2*.9);if(fine>0.){float po=vn(vOP*900.);diffuseColor.rgb*=1.-fine*.05*smoothstep(.6,.9,po);}}
  else if(mk==2.){float az=atan(vOP.x,vOP.z+.012)*.10;vec3 q=vec3(az+vOP.x*.6,vOP.y*.055,vOP.z*.6);float s1=vn(q*420.),s2=vn(q*1300.);kd=mix(.5,s1*.65+s2*.35,mid);diffuseColor.rgb*=mix(1.,.66+.68*mix(s1,s2,.45*fine),(mid*.9+.1)*(1.-.65*smoothstep(.45,.9,vON.y)));}
  else if(mk==3.){float b=vn(vec3(su*vec2(60.,700.),2.)),g=vn(vOP*26.);kd=mix(.5,b*.6+g*.4,mid);diffuseColor.rgb*=.86+.28*g;}
  else{float a=vn(vOP*240.),g=vn(vOP*24.);kd=mix(.5,g,.8);diffuseColor.rgb*=.88+.24*g;diffuseColor.rgb*=1.-fine*.22*smoothstep(.55,.75,a);bump=(vec2(a,vn(vOP*240.+9.))-.5)*.22*fine;}
`;
const NORM=`#include <normal_fragment_maps>
  if(!(dot(normal,normal)>.5))normal=normalize(vViewPosition);
  {vec3 e1=normalize(cross(normal,abs(normal.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),e2=cross(normal,e1);normal=normalize(normal+e1*bump.x+e2*bump.y);vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;hT=up-normal*dot(up,normal);hT=normalize(hT+e1*.05);}
`;
const OUT=`
    vec3 vv=normalize(vViewPosition);float nv=clamp(dot(vv,normal),0.,1.),fr=pow(1.-nv,3.);vec3 amb=reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.02));
    // cooler, slightly richer shade and warmer light, as a painter would mix it
    float li=dot(reflectedLight.directDiffuse,vec3(.3,.6,.1))/max(dot(outgoingLight,vec3(.3,.6,.1)),1e-4);
    outgoingLight+=diffuseColor.rgb*amb*.22; // a little bounce so nobody goes black in the shade
    if(mk==1.){outgoingLight+=diffuseColor.rgb*amb*vec3(.22,.10,.05)*(1.-li);outgoingLight+=diffuseColor.rgb*vec3(.9,.42,.30)*amb*fr*.30;}
    else outgoingLight*=mix(vec3(.90,.98,1.12),vec3(1.05,1.0,.94),li);
    if(mk==3.){vec3 rr=inverseTransformDirection(reflect(-vv,normal),viewMatrix);float e=smoothstep(-.10,.10,rr.y)*(.55+.45*smoothstep(.1,.7,rr.y)),g=smoothstep(-.9,-.1,rr.y)*(1.-smoothstep(-.1,.05,rr.y));outgoingLight=outgoingLight*.62+diffuseColor.rgb*amb*(e*1.5+g*.35)*(.7+.6*kd)+amb*fr*.18;}
    else if(mk==4.){vec3 rr=inverseTransformDirection(reflect(-vv,normal),viewMatrix);outgoingLight+=amb*(fr*.22+.02)*smoothstep(-.05,.35,rr.y)*(.6+.8*kd);}
    else if(mk==0.)outgoingLight+=diffuseColor.rgb*amb*fr*.35;
    float rim=smoothstep(.55,.95,1.-nv);outgoingLight+=uRim*amb*rim*(mk==1.?.03:.075)*(vNW.y*.5+.5);
    outgoingLight=clamp(outgoingLight,0.,24.);
    outgoingLight=mix(outgoingLight,vec3(.004,.05,.065)+outgoingLight*vec3(.08,.32,.34)+smoothstep(.55,.72,1.-nv)*vec3(.1,.95,.78),uEcho);
    outgoingLight=mix(outgoingLight,vec3(1.,.93,.8),uFlash);
    if(uDis>0.){float n=h1(floor(vViewPosition*16.)+3.);if(n<uDis)discard;if(n<uDis+.12)outgoingLight=mix(vec3(1.,.55,.15),vec3(.2,1.,.85),uEcho);}
    #include <opaque_fragment>`;
export function toon({rim,u,...o}={}){
  const m=new T.MeshToonMaterial({vertexColors:true,...o});
  u=m.userData.u=u||{uFlash:{value:0},uEcho:{value:0},uDis:{value:0},uRim:{value:new T.Color(rim||'#ffe6c4')},uTint:{value:new T.Color(0,0,0)}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader='attribute float mt;varying float vM;varying vec3 vNW,vOP,vON;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=mt;vOP=position;vON=normal;').replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\nvNW=inverseTransformDirection(normalize(transformedNormal),viewMatrix);');
    s.fragmentShader=PARS+s.fragmentShader.replace('#include <gradientmap_pars_fragment>','').replace('#include <lights_toon_pars_fragment>',LIGHT).replace('#include <lights_toon_fragment>','ToonMaterial material;material.diffuseColor=diffuseColor.rgb;').replace('#include <color_fragment>',COLOR).replace('#include <normal_fragment_maps>',NORM)
      .replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;','vec3 outgoingLight=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+reflectedLight.directSpecular+totalEmissiveRadiance;').replace('#include <opaque_fragment>',OUT)};
  m.customProgramCacheKey=()=>'toonx';
  return m;
}
// tinted: the line is a darker shade of the surface, and hair keeps only a trace of it
export function ink(w=.014,col='#06151a',tinted=false){
  const m=new T.MeshBasicMaterial({color:col,side:T.BackSide,vertexColors:tinted});
  m.onBeforeCompile=s=>{s.vertexShader=(tinted?'attribute float mt;\n':'')+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${w.toFixed(4)}${tinted?'*(mt>1.5&&mt<2.5?.25:1.)':''};`)};
  m.customProgramCacheKey=()=>'ink'+w+tinted;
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

