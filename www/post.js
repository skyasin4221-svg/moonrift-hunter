// Small mobile-friendly post chain: HDR scene -> quarter-size bloom -> ACES tone mapping, colour grade, vignette.
import * as T from './three.module.min.js';
const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function makePost(r){
  const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2)),sc=new T.Scene();sc.add(q);q.frustumCulled=false;
  const mk=(f,un)=>new T.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 u;uniform sampler2D a;'+f,uniforms:{a:{value:null},...un},depthTest:false,depthWrite:false});
  const bright=mk(`uniform vec2 px;vec3 g(vec2 o){return min(texture2D(a,u+o).rgb,vec3(6.));}
    void main(){vec3 c=(g(px)+g(-px)+g(vec2(px.x,-px.y))+g(vec2(-px.x,px.y)))*.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.7,l),1.);}`,{px:{value:new T.Vector2()}});
  const blur=mk(`uniform vec2 d;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+d*1.385).rgb+texture2D(a,u-d*1.385).rgb)*.316;c+=(texture2D(a,u+d*3.231).rgb+texture2D(a,u-d*3.231).rgb)*.0702;gl_FragColor=vec4(c,1.);}`,{d:{value:new T.Vector2()}});
  const fin=mk(`uniform sampler2D b,b2;uniform float ex,dark;
    vec3 rt(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.432951)+.238081;return a/b;}
    void main(){vec3 c=texture2D(a,u).rgb*(1.-dark*.75)+texture2D(b,u).rgb*.5+texture2D(b2,u).rgb*.55;c*=ex;
    c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=rt(c);c=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);
    float g=dot(c,vec3(.3,.6,.1));c=max(mix(vec3(g),c,1.14),0.);c=pow(c,vec3(1./2.2));vec2 p=u-.5;c*=1.-dot(p,p)*.55;gl_FragColor=vec4(c,1.);}`,{b:{value:null},b2:{value:null},ex:{value:1.3},dark:{value:0}});
  const rt=(w,h,s,depth)=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:s,depthBuffer:depth});
  let A,B,C,D,E,W=1,H=1;
  const pass=(m,src,dst)=>{m.uniforms.a.value=src.texture;q.material=m;r.setRenderTarget(dst);r.render(sc,cam)};
  const go=(x,y)=>{blur.uniforms.d.value.set(1/x.width,0);pass(blur,x,y);blur.uniforms.d.value.set(0,1/x.height);pass(blur,y,x)};
  return{fin,
    size(w,h,s){for(const x of[A,B,C,D,E])if(x)x.dispose();W=w;H=h;const f=n=>rt(Math.max(2,w/n|0),Math.max(2,h/n|0),0,false);A=rt(w,h,s,true);B=f(4);C=f(4);D=f(12);E=f(12)},
    render(scene,camera){r.setRenderTarget(A);r.render(scene,camera);
      bright.uniforms.px.value.set(1/W,1/H);pass(bright,A,B);go(B,C);pass(blur,B,D);go(D,E);go(D,E);
      fin.uniforms.b.value=B.texture;fin.uniforms.b2.value=D.texture;pass(fin,A,null)}}}
