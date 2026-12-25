// Motion: keyframed sword poses, two-bone IK for the off hand, planted feet, and springy cloth and hair.
// Extra POSE entries for other modules: sit (cross-legged), sit2 (kneeling), meditate, wave (left hand), bowdeep, cheer,
// aimbow, aimaxe and throwaxe, pet, holdlantern, hug. The seated ones carry their own height, so stand the person on the ground.
import * as T from './three.module.min.js';
export const BONES='hips spine head armL foreL armR foreR wpn thighL shinL thighR shinR coatL coatR scarf1 scarf2 pony1 pony2 footL footR'.split(' ');
const LOOSE=new Set(['coatL','coatR','scarf1','scarf2','pony1','pony2']);
// Keys are joined with curves that never overshoot, so a move flows through its middle keys instead of stopping at each one.
const gv=(q,n,i)=>{const p=q[1][n];return p==null?0:typeof p=='number'?p:p[i]||0};
export function mix(K,t){let i=0;while(i<K.length-1&&K[i+1][0]<=t)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],o={two:0};
  if(a===b){for(const n in a[1]){const p=a[1][n];o[n]=typeof p=='number'?p:p.slice()}return o}
  const h=b[0]-a[0],k=Math.min(1,Math.max(0,(t-a[0])/h)),k2=k*k,k3=k2*k,A0=K[i-1],B0=K[i+2],h0=A0?a[0]-A0[0]:0,h1=B0?B0[0]-b[0]:0;
  const f=(n,j)=>{const p=gv(a,n,j),q=gv(b,n,j),d=(q-p)/h;let m=0,w=0;if(h0>0){const e=(p-gv(A0,n,j))/h0;if(e*d>0)m=2*e*d/(e+d)}if(h1>0){const e=(gv(B0,n,j)-q)/h1;if(e*d>0)w=2*e*d/(e+d)}return(2*k3-3*k2+1)*p+(k3-2*k2+k)*h*m+(3*k2-2*k3)*q+(k3-k2)*h*w};
  for(const n in{...a[1],...b[1]}){const v=a[1][n]??b[1][n];o[n]=typeof v=='number'?f(n,0):n=='lift'?[f(n,0)]:[f(n,0),f(n,1),f(n,2)]}return o}
const Z=[0,0,0];
// legs
const L1={thighL:[-.95,0,.08],shinL:[.85,0,0],thighR:[.6,0,-.1],shinR:[.4,0,0],lift:[-.17]},L2={thighL:[.5,0,.12],shinL:[.45,0,0],thighR:[-.85,0,-.1],shinR:[.8,0,0],lift:[-.15]},LG={thighL:[-.38,0,.12],shinL:[.5,0,0],thighR:[.28,0,-.16],shinR:[.38,0,0],lift:[-.075]},DEEP={thighL:[-1.25,0,.1],shinL:[1.15,0,0],thighR:[.85,0,-.1],shinR:[.35,0,0],lift:[-.33]};
// weight on the back leg, and a low square stance
const LB={thighL:[-.52,0,.12],shinL:[.42,0,0],thighR:[-.02,0,-.2],shinR:[.78,0,0],lift:[-.12]},LW={thighL:[-.62,0,.34],shinL:[.82,0,-.12],thighR:[-.34,0,-.34],shinR:[.80,0,.12],lift:[-.17]};
// guards, one per stance
export const GUARD=[
  {...LG,two:1,hips:[0,-.16,0],spine:[.10,-.18,0],head:[-.04,.32,0],armR:[-.52,0,.26],foreR:[-.92,0,0],wpn:[.66,0,0]},                 // Heron: blade forward
  {...LG,two:1,hips:[0,-.12,0],spine:[-.04,-.10,0],head:[.06,.2,0],armR:[-2.30,0,.02],foreR:[-1.02,0,0],wpn:[.78,0,0]},                 // Bear: overhead
  {...LW,two:1,hips:[0,-.34,0],spine:[.22,-.48,.04],head:[-.12,.78,0],armR:[.28,0,-.16],foreR:[-.62,0,0],wpn:[2.30,0,0]},               // Wolf: low, tip behind
  {...LG,two:1,hips:[0,-.22,0],spine:[.04,-.30,0],head:[-.02,.50,0],armR:[-.72,0,-.30],foreR:[-2.02,0,0],wpn:[1.02,0,0]}];              // Kite: upright at the shoulder
