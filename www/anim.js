// Motion: keyframed sword poses, two-bone IK for the off hand and feet, and springy cloth and hair.
import * as T from './three.module.min.js';
export const BONES='hips spine head armL foreL armR foreR wpn thighL shinL thighR shinR coatL coatR scarf1 scarf2 pony1 pony2'.split(' ');
const LOOSE=new Set(['coatL','coatR','scarf1','scarf2','pony1','pony2']);
const smooth=k=>k*k*(3-2*k);
export function mix(K,t){let i=0;while(i<K.length-1&&K[i+1][0]<=t)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],k=b===a?0:smooth((t-a[0])/(b[0]-a[0])),o={two:0};for(const n in{...a[1],...b[1]}){const p=a[1][n],q=b[1][n];if(typeof(p??q)=='number'){o[n]=(p||0)+((q||0)-(p||0))*k;continue}const u=p||Z,v=q||Z;o[n]=[u[0]+(v[0]-u[0])*k,u[1]+(v[1]-u[1])*k,u[2]+(v[2]-u[2])*k]}return o}
const Z=[0,0,0];
// legs
const L1={thighL:[-.95,0,.08],shinL:[.85,0,0],thighR:[.6,0,-.1],shinR:[.4,0,0],lift:[-.17]},L2={thighL:[.5,0,.12],shinL:[.45,0,0],thighR:[-.85,0,-.1],shinR:[.8,0,0],lift:[-.15]},LG={thighL:[-.38,0,.12],shinL:[.5,0,0],thighR:[.28,0,-.16],shinR:[.38,0,0],lift:[-.075]},DEEP={thighL:[-1.25,0,.1],shinL:[1.15,0,0],thighR:[.85,0,-.1],shinR:[.35,0,0],lift:[-.33]};
// guards, one per stance
export const GUARD=[
  {...LG,two:1,spine:[.08,-.32,0],head:[-.02,.3,0],armR:[-.5,0,.28],foreR:[-1.0,0,0],wpn:[.72,0,0]},                 // Heron: blade forward
  {...LG,two:1,spine:[-.02,-.2,0],head:[.05,.2,0],armR:[-2.35,0,-.05],foreR:[-1.35,0,0],wpn:[.35,0,0],lift:[-.05]},   // Bear: overhead
  {...LG,two:1,spine:[.22,-.75,0],head:[-.1,.7,0],armR:[.35,0,-.12],foreR:[-.55,0,0],wpn:[1.75,0,0],lift:[-.14]},      // Wolf: low, tip behind
  {...LG,two:1,spine:[.02,-.5,0],head:[0,.48,0],armR:[-1.0,0,-.55],foreR:[-1.9,0,0],wpn:[.1,0,0]}];                    // Kite: upright at the shoulder
