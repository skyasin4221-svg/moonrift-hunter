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
    float g=dot(c,vec3(.3,.6,.1));c=max(mix(vec3(g),c,1.16),0.);c=pow(c,vec3(1./2.2));vec2 p=u-.5;c*=1.-dot(p,p)*.30;gl_FragColor=vec4(c,1.);}`,{b:{value:null},b2:{value:null},ex:{value:1.5},dark:{value:0}});
  // ---- Cinematic only: contact shade, sun shafts, lens blur and a film grade, all read from the depth picture
  const DZ='uniform sampler2D z;uniform vec2 nf;float lin(vec2 p){float d=texture2D(z,p).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}\n',V2=()=>({value:new T.Vector2()}),NF=V2(),Z={value:null},lens=V2();
  const ao=mk(DZ+`uniform vec2 px,ln;vec3 P(vec2 p){float d=lin(p);return vec3((p*2.-1.)*ln*d,d);}
    void main(){vec3 o=P(u);if(o.z>70.){gl_FragColor=vec4(1.,o.z,0.,1.);return;}
    vec3 l=o-P(u-vec2(px.x,0.)),r=P(u+vec2(px.x,0.))-o,b=o-P(u-vec2(0.,px.y)),t=P(u+vec2(0.,px.y))-o;vec3 dx=abs(l.z)<abs(r.z)?l:r,dy=abs(b.z)<abs(t.z)?b:t,n=normalize(cross(dy,dx));if(n.z>0.)n=-n;
    float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,R=.55,s=0.;vec2 q=R/(ln*o.z)*.5;q=min(q,vec2(.12));
    for(int i=0;i<10;i++){float f=(float(i)+.6)/10.,a=j+float(i)*2.4;vec3 v=P(u+vec2(cos(a),sin(a))*q*f)-o;float d2=dot(v,v);s+=max(0.,dot(v,n)-.02-.0025*o.z)/(d2+.02)*smoothstep(R*R*2.2,0.,d2)*.42;}
    gl_FragColor=vec4(mix(clamp(1.-s*.32,0.,1.),1.,smoothstep(40.,70.,o.z)),o.z,0.,1.);}`,{z:Z,nf:NF,ln:lens,px:V2()});
  const aob=mk(`uniform vec2 px;void main(){vec2 c=texture2D(a,u).rg;float s=0.,w=0.;for(int i=-1;i<3;i++)for(int j=-1;j<3;j++){vec2 t=texture2D(a,u+(vec2(float(i),float(j))-.5)*px).rg;float k=max(.001,1.-abs(t.g-c.g)/(.05*c.g+.05));s+=t.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`,{px:V2()});
  const mask=mk(DZ+`uniform vec2 sp;uniform float as;void main(){vec3 c=texture2D(a,u).rgb;float s=step(nf.y*.9,lin(u)),d=length((u-sp)*vec2(as,1.));gl_FragColor=vec4(min(c,vec3(2.2))*s*(smoothstep(.75,0.,d)*.75+.05),1.);}`,{z:Z,nf:NF,sp:V2(),as:{value:1}});
  const ray=mk(`uniform vec2 sp;uniform float k;void main(){vec2 d=(sp-u)*k;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c=vec3(0.);float w=0.;for(int i=0;i<12;i++){float f=(float(i)+j)/12.;vec2 p=u+d*f;float e=1.-f*.55;c+=texture2D(a,clamp(p,0.,1.)).rgb*e;w+=e;}gl_FragColor=vec4(c/w,1.);}`,{sp:V2(),k:{value:.8}});
  const COC='uniform float fz,fa,nr;float coc(float d){float c=(d-fz)/d;return clamp(c>0.?(c-.12)*1.5:c*nr*1.6,-1.,1.)*fa;}\n',cu={fz:{value:6},fa:{value:0},nr:{value:1}};
  const dof=mk(DZ+COC+`uniform vec2 px;void main(){float c0=abs(coc(lin(u)));vec3 c=min(texture2D(a,u).rgb,vec3(8.));float w=1.;for(int i=1;i<22;i++){float r=sqrt(float(i)/22.),g=float(i)*2.39996;vec2 p=u+vec2(cos(g),sin(g))*r*px*9.*max(c0,.12);float k=smoothstep(r-.35,r+.05,abs(coc(lin(p)))+.02);vec3 t=min(texture2D(a,p).rgb,vec3(8.));k*=1.+.35*max(t.r,t.g);c+=t*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`,{z:Z,nf:NF,px:V2(),...cu});
  const fin2=mk(DZ+COC+`uniform sampler2D b,b2,ao,ry,df;uniform float ex,dark,rk,tm;uniform vec3 sunC;uniform vec2 px;
    vec3 rt(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.432951)+.238081;return a/b;}
    void main(){vec3 c=texture2D(a,u).rgb;vec3 bl=(texture2D(a,u+vec2(px.x,0.)).rgb+texture2D(a,u-vec2(px.x,0.)).rgb+texture2D(a,u+vec2(0.,px.y)).rgb+texture2D(a,u-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp(c-bl,-.12,.12)*.45,0.);
    float A=texture2D(ao,u).r;c*=mix(vec3(.30,.33,.42),vec3(1.),A);
    if(fa>.01)c=mix(c,texture2D(df,u).rgb,smoothstep(.06,.30,abs(coc(lin(u)))));
    c=c*(1.-dark*.75)+texture2D(b,u).rgb*.42+texture2D(b2,u).rgb*.50+texture2D(ry,u).rgb*rk*(.35+sunC*.32);c*=ex;
    // greens lean away from yellow, then shadows cool and lights warm
    float gr=clamp(c.g-max(c.r,c.b),0.,1.);c.r-=gr*.20;c.g-=gr*.10;c.b+=gr*.05;c=max(c,0.);
    c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=rt(c);c=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);
    float g=dot(c,vec3(.3,.6,.1));c=max(mix(vec3(g),c,1.10),0.);c=pow(c,vec3(1./2.2));g=dot(c,vec3(.3,.6,.1));c+=mix(vec3(-.012,.004,.030),vec3(.030,.010,-.026),smoothstep(.12,.80,g));c=mix(c,c*c*(3.-2.*c),.30);
    vec2 p=u-.5;c*=1.-dot(p,p)*.46;c+=(fract(sin(dot(gl_FragCoord.xy+fract(tm)*91.,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,{z:Z,nf:NF,b:{value:null},b2:{value:null},ao:{value:null},ry:{value:null},df:{value:null},ex:{value:1.62},dark:{value:0},rk:{value:0},tm:{value:0},sunC:{value:new T.Color()},px:V2(),...cu});
  let hi=false,AO,AP,R1,R2,DF;const sv=new T.Vector3(),fw=new T.Vector3();
  const rt=(w,h,s,depth)=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:s,depthBuffer:depth});
  let A,B,C,D,E,W=1,H=1;
  const pass=(m,src,dst)=>{m.uniforms.a.value=src.texture;q.material=m;r.setRenderTarget(dst);r.render(sc,cam)};
  const go=(x,y)=>{blur.uniforms.d.value.set(1/x.width,0);pass(blur,x,y);blur.uniforms.d.value.set(0,1/x.height);pass(blur,y,x)};
  return{fin,sun:null,sunC:null,focus:8,blur:0,near:1,get hi(){return hi},
    size(w,h,s,ci=false){for(const x of[A,B,C,D,E,AO,AP,R1,R2,DF])if(x){if(x.depthTexture)x.depthTexture.dispose();x.dispose()}AO=AP=R1=R2=DF=null;hi=ci;W=w;H=h;const f=n=>rt(Math.max(2,w/n|0),Math.max(2,h/n|0),0,false);A=rt(w,h,s,true);B=f(4);C=f(4);D=f(12);E=f(12);if(hi){A.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);AO=f(2);AP=f(2);R1=f(4);R2=f(4);DF=f(2)}},
    render(scene,camera){r.setRenderTarget(A);r.render(scene,camera);
      bright.uniforms.px.value.set(1/W,1/H);pass(bright,A,B);go(B,C);pass(blur,B,D);go(D,E);go(D,E);
      if(hi){const N=fin2.uniforms;NF.value.set(camera.near,camera.far);Z.value=A.depthTexture;lens.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5]);
        ao.uniforms.px.value.set(1/W,1/H);pass(ao,A,AP);aob.uniforms.px.value.set(1/AO.width,1/AO.height);pass(aob,AP,AO);
        let k=0;if(this.sun){camera.getWorldDirection(fw);const f=fw.dot(this.sun);if(f>.05){sv.copy(camera.position).addScaledVector(this.sun,100).project(camera);const x=sv.x*.5+.5,y=sv.y*.5+.5;k=Math.min(1,(f-.05)*2.2)*Math.max(0,1-Math.max(0,Math.max(Math.abs(x-.5),Math.abs(y-.5))-.5)*1.1);if(k>.01){mask.uniforms.sp.value.set(x,y);mask.uniforms.as.value=W/H;ray.uniforms.sp.value.set(x,y);pass(mask,A,R1);ray.uniforms.k.value=.75;pass(ray,R1,R2);ray.uniforms.k.value=.16;pass(ray,R2,R1)}}}
        cu.fz.value=this.focus;cu.fa.value=this.blur;cu.nr.value=this.near;if(this.blur>.01){dof.uniforms.px.value.set(1/W*(H/900),1/H*(H/900));pass(dof,A,DF)}
        N.rk.value=k*.62;N.ry.value=R1.texture;N.ao.value=AO.texture;N.df.value=DF.texture;N.b.value=B.texture;N.b2.value=D.texture;N.dark.value=fin.uniforms.dark.value;N.px.value.set(1/W,1/H);N.tm.value=performance.now()*.001%10;if(this.sunC)N.sunC.value.copy(this.sunC);pass(fin2,A,null);return}
      fin.uniforms.b.value=B.texture;fin.uniforms.b2.value=D.texture;pass(fin,A,null)}}}