const W={ // wind, strike, follow
 s1:[{...LB,two:1,hips:[-.04,-.34,0],spine:[-.16,-.50,-.06],head:[.10,.74,0],armR:[-2.62,0,-.34],foreR:[-1.02,0,0],wpn:[.52,0,0]},{...L1,two:1,hips:[.10,.26,0],spine:[.34,.46,.06],head:[-.30,-.55,0],armR:[-1.02,0,.40],foreR:[-.18,0,0],wpn:[1.18,0,0]},{...L1,two:1,hips:[.12,.34,0],spine:[.42,.72,.08],head:[-.34,-.80,0],armR:[-.62,0,.62],foreR:[-.36,0,0],wpn:[1.50,0,0]}],
 s2:[{...LB,two:1,hips:[.02,.34,0],spine:[.16,.74,.05],head:[-.10,-.90,0],armR:[-1.22,0,.92],foreR:[-1.22,0,0],wpn:[1.10,0,0]},{...L2,two:.35,hips:[.06,-.30,0],spine:[.12,-.42,-.05],head:[-.08,.62,0],armR:[-1.42,0,-.50],foreR:[-.12,0,0],wpn:[1.42,0,0],armL:[-.4,0,.6],foreL:[-.8,0,0]},{...L2,two:0,hips:[.06,-.40,0],spine:[.10,-.78,-.08],head:[-.06,1.0,0],armR:[-1.24,0,-.98],foreR:[-.24,0,0],wpn:[1.42,0,0],armL:[.18,0,.72],foreL:[-.7,0,0]}],
 s3:[{...LB,two:1,hips:[-.06,-.1,0],spine:[-.26,0,0],head:[.18,.08,0],armR:[-2.92,0,.10],foreR:[-.98,0,0],wpn:[.30,0,0],thighL:[-.95,0,.06],shinL:[1.25,0,0],lift:[.0]},{...DEEP,two:1,hips:[.12,.04,0],spine:[.46,.05,0],head:[-.40,0,0],armR:[-1.06,0,.24],foreR:[-.12,0,0],wpn:[1.08,0,0]},{...DEEP,two:1,hips:[.14,.04,0],spine:[.56,.05,0],head:[-.46,0,0],armR:[-.80,0,.24],foreR:[-.2,0,0],wpn:[1.10,0,0]}],
 up:[{two:1,hips:[.08,.22,0],spine:[.36,.46,.06],head:[-.30,-.45,0],armR:[-.18,0,.42],foreR:[-.5,0,0],wpn:[1.85,0,0],thighL:[-.92,0,.14],shinL:[1.12,0,0],thighR:[.05,0,-.16],shinR:[1.02,0,0],lift:[-.24]},{...L2,two:.3,hips:[-.04,-.16,0],spine:[-.12,-.24,-.04],head:[0,.34,0],armR:[-1.95,0,-.24],foreR:[-.1,0,0],wpn:[1.42,0,0],armL:[-.3,0,.5],foreL:[-.6,0,0]},{...L2,two:0,hips:[-.05,-.26,0],spine:[-.24,-.42,-.06],head:[.02,.56,0],armR:[-2.62,0,-.38],foreR:[-.3,0,0],wpn:[1.18,0,0],armL:[.22,0,.62],foreL:[-.45,0,0]}],
 th:[{...LB,two:1,hips:[0,-.40,0],spine:[.12,-.52,0],head:[-.04,.82,0],armR:[.32,0,-.20],foreR:[-1.80,0,0],wpn:[1.42,0,0]},{...DEEP,two:.4,hips:[.08,.30,0],spine:[.24,.42,0],head:[-.22,-.62,0],armR:[-1.52,0,.28],foreR:[-.02,0,0],wpn:[1.46,0,0],armL:[-.3,0,.5],foreL:[-.5,0,0]},{...DEEP,two:.4,hips:[.08,.28,0],spine:[.22,.36,0],head:[-.20,-.55,0],armR:[-1.36,0,.25],foreR:[-.26,0,0],wpn:[1.46,0,0],armL:[-.1,0,.6],foreL:[-.5,0,0]}],
 sp:[{...LW,two:0,hips:[.02,-.30,0],spine:[.14,-.56,0],head:[-.05,.75,0],armR:[-1.30,0,-.92],foreR:[-.22,0,0],wpn:[1.45,0,0],armL:[-1.0,0,.9],foreL:[-.5,0,0]},{...L1,two:0,hips:[.06,.14,0],spine:[.18,.12,.08],head:[-.10,-.05,0],armR:[-1.42,0,-.75],foreR:[-.04,0,0],wpn:[1.46,0,0],armL:[-.9,0,1.0],foreL:[-.3,0,0]},{...L1,two:0,hips:[.06,.28,0],spine:[.18,.42,.08],head:[-.12,-.30,0],armR:[-1.28,0,-.3],foreR:[-.2,0,0],wpn:[1.42,0,0],armL:[-.5,0,.9],foreL:[-.4,0,0]}],
 kick:[{two:1,hips:[-.06,-.12,0],spine:[.08,-.24,0],head:[0,.3,0],armR:[-.6,0,.2],foreR:[-1.3,0,0],wpn:[.5,0,0],thighR:[-1.52,0,-.08],shinR:[2.05,0,0],thighL:[-.16,0,.08],shinL:[.44,0,0]},{two:1,hips:[-.28,.18,0],spine:[-.10,.10,0],head:[.22,-.1,0],armR:[-.5,0,.1],foreR:[-1.2,0,0],wpn:[.5,0,0],thighR:[-1.40,0,0],shinR:[.06,0,0],thighL:[.30,0,.06],shinL:[.28,0,0]},{two:1,hips:[-.06,.05,0],spine:[.06,0,0],armR:[-.5,0,.2],foreR:[-1.1,0,0],wpn:[.6,0,0],thighR:[-.75,0,0],shinR:[1.15,0,0],thighL:[-.05,0,.06],shinL:[.25,0,0]}],
 iai:[{...DEEP,two:0,hips:[.10,.30,0],spine:[.40,.52,0],head:[-.40,-.66,0],armR:[-.62,0,.78],foreR:[-1.02,0,0],wpn:[3.55,.0,-.35],armL:[-.10,0,.12],foreL:[-1.15,0,-.2]},{...DEEP,two:0,hips:[.08,-.18,0],spine:[.18,-.44,-.05],head:[-.18,.55,0],armR:[-1.48,0,-.78],foreR:[0,0,0],wpn:[1.46,0,0],armL:[.45,0,.5],foreL:[-.7,0,0]},{...DEEP,two:0,hips:[.08,-.26,0],spine:[.14,-.70,-.06],head:[-.14,.86,0],armR:[-1.46,0,-1.14],foreR:[-.06,0,0],wpn:[1.46,0,0],armL:[.5,0,.6],foreL:[-.7,0,0]}],
 lt:[{...LB,two:1,hips:[0,-.36,0],spine:[.12,-.56,0],head:[-.04,.84,0],armR:[.45,0,-.2],foreR:[-1.85,0,0],wpn:[1.36,0,0]},{...DEEP,two:1,hips:[.10,.14,0],spine:[.28,.10,0],head:[-.28,-.2,0],armR:[-1.36,0,.2],foreR:[-.05,0,0],wpn:[1.30,0,0]},{...DEEP,two:1,hips:[.10,.06,0],spine:[.24,0,0],head:[-.26,0,0],armR:[-1.0,0,.1],foreR:[-.6,0,0],wpn:[1.44,0,0]}],
 bow:[{two:0,...LG,hips:[0,.55,0],spine:[0,.55,0],head:[0,-1.05,0],armR:[-1.52,0,-.75],foreR:[-.05,0,0],wpn:[1.55,0,0],armL:[-1.42,0,-.62],foreL:[-.85,0,0]},{two:0,...LG,hips:[0,.55,0],spine:[-.02,.62,0],head:[0,-1.1,0],armR:[-1.52,0,-1.05],foreR:[0,0,0],wpn:[1.55,0,0],armL:[-1.30,0,.95],foreL:[-2.35,0,0]},{two:0,...LG,hips:[0,.52,0],spine:[0,.56,0],head:[0,-1,0],armR:[-1.46,0,-1.0],foreR:[-.05,0,0],wpn:[1.55,0,0],armL:[-1.0,0,1.35],foreL:[-1.1,0,0]}]};