const W={ // wind, strike, follow
 s1:[{two:1,spine:[-.18,-.75,0],hips:[0,-.3,0],armR:[-2.6,0,-.45],foreR:[-1.15,0,0],wpn:[.35,0,0],lift:[-.02]},{...L1,two:1,spine:[.38,.6,0],hips:[0,.3,0],armR:[-1.0,0,.45],foreR:[-.2,0,0],wpn:[1.25,0,0]},{...L1,two:1,spine:[.42,.95,0],hips:[0,.35,0],armR:[-.6,0,.75],foreR:[-.35,0,0],wpn:[1.45,0,0]}],
 s2:[{two:1,spine:[.12,1.0,0],hips:[0,.35,0],armR:[-1.25,0,.95],foreR:[-1.25,0,0],wpn:[1.05,0,0],lift:[-.12]},{...L2,two:.6,spine:[.05,-.55,0],hips:[0,-.3,0],armR:[-1.45,0,-.55],foreR:[-.12,0,0],wpn:[1.45,0,0]},{...L2,two:0,spine:[0,-.95,0],hips:[0,-.35,0],armR:[-1.3,0,-1.0],foreR:[-.25,0,0],wpn:[1.4,0,0],armL:[-.3,0,.7],foreL:[-.6,0,0]}],
 s3:[{two:1,spine:[-.3,0,0],armR:[-3.0,0,.08],foreR:[-1.0,0,0],wpn:[.15,0,0],lift:[.03],thighL:[-.6,0,0],shinL:[.9,0,0]},{...DEEP,two:1,spine:[.5,.05,0],head:[-.35,0,0],armR:[-1.05,0,.24],foreR:[-.12,0,0],wpn:[1.2,0,0]},{...DEEP,two:1,spine:[.55,.05,0],head:[-.4,0,0],armR:[-.75,0,.24],foreR:[-.2,0,0],wpn:[1.2,0,0]}],
 up:[{two:1,spine:[.4,.65,0],hips:[0,.2,0],armR:[-.2,0,.45],foreR:[-.5,0,0],wpn:[1.7,0,0],lift:[-.22],thighL:[-.7,0,.1],shinL:[.9,0,0],thighR:[.2,0,-.1],shinR:[.7,0,0]},{...L2,two:.4,spine:[-.1,-.35,0],armR:[-1.9,0,-.25],foreR:[-.1,0,0],wpn:[1.45,0,0],lift:[-.02]},{...L2,two:0,spine:[-.25,-.6,0],armR:[-2.6,0,-.4],foreR:[-.3,0,0],wpn:[1.2,0,0],lift:[.02],armL:[.2,0,.6]}],
 th:[{two:1,spine:[.12,-.85,0],hips:[0,-.35,0],head:[0,.7,0],armR:[.25,0,-.25],foreR:[-1.75,0,0],wpn:[1.45,0,0],lift:[-.14],thighL:[-.6,0,.1],shinL:[.7,0,0],thighR:[.3,0,-.2],shinR:[.5,0,0]},{...DEEP,two:.5,spine:[.22,.55,0],hips:[0,.3,0],head:[0,-.4,0],armR:[-1.5,0,.3],foreR:[-.02,0,0],wpn:[1.52,0,0]},{...DEEP,two:.5,spine:[.2,.45,0],hips:[0,.3,0],armR:[-1.35,0,.25],foreR:[-.25,0,0],wpn:[1.5,0,0]}],
 sp:[{two:0,spine:[.12,-.9,0],armR:[-1.35,0,-.95],foreR:[-.1,0,0],wpn:[1.5,0,0],armL:[-1.1,0,1.0],lift:[-.16],thighL:[-.4,0,.2],shinL:[.6,0,0],thighR:[.1,0,-.2],shinR:[.6,0,0]},{...L1,two:0,spine:[.15,.2,0],armR:[-1.45,0,-.75],foreR:[0,0,0],wpn:[1.52,0,0],armL:[-1.0,0,1.0]},{...L1,two:0,spine:[.15,.6,0],armR:[-1.3,0,-.3],foreR:[-.2,0,0],wpn:[1.45,0,0],armL:[-.6,0,.9]}],
 kick:[{two:1,spine:[-.1,-.3,0],armR:[-.6,0,.2],foreR:[-1.3,0,0],wpn:[.5,0,0],thighR:[-1.5,0,-.1],shinR:[2.0,0,0],thighL:[.05,0,.05],shinL:[.15,0,0]},{two:1,spine:[-.4,.2,0],armR:[-.5,0,.1],foreR:[-1.2,0,0],wpn:[.5,0,0],thighR:[-1.65,0,0],shinR:[.08,0,0],thighL:[.2,0,.05],shinL:[.2,0,0]},{two:1,spine:[-.1,0,0],armR:[-.5,0,.2],foreR:[-1.1,0,0],wpn:[.6,0,0],thighR:[-.7,0,0],shinR:[1.1,0,0]}],
 iai:[{two:0,spine:[.5,.9,0],hips:[0,.3,0],head:[-.35,-.7,0],armR:[-.35,0,.9],foreR:[-1.35,0,0],wpn:[2.4,0,0],armL:[.1,0,.1],foreL:[-.9,0,0],...DEEP},{...DEEP,two:0,spine:[.15,-.6,0],armR:[-1.5,0,-.8],foreR:[0,0,0],wpn:[1.5,0,0],armL:[.4,0,.6]},{...DEEP,two:0,spine:[.1,-.95,0],armR:[-1.5,0,-1.2],foreR:[0,0,0],wpn:[1.5,0,0],armL:[.5,0,.7]}],
 lt:[{two:1,spine:[.1,-.9,0],head:[0,.8,0],armR:[.45,0,-.2],foreR:[-1.85,0,0],wpn:[1.4,0,0],...LG,lift:[-.12]},{...DEEP,two:1,spine:[.3,.2,0],armR:[-1.35,0,.2],foreR:[-.05,0,0],wpn:[1.42,0,0]},{...DEEP,two:1,spine:[.25,0,0],armR:[-1.0,0,.1],foreR:[-.6,0,0],wpn:[1.55,0,0]}],
 bow:[{two:0,spine:[0,-1.1,0],head:[0,1.05,0],armR:[-1.5,0,-.05],foreR:[-.05,0,0],wpn:[0,0,0],armL:[-1.45,0,-.2],foreL:[-1.5,0,0],...LG},{two:0,spine:[0,-1.15,0],head:[0,1.1,0],armR:[-1.55,0,-.35],foreR:[0,0,0],wpn:[0,0,0],armL:[-1.2,0,1.2],foreL:[-1.9,0,0],...LG},{two:0,spine:[0,-1.0,0],head:[0,1,0],armR:[-1.45,0,-.3],foreR:[-.05,0,0],wpn:[0,0,0],armL:[-.9,0,1.5],foreL:[-1.0,0,0],...LG}]};