// Each move: wind up, coil a little deeper just before .32, let the hips and legs lead, cut through by .46, carry past and settle.
const LOW=new Set(['hips','thighL','shinL','thighR','shinR','lift']);
const part=(a,b,lo,hi)=>{const o={};for(const n in{...a,...b}){const p=a[n],q=b[n],k=LOW.has(n)?lo:n=='spine'||n=='head'?(lo+hi)/2:hi;if(typeof(p??q)=='number'){o[n]=(p||0)+((q||0)-(p||0))*k;continue}const u=p||Z,v=q||Z;o[n]=n=='lift'?[u[0]+(v[0]-u[0])*k]:[0,1,2].map(i=>u[i]+(v[i]-u[i])*k)}return o};
export const MOVE={};for(const n in W){const [a,b,c]=W[n],q=n=='bow';MOVE[n]=q?[[0,a],[.30,b],[.46,b],[.52,c],[.70,c],[1,GUARD[0]]]:[[0,part(a,b,.12,.05)],[.20,a],[.305,part(a,b,-.07,-.07)],[.375,part(a,b,.72,.20)],[.46,b],[.54,part(b,c,.6,.8)],[.68,part(b,c,1,1.05)],[1,{...LG,two:1,hips:[0,-.1,0],spine:[.12,-.12,0],head:[-.04,.2,0],armR:[-.55,0,.2],foreR:[-.95,0,0],wpn:[.8,0,0]}]]}
const CROSS={free:1,lift:[-.79],thighL:[-1.50,0,1.02],shinL:[.10,0,-2.28],thighR:[-1.44,0,-1.02],shinR:[.22,0,2.28],footL:[.5,0,-.35],footR:[.5,0,.35]},EASE={thighL:[-.10,0,.07],shinL:[.14,0,0],thighR:[.06,0,-.09],shinR:[.10,0,0],lift:[-.02]};
export const POSE={
  block:{...LW,two:1,hips:[.04,-.10,0],spine:[.06,-.06,0],head:[-.04,.14,0],armR:[-1.50,0,.02],foreR:[-.92,0,-.12],wpn:[1.35,1.05,0]},
  parry:{...L1,two:1,hips:[.04,-.16,0],spine:[-.02,-.22,-.05],head:[-.05,.34,0],armR:[-1.75,0,-.12],foreR:[-.75,0,0],wpn:[1.0,.65,0]},
  dash:{hips:[.34,.05,0],spine:[.46,.10,0],head:[-.62,0,0],armR:[.62,0,-.38],armL:[.75,0,.4],foreR:[-.35,0,0],foreL:[-.3,0,0],wpn:[1.75,0,0],thighL:[-1.45,0,.08],shinL:[1.05,0,0],thighR:[.42,0,-.1],shinR:[.55,0,0],lift:[-.26],two:0},
  roll:{free:1,hips:[.35,0,0],spine:[1.05,0,0],head:[.62,0,0],armR:[-1.0,0,-.2],foreR:[-1.6,0,0],armL:[-1.0,0,.2],foreL:[-1.6,0,0],wpn:[2.2,0,0],thighL:[-2.3,0,.1],shinL:[2.25,0,0],thighR:[-2.1,0,-.1],shinR:[2.25,0,0],lift:[-.42],two:0},
  air:{hips:[-.05,-.1,0],spine:[-.18,-.12,0],head:[.15,.1,0],armR:[-2.85,0,.04],foreR:[-.95,0,0],wpn:[.35,0,0],two:1,thighL:[-1.4,0,0],shinL:[1.7,0,0],thighR:[-.35,0,0],shinR:[1.35,0,0],lift:[.05]},
  fall:{spine:[.15,0,0],armR:[-.6,0,-1.1],foreR:[-.5,0,0],wpn:[1.2,0,0],armL:[-.6,0,1.1],foreL:[-.5,0,0],thighL:[-.8,0,.1],shinL:[1.0,0,0],thighR:[-.1,0,-.1],shinR:[.7,0,0],two:0},
  hurt:{hips:[-.12,.18,0],spine:[-.30,.30,.10],head:[.30,-.25,.10],armL:[-.62,0,.62],armR:[-.35,0,-.62],foreL:[-1.15,0,0],foreR:[-.85,0,0],thighL:[-.62,0,.06],shinL:[.55,0,0],thighR:[.10,0,-.16],shinR:[.72,0,0],lift:[-.12],wpn:[1.75,0,0],two:0},
  open:{hips:[.22,.10,0],spine:[.46,.16,.10],head:[.40,0,.08],armL:[-.45,0,.30],armR:[-.55,0,-.22],foreL:[-.7,0,0],foreR:[-.25,0,0],wpn:[1.35,0,0],lift:[-.42],thighL:[-1.62,0,.16],shinL:[1.42,0,0],thighR:[-.12,0,-.12],shinR:[1.88,0,0],two:0},
  dead:{free:1,lift:[-.80],hips:[-1.35,0,.1],spine:[-.15,.1,0],head:[-.25,.3,0],thighL:[-.2,0,.15],shinL:[.5,0,0],thighR:[-.05,0,-.2],shinR:[.2,0,0],armL:[-.4,0,1.2],armR:[-.3,0,-1.2],foreL:[-.4,0,0],wpn:[1.4,0,0],two:0},
  throw1:{...LB,hips:[0,.30,0],spine:[-.02,.40,0],head:[0,-.6,0],armL:[-2.4,0,.4],foreL:[-1.4,0,0],armR:[-.2,0,-.35],foreR:[-.7,0,0],wpn:[1.8,0,0],two:0},throw2:{...L1,hips:[.08,-.18,0],spine:[.30,-.38,0],head:[-.25,.45,0],armL:[-1.3,0,-.1],foreL:[-.05,0,0],armR:[.3,0,-.45],foreR:[-.6,0,0],wpn:[1.8,0,0],two:0},
  heal:{...EASE,spine:[.12,0,0],head:[.2,0,0],armL:[-1.0,0,-.35],foreL:[-1.9,0,0],armR:[.1,0,-.35],foreR:[-.4,0,0],wpn:[1.9,0,0],two:0},
  kneel:{lift:[-.42],spine:[.18,0,0],head:[.35,0,0],thighL:[-1.5,0,.1],shinL:[1.45,0,0],thighR:[-.1,0,-.1],shinR:[2.0,0,0],armL:[-.75,0,-.1],foreL:[-.9,0,0],armR:[-.3,0,-.2],foreR:[-.6,0,0],wpn:[1.9,0,0],two:0},
  ride:{free:1,lift:[0],spine:[.18,0,0],head:[-.1,0,0],thighL:[-1.25,0,.55],shinL:[1.2,0,0],thighR:[-1.25,0,-.55],shinR:[1.2,0,0],armL:[-.75,0,-.05],foreL:[-.75,0,0],armR:[-.7,0,.05],foreR:[-.8,0,0],wpn:[2.6,0,0],two:0},
  talk:{spine:[.03,0,0],armL:[-.35,0,.10],foreL:[-1.35,0,0],armR:[.02,0,-.08],foreR:[-.2,0,0],wpn:[1.4,0,0],two:0},
  fold:{spine:[.03,0,0],armL:[-.50,0,-.10],foreL:[-1.15,0,-.95],armR:[-.58,0,.10],foreR:[-1.15,0,.95],two:0},
  // ---- everyday poses
  sit:{...CROSS,spine:[.10,0,0],head:[-.04,0,0],armL:[-.62,0,.26],foreL:[-.42,0,-.05],armR:[-.62,0,-.26],foreR:[-.42,0,.05],wpn:[2.2,0,0],two:0},
  meditate:{...CROSS,spine:[.02,0,0],head:[.16,0,0],armL:[-.36,0,.06],foreL:[-.98,0,-.52],armR:[-.36,0,-.06],foreR:[-.98,0,.52],wpn:[2.2,0,0],two:0},
  sit2:{free:1,lift:[-.70],thighL:[-1.24,0,.13],shinL:[2.84,0,0],thighR:[-1.24,0,-.13],shinR:[2.84,0,0],footL:[1.25,0,0],footR:[1.25,0,0],spine:[.03,0,0],head:[.02,0,0],armL:[-.50,0,.04],foreL:[-.62,0,-.12],armR:[-.50,0,-.04],foreR:[-.62,0,.12],wpn:[2.2,0,0],two:0},
  wave:{...EASE,spine:[0,.06,-.03],head:[-.04,.04,.05],armL:[-.35,0,2.05],foreL:[-.35,0,.72],armR:[.06,0,-.09],foreR:[-.22,0,0],wpn:[1.95,0,0],two:0},
  bowdeep:{thighL:[-.42,0,.03],shinL:[.04,0,0],thighR:[-.42,0,-.03],shinR:[.04,0,0],hips:[.40,0,0],spine:[.72,0,0],head:[.16,0,0],armL:[-1.02,0,.02],foreL:[-.18,0,-.05],armR:[-1.02,0,-.02],foreR:[-.18,0,.05],wpn:[2.6,0,0],lift:[-.02],two:0},
  cheer:{...EASE,spine:[-.14,0,0],head:[-.24,0,0],armL:[-2.75,0,.42],foreL:[-.42,0,0],armR:[-2.75,0,-.42],foreR:[-.42,0,0],wpn:[1.5,0,0],two:0},
  aimbow:{lift:[-.05],thighL:[-.06,0,.26],shinL:[.14,0,0],thighR:[-.02,0,-.26],shinR:[.14,0,0],hips:[0,-.95,0],spine:[0,-.30,0],head:[0,1.20,0],armL:[-.12,0,1.55],foreL:[-.10,0,0],armR:[-.30,0,-1.42],foreR:[-2.42,0,0],wpn:[1.5,0,0],two:0},
  aimaxe:{...LB,hips:[-.02,-.30,0],spine:[-.12,-.34,-.04],head:[.08,.62,0],armR:[-2.45,0,-.22],foreR:[-1.55,0,0],wpn:[.55,0,0],armL:[-1.30,0,.02],foreL:[-.18,0,0],two:0},
  throwaxe:{...L1,hips:[.12,.24,0],spine:[.34,.34,.04],head:[-.38,-.50,0],armR:[-1.18,0,.16],foreR:[-.08,0,0],wpn:[1.0,0,0],armL:[.45,0,.32],foreL:[-.75,0,0],two:0},
  pet:{lift:[-.46],hips:[.18,.10,0],spine:[.52,.12,0],head:[-.18,-.05,0],thighL:[-1.92,0,.18],shinL:[1.86,0,0],thighR:[-.42,0,-.16],shinR:[2.30,0,0],armL:[-1.15,0,.04],foreL:[-.32,0,-.06],armR:[-.72,0,-.12],foreR:[-.72,0,0],wpn:[2.4,0,0],two:0},
  holdlantern:{...EASE,spine:[-.10,0,0],head:[-.34,0,0],armL:[-2.02,0,.10],foreL:[-.62,0,-.08],armR:[-2.02,0,-.10],foreR:[-.62,0,.08],wpn:[1.5,0,0],two:0},
  hug:{...EASE,hips:[.03,0,0],spine:[.12,0,0],head:[.06,.22,.10],armL:[-1.30,0,.30],foreL:[-.42,0,-1.12],armR:[-1.22,0,-.30],foreR:[-.42,0,1.12],wpn:[2.4,0,0],two:0}};
// everyday poses put the sword away (hold:0); low ones trail the blade behind instead of into the ground
for(const n of['sit','meditate','sit2','wave','bowdeep','cheer','aimbow','aimaxe','throwaxe','pet','holdlantern','hug','fold'])POSE[n].hold=0;
for(const [n,a] of[['kneel',2.8],['open',2.85],['roll',3.0],['hurt',1.25],['heal',2.1],['talk',2.1],['throw1',2.35],['throw2',2.35]]){const p=POSE[n];p.wpn=[a-(p.hips?.[0]||0)-p.spine[0]-p.armR[0]-p.foreR[0],0,0]}
export function calm(t){const s=Math.sin(t*1.7),w=Math.sin(t*.37);return{two:0,lift:[-.02+s*.003],hips:[0,-.06,.035*w],spine:[.015+s*.014,-.03,-.03*w],head:[-.01,.08+Math.sin(t*.45)*.18,.02*w],armL:[.03+s*.01,0,.075],foreL:[-.26,0,-.04],armR:[.06-s*.01,0,-.085],foreR:[-.22,0,0],wpn:[2.10,0,0],thighL:[-.12,0,.06],shinL:[.15,0,0],thighR:[.07,0,-.10],shinR:[.07,0,0]}}
export function guard(i,t){const g=GUARD[i],s=Math.sin(t*2.3)*.03,u=Math.sin(t*1.15)*.03;return{...g,hips:[g.hips[0],g.hips[1]+u,0],spine:[g.spine[0]+s,g.spine[1]-u,g.spine[2]],armR:[g.armR[0]-s*.5,0,g.armR[2]],lift:[g.lift[0]+s*.25]}}
// locomotion with direction: f forward, r right (strafing keeps the guard up)
export function gait(p,f,r,sp,armed,g=0){const s=Math.sin(p),c=Math.cos(p),k=Math.min(1,sp/6.5),q=Math.min(1,Math.max(0,(sp-6)/3)),a=.40+.60*k+.10*q,up=.42+1.0*k+.35*q,F=Math.max(f,-.3),L=Math.sign(f||1),h=(.03+.12*k+.08*q)*F;
  // hips turn with the striding leg, the chest answers the other way and the head stays on the path
  const o={lift:[-.05-.03*k+Math.abs(c)*(.03+.05*k)],hips:[h,s*-(.10+.08*k)*f+r*.25,c*(.045-.01*k)-r*.03],spine:[(.05+.16*k+.08*q)*F,s*(.14+.20*k)*f-r*.1,c*-.05-r*.05],head:[-(.04+.20*k+.12*q)*F,s*-(.04+.12*k)*f-r*.12,0],
    thighL:[-s*a*f-.12*k-h-.10*q,0,.04+s*a*.5*r],shinL:[Math.max(0,c*L)*up+.10+(.22*k+.30*q)*Math.max(0,s*L),0,0],thighR:[s*a*f-.12*k-h-.10*q,0,-.04-s*a*.5*r],shinR:[Math.max(0,-c*L)*up+.10+(.22*k+.30*q)*Math.max(0,-s*L),0,0],two:0};
  if(armed){const G=GUARD[g],b=c*.03*(1+k);o.armR=[G.armR[0]+b,0,G.armR[2]];o.foreR=[G.foreR[0]-b,0,0];o.wpn=G.wpn;const y=G.hips[1]+G.spine[1];o.spine=[G.spine[0]*.6+o.spine[0],y*.8+o.spine[1]*.45,o.spine[2]+G.spine[2]];o.head=[-.05+o.head[0]*.8,-y*.8-r*.12,0];o.two=1}
  else{const e=k>.75?1:0,w=.35+.55*k;o.armL=[s*w*f-.06*k,0,.10+.08*k];o.foreL=[-.30-.95*k-.25*Math.max(0,-s*f)*k,0,-.10*k];o.armR=e?[.46-s*.20*f,0,-.24]:[-s*w*.55*f,0,-.12];o.foreR=[-.24-.30*k,0,0];
    // the blade is carried steady behind the leg, whatever the arm does
    o.wpn=[2.12+.12*k-(o.hips[0]+o.spine[0]+o.armR[0]+o.foreR[0]),0,0]}return o}