// each move: wind up until .32, cut through by .46, follow to .7, settle toward the guard at 1
export const MOVE={};for(const n in W){const [a,b,c]=W[n];MOVE[n]=[[0,a],[.30,a],[.46,b],[.68,c],[1,{...LG,two:1,spine:[.1,-.2,0],armR:[-.55,0,.2],foreR:[-.95,0,0],wpn:[.8,0,0]}]]}
export const POSE={
  block:{...LG,two:0,spine:[.1,.1,0],armR:[-1.25,0,.35],foreR:[-1.25,0,0],wpn:[.1,0,1.15],armL:[-1.35,0,-.25],foreL:[-1.0,0,0],lift:[-.12]},
  parry:{...L1,two:1,spine:[-.05,-.4,0],armR:[-1.9,0,-.2],foreR:[-.6,0,0],wpn:[.5,0,.5]},
  dash:{spine:[.7,.15,0],head:[-.5,0,0],armR:[.7,0,-.4],armL:[.8,0,.4],foreR:[-.3,0,0],wpn:[1.5,0,0],...L1,lift:[-.28],two:0},
  roll:{spine:[1.25,0,0],head:[.6,0,0],armR:[-1.0,0,-.2],foreR:[-1.6,0,0],armL:[-1.0,0,.2],foreL:[-1.6,0,0],wpn:[1.4,0,0],thighL:[-2.1,0,.1],shinL:[2.2,0,0],thighR:[-1.9,0,-.1],shinR:[2.2,0,0],lift:[-.42],two:0},
  air:{spine:[-.15,-.2,0],armR:[-2.9,0,0],foreR:[-.9,0,0],wpn:[.2,0,0],two:1,thighL:[-1.4,0,0],shinL:[1.7,0,0],thighR:[-.4,0,0],shinR:[1.3,0,0],lift:[.05]},
  fall:{spine:[.15,0,0],armR:[-.6,0,-1.1],foreR:[-.5,0,0],wpn:[1.2,0,0],armL:[-.6,0,1.1],foreL:[-.5,0,0],thighL:[-.8,0,.1],shinL:[1.0,0,0],thighR:[-.1,0,-.1],shinR:[.7,0,0],two:0},
  hurt:{spine:[-.42,.35,0],head:[.35,0,0],armL:[-.5,0,.9],armR:[-.6,0,-.8],foreL:[-.8,0,0],foreR:[-.8,0,0],lift:[-.12],thighL:[-.5,0,0],shinL:[.6,0,0],thighR:[.3,0,-.1],shinR:[.5,0,0],wpn:[.9,0,0],two:0},
  open:{spine:[.62,.2,.1],head:[.45,0,0],armL:[-.3,0,.35],armR:[-.25,0,-.3],foreL:[-.4,0,0],foreR:[-.3,0,0],wpn:[1.5,0,0],lift:[-.40],thighL:[-1.5,0,.1],shinL:[1.5,0,0],thighR:[.1,0,-.1],shinR:[1.7,0,0],two:0},
  dead:{lift:[-.80],hips:[-1.35,0,.1],spine:[-.15,.1,0],head:[-.25,.3,0],thighL:[-.2,0,.15],shinL:[.5,0,0],thighR:[-.05,0,-.2],shinR:[.2,0,0],armL:[-.4,0,1.2],armR:[-.3,0,-1.2],foreL:[-.4,0,0],wpn:[1.4,0,0],two:0},
  throw1:{...LG,spine:[0,.7,0],armL:[-2.5,0,.5],foreL:[-1.4,0,0],armR:[-.3,0,-.4],foreR:[-.7,0,0],wpn:[1.1,0,0],two:0},throw2:{...L1,spine:[.3,-.5,0],armL:[-1.3,0,-.1],foreL:[-.05,0,0],armR:[.2,0,-.5],foreR:[-.6,0,0],wpn:[1.2,0,0],two:0},
  heal:{spine:[.12,0,0],head:[.2,0,0],armL:[-1.0,0,-.35],foreL:[-1.9,0,0],armR:[.1,0,-.35],foreR:[-.4,0,0],wpn:[1.4,0,0],two:0},
  kneel:{lift:[-.42],spine:[.18,0,0],head:[.35,0,0],thighL:[-1.5,0,.1],shinL:[1.45,0,0],thighR:[-.1,0,-.1],shinR:[2.0,0,0],armL:[-.75,0,-.1],foreL:[-.9,0,0],armR:[-.3,0,-.2],foreR:[-.6,0,0],wpn:[1.35,0,0],two:0},
  ride:{lift:[0],spine:[.18,0,0],head:[-.1,0,0],thighL:[-1.25,0,.55],shinL:[1.2,0,0],thighR:[-1.25,0,-.55],shinR:[1.2,0,0],armL:[-.75,0,-.05],foreL:[-.75,0,0],armR:[-.7,0,.05],foreR:[-.8,0,0],wpn:[2.6,0,0],two:0},
  talk:{spine:[.03,0,0],armL:[-.35,0,.12],foreL:[-1.35,0,0],armR:[.02,0,-.12],foreR:[-.2,0,0],wpn:[1.4,0,0],two:0},
  fold:{spine:[.03,0,0],armL:[-.55,0,-.25],foreL:[-1.45,0,0],armR:[-.55,0,.25],foreR:[-1.45,0,0],two:0}};