// ---- apply
const q1=new T.Quaternion(),q2=new T.Quaternion(),m1=new T.Matrix4(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),X=new T.Vector3(),Y=new T.Vector3(),Zv=new T.Vector3(),D=new T.Vector3(),PL=new T.Vector3();
export function setPose(ch,p,rate,dt){const k=1-Math.exp(-rate*dt),c_=ch.cur;if(ch.sheathe){if(p.hold===0){if(!ch.sheathed){ch.sheathe(true);ch.away=1}}else if(ch.away){ch.away=0;ch.sheathe(false)}}for(const n of BONES){if(LOOSE.has(n)&&!p[n])continue;let t=p[n]||Z;const c=c_[n]||(c_[n]=[0,0,0]),o=ch.b[n];if(!o)continue;
    // ankles: the sole follows the ground until the shin leans too far, then the heel comes up
    if(!p[n]&&(n=='footL'||n=='footR')){const S=n[4],f=(p.hips?p.hips[0]:0)+(p['thigh'+S]||Z)[0]+(p['shin'+S]||Z)[0],z=(p['thigh'+S]||Z)[2];FT[0]=f>0?-Math.min(f,.62+f*.12):Math.min(-f*.8,.6);FT[2]=-z*.6;t=FT}
    for(let i=0;i<3;i++)c[i]+=((t[i]||0)-c[i])*k;o.rotation.set(c[0],c[1],c[2])}
  ch.lift+=((p.lift?p.lift[0]:0)-ch.lift)*k;ch.two+=((p.two||0)-ch.two)*k;ch.free=!!p.free||ch.lift<-.55||Math.min(c_.shinL[0],c_.shinR[0])>1.95;ch.b.hips.position.y=.95+ch.lift;if(ch.sheathed){ch.b.wpn.quaternion.copy(ch.sheathed)}}
const FT=[0,0,0];
// two-bone solver: a -> b -> end lands on target; sgn 1 bends like an elbow, -1 like a knee
function solve(a,b,l1,l2,target,pole,sgn,w){if(w<.02)return;a.getWorldPosition(A);const s=a.parent.getWorldScale(C).x;l1*=s;l2*=s;D.copy(target).sub(A);let d=D.length();const mx=(l1+l2)*.998;if(d>mx)d=mx;if(d<.05)return;D.normalize();const co=(l1*l1+d*d-l2*l2)/(2*l1*d),si=Math.sqrt(Math.max(0,1-co*co));PL.copy(pole).addScaledVector(D,-pole.dot(D)).normalize();
  B.copy(A).addScaledVector(D,co*l1).addScaledVector(PL,si*l1);C.copy(A).addScaledVector(D,d);
  Y.copy(A).sub(B).normalize();Zv.copy(PL).multiplyScalar(-sgn).addScaledVector(Y,PL.dot(Y)*sgn);if(Zv.lengthSq()<1e-6)return;Zv.normalize();X.crossVectors(Y,Zv);m1.makeBasis(X,Y,Zv);q1.setFromRotationMatrix(m1);a.parent.getWorldQuaternion(q2);q2.invert().multiply(q1);a.quaternion.slerp(q2,w);
  Y.copy(B).sub(C).normalize();Zv.crossVectors(X,Y).normalize();m1.makeBasis(X,Y,Zv);q2.setFromRotationMatrix(m1);q1.invert().multiply(q2);b.quaternion.slerp(q1,w);a.updateMatrixWorld(true)}