export function calm(t){const s=Math.sin(t*1.7);return{two:0,lift:[-.012+s*.004],spine:[.02+s*.014,-.06,0],head:[-.01,.06+Math.sin(t*.45)*.18,0],armL:[.04,0,.13],foreL:[-.28,0,0],armR:[.1,0,-.17],foreR:[-.25,0,0],wpn:[1.45,0,0],thighL:[-.07,0,.05],shinL:[.1,0,0],thighR:[.05,0,-.07],shinR:[.07,0,0]}}
export function guard(i,t){const g=GUARD[i],s=Math.sin(t*2.3)*.03;return{...g,spine:[g.spine[0]+s,g.spine[1],0],lift:[g.lift[0]+s*.25]}}
// locomotion with direction: f forward, r right (strafing keeps the guard up)
export function gait(p,f,r,sp,armed,g=0){const s=Math.sin(p),c=Math.cos(p),k=Math.min(1,sp/6.5),a=.42+.62*k,up=.45+1.05*k;
  const o={lift:[-.05-.02*k+Math.abs(c)*(.03+.05*k)],hips:[.04*k,s*-.10+r*.25,c*.03],spine:[(.06+.26*k)*Math.max(f,-.3),s*.16*k-r*.1,-r*.08],head:[-.1*k,s*-.08,0],thighL:[-s*a*f-.12*k,0,.05+s*a*.5*r],shinL:[Math.max(0,c*Math.sign(f||1))*up+.12,0,0],thighR:[s*a*f-.12*k,0,-.05-s*a*.5*r],shinR:[Math.max(0,-c*Math.sign(f||1))*up+.12,0,0],two:0};
  if(armed){const q=GUARD[g];for(const n of['armR','foreR','wpn'])o[n]=q[n];o.spine=[q.spine[0]+o.spine[0],q.spine[1]*.8+o.spine[1],o.spine[2]];o.head=[-.05,-q.spine[1]*.8,0];o.two=1}
  else{o.armL=[s*(.35+.6*k)*f,0,.16+.08*k];o.foreL=[-.35-.85*k,0,0];o.armR=k>.75?[.55-s*.12,0,-.35]:[-s*.4*f,0,-.18];o.foreR=[-.35-.15*k,0,0];o.wpn=[1.3+.25*k,0,0]}return o}