const G=new T.Vector3(),PO=new T.Vector3(),SOLE=[[0,-.066,-.055],[0,-.064,.165]],FP={L:new T.Vector3(),R:new T.Vector3()};
export function ik(ch,ground,grip=-.115){const g=ch.g,b=ch.b;g.updateMatrixWorld(true);
  if(ground){const y0=g.position.y,F=b.footL&&!ch.nofoot;
    if(ch.free){const dy=Math.max(-.3,Math.min(.3,ground(g.position.x,g.position.z)-y0));ch.drop+=(dy-ch.drop)*.25;b.hips.position.y+=ch.drop/ch.scale;g.updateMatrixWorld(true)}
    else{ // put the lower sole on the ground, whatever the pose does with the hips, then plant both feet on uneven ground
      if(F){let lo=9;for(const s of['L','R'])for(const v of SOLE){G.set(v[0],v[1],v[2]);b['foot'+s].localToWorld(G);if(G.y<lo)lo=G.y}
        lo=(lo-y0)/ch.scale;ch.seat=Math.max(-.30,Math.min(.30,lo>.05?lo-.05:lo>0?0:lo));if(ch.lift<-.08&&lo>0)ch.seat=Math.min(.3,lo);b.hips.position.y-=ch.seat;g.updateMatrixWorld(true)}
      let low=0;const dyS=[0,0];let i=0;for(const s of['L','R']){G.set(0,-.44,0);b['shin'+s].localToWorld(G);const dy=Math.max(-.34,Math.min(.34,ground(G.x,G.z)-y0));FP[s].copy(G);dyS[i++]=dy;if(dy<low)low=dy}
      ch.drop+=(low-ch.drop)*.25;b.hips.position.y+=ch.drop/ch.scale;g.updateMatrixWorld(true);PO.set(0,0,1).applyQuaternion(g.quaternion);i=0;
      for(const s of['L','R']){const p=FP[s];p.y+=dyS[i++];if(F)b['foot'+s].getWorldQuaternion(qf);KN.set(0,0,1).applyQuaternion(b['shin'+s].getWorldQuaternion(q1)).add(PO);solve(b['thigh'+s],b['shin'+s],.44,.44,p,KN.normalize(),-1,.9);if(F){b['shin'+s].getWorldQuaternion(q1);b['foot'+s].quaternion.copy(q1.invert().multiply(qf));b['foot'+s].updateMatrixWorld(true)}}}}
  if(ch.two>.02&&!ch.sheathed){G.set(0,-.004,grip);b.wpn.localToWorld(G);PO.set(.9,-.7,-.35).applyQuaternion(g.quaternion);solve(b.armL,b.foreL,.29,.29,G,PO,1,ch.two);
    // turn the wrist so the fist closes round the hilt
    b.foreL.getWorldQuaternion(q1);X.set(1,0,0).applyQuaternion(q1);Zv.set(0,0,1).applyQuaternion(q1);D.set(0,0,1).applyQuaternion(b.wpn.getWorldQuaternion(q2));let a=Math.atan2(D.dot(X),D.dot(Zv));if(a>2)a-=Math.PI;else if(a<-2)a+=Math.PI;q2.setFromAxisAngle(Y.set(0,1,0),a*ch.two);b.foreL.quaternion.multiply(q2);b.foreL.updateMatrixWorld(true)}}