// ---- apply
const q1=new T.Quaternion(),q2=new T.Quaternion(),m1=new T.Matrix4(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),X=new T.Vector3(),Y=new T.Vector3(),Zv=new T.Vector3(),D=new T.Vector3(),PL=new T.Vector3();
export function setPose(ch,p,rate,dt){const k=1-Math.exp(-rate*dt);for(const n of BONES){if(LOOSE.has(n)&&!p[n])continue;const t=p[n]||Z,c=ch.cur[n];for(let i=0;i<3;i++)c[i]+=(t[i]-c[i])*k;ch.b[n].rotation.set(c[0],c[1],c[2])}ch.lift+=((p.lift?p.lift[0]:0)-ch.lift)*k;ch.two+=((p.two||0)-ch.two)*k;ch.b.hips.position.y=.95+ch.lift}
// two-bone solver: a -> b -> end lands on target; sgn 1 bends like an elbow, -1 like a knee
function solve(a,b,l1,l2,target,pole,sgn,w){if(w<.02)return;a.getWorldPosition(A);const s=a.parent.getWorldScale(C).x;l1*=s;l2*=s;D.copy(target).sub(A);let d=D.length();const mx=(l1+l2)*.998;if(d>mx)d=mx;if(d<.05)return;D.normalize();const co=(l1*l1+d*d-l2*l2)/(2*l1*d),si=Math.sqrt(Math.max(0,1-co*co));PL.copy(pole).addScaledVector(D,-pole.dot(D)).normalize();
  B.copy(A).addScaledVector(D,co*l1).addScaledVector(PL,si*l1);C.copy(A).addScaledVector(D,d);
  Y.copy(A).sub(B).normalize();Zv.copy(PL).multiplyScalar(-sgn).addScaledVector(Y,PL.dot(Y)*sgn);if(Zv.lengthSq()<1e-6)return;Zv.normalize();X.crossVectors(Y,Zv);m1.makeBasis(X,Y,Zv);q1.setFromRotationMatrix(m1);a.parent.getWorldQuaternion(q2);q2.invert().multiply(q1);a.quaternion.slerp(q2,w);
  Y.copy(B).sub(C).normalize();Zv.crossVectors(X,Y).normalize();m1.makeBasis(X,Y,Zv);q2.setFromRotationMatrix(m1);q1.invert().multiply(q2);b.quaternion.slerp(q1,w);a.updateMatrixWorld(true)}
const G=new T.Vector3(),PO=new T.Vector3();
export function ik(ch,ground,grip=-.115){const g=ch.g,b=ch.b;g.updateMatrixWorld(true);
  if(ground){ // plant feet on uneven ground
    const y0=g.position.y;let low=0;const f=[];for(const s of['L','R']){G.set(0,-.44,0);b['shin'+s].localToWorld(G);const dy=Math.max(-.34,Math.min(.34,ground(G.x,G.z)-y0));f.push([s,G.clone(),dy]);low=Math.min(low,dy)}
    ch.drop+=(low-ch.drop)*.25;b.hips.position.y+=ch.drop/ch.scale;g.updateMatrixWorld(true);PO.set(0,0,1).applyQuaternion(g.quaternion);for(const [s,p,dy] of f){p.y+=dy;solve(b['thigh'+s],b['shin'+s],.44,.44,p,PO,-1,.9)}}
  if(ch.two>.02){G.set(0,-.012,grip);b.wpn.localToWorld(G);PO.set(.9,-.7,-.35).applyQuaternion(g.quaternion);solve(b.armL,b.foreL,.29,.29,G,PO,1,ch.two)}}
// cloth and hair follow speed, turning and wind on little springs
export function cloth(ch,vf,vr,vy,turn,wind,dt){const S=ch.spr,t=S.t+=dt,w=Math.sin(t*3.1)*.5+Math.sin(t*5.3+1)*.3,a=Math.min(1.5,Math.abs(vf)*.10+Math.max(0,-vy)*.12),T_={coatL:[a*.75+wind*(.10+.08*w),0,.03-vr*.04-turn*.05],coatR:[a*.75+wind*(.10-.08*w),0,-.03-vr*.04-turn*.05],scarf1:[-1.25+Math.min(1.15,a*1.25+wind*.55)+w*.10*(wind+.2),vr*.05+turn*.12,0],scarf2:[-.22+Math.min(.4,a*.4)+Math.sin(t*4.2-1.1)*(.10+.12*wind),turn*.12+Math.sin(t*2.7)*.12*wind,0],pony1:[a*.8+wind*.22+w*.05,0,-vr*.05-turn*.14+w*.05],pony2:[a*.5+wind*.12+Math.sin(t*3.6-1)*.09,0,-turn*.16+Math.sin(t*2.4-1)*.10]};
  dt=Math.min(dt,.034);for(const n in T_){const c=ch.cur[n],v=S.v[n]||(S.v[n]=[0,0,0]),st=n[0]=='c'?95:55,da=n[0]=='c'?11:6.5;for(let i=0;i<3;i++){v[i]+=((T_[n][i]-c[i])*st-v[i]*da)*dt;c[i]+=v[i]*dt}ch.b[n].rotation.set(c[0],c[1],c[2])}}