const qf=new T.Quaternion(),KN=new T.Vector3();
// cloth and hair follow speed, turning and wind on little springs
export function cloth(ch,vf,vr,vy,turn,wind,dt){const S=ch.spr,t=S.t+=dt,q=ch.cur,bow=Math.max(0,q.hips[0]+q.spine[0]-.3),hb=Math.max(0,q.hips[0]+q.spine[0]+q.head[0]),w=Math.sin(t*3.1)*.5+Math.sin(t*5.3+1)*.3,a=Math.min(1.5,Math.abs(vf)*.10+Math.max(0,-vy)*.12),T_={coatL:[a*.75+wind*(.10+.08*w),0,.03-vr*.04-turn*.05],coatR:[a*.75+wind*(.10-.08*w),0,-.03-vr*.04-turn*.05],scarf1:[-1.25+Math.min(1.15,a*1.25+wind*.55)*Math.max(.15,1-bow)+w*.10*(wind+.2),vr*.05+turn*.12,0],scarf2:[-.22+Math.min(.4,a*.4)+Math.sin(t*4.2-1.1)*(.10+.12*wind),turn*.12+Math.sin(t*2.7)*.12*wind,0],pony1:[Math.max(.02,a*.8+wind*.22-hb*.7)+w*.05,0,-vr*.05-turn*.14+w*.05],pony2:[a*.5+wind*.12+Math.sin(t*3.6-1)*.09,0,-turn*.16+Math.sin(t*2.4-1)*.10]};
  dt=Math.min(dt,.034);for(const n in T_){const c=ch.cur[n],v=S.v[n]||(S.v[n]=[0,0,0]),st=n[0]=='c'?95:55,da=n[0]=='c'?11:6.5;for(let i=0;i<3;i++){v[i]+=((T_[n][i]-c[i])*st-v[i]*da)*dt;c[i]+=v[i]*dt}ch.b[n].rotation.set(c[0],c[1],c[2])}}
