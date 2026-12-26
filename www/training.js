// Master Toru: the opening film, nine lessons, training montages, guidance and ranks. Plugs into game.js (see CONTRACT.md).
// Other modules can use his voice and the film player through X.ren.say and X.ren.film (see "shared" near the end).
import {SOAK,COST} from './data.js';
const PI=Math.PI;

// ---------- words
const LESSONS=[ // open: boss count that opens it. hp and pw: permanent bonus
  {k:'foot',name:'Footwork',open:0,hp:6,pw:.02,need:7,sum:'Dodge his strikes. No steel, only feet.',goal:'Dodge 7 strikes'},
  {k:'cuts',name:'First Cuts',open:0,hp:4,pw:.03,need:3,sum:'Join your cuts into one breath.',goal:''},
  {k:'water',name:'Still Water',open:0,hp:6,pw:.02,need:3,sum:'Meet his blade at the last moment, three times.',goal:'Parry 3 times'},
  {k:'stone',name:'Breaking Stone',open:1,hp:5,pw:.04,need:3,sum:'Heavy blows against a guard that does not move.',goal:'Break his guard 3 times'},
  {k:'leaf',name:'Falling Leaf',open:2,hp:8,pw:.02,need:5,sum:'Leave late. Only perfect dodges count.',goal:'5 perfect dodges'},
  {k:'breath',name:'One Breath',open:4,hp:5,pw:.04,need:2,sum:'One draw each. Best of three.',goal:'Win 2 draws of 3'},
  {k:'winds',name:'Four Winds',open:5,hp:6,pw:.04,need:8,sum:'He calls a stance. You answer in it.',goal:'Answer 8 calls'},
  {k:'blind',name:'Blindfold',open:7,hp:8,pw:.03,need:7,sum:'Mountain fog, and only the flash of his blade.',goal:'Dodge or parry 7 strikes'},
  {k:'last',name:'The Last Lesson',open:9,hp:12,pw:.06,need:2,sum:'No more teaching. He means it this time.',goal:''}];
const RANK=['Castaway','Floor Sweeper','Student','Blade Hand','Stone Breaker','Leaf Walker','Quiet Blade','Wind Reader','Fog Walker','Master of Windfold'];
const COUNT=['No machines','The first machine is','Two machines','Three machines','Four machines','Five machines','Six machines','Seven machines','Eight machines','Nine machines'];
const TALKS=[ // what he says at the dojo, by machines broken. The confession comes out in pieces.
  ['I was a carpenter before I was a swordsman. Ask me which one I regret.','The broom is by the wall. That is lesson zero.'],
  ['The Ox drags its left foot, yes? No, nobody told me. A guess.','You broke one. The island slept an hour longer last night.'],
  ['The hinges in the crab were good work. Somebody learned from somebody.','Two down. Your shoulders have stopped arguing with each other.'],
  ['When I was young I made toys. A wooden ox that walked down a table. The whole village laughed.','You met the Ronin, then. It bows before it fights. I always liked that detail.'],
  ['The toy got bigger. A farmer asked for one that could pull a plough. That was a good year.','Do not thank me for the lessons. You have not heard all of it yet.'],
  ['Then a lord asked for one that could pull a wagon of spears. I asked what for. I did not wait for the answer.','Every one of them has a small mark under the neck plate. A fold of wind. You have seen the same mark on my gate.'],
  ['The first machine was mine. I have owed you that sentence since the beach.','I sleep badly on nights you fight. Do not let it change your schedule.'],
  ['I taught the hands that built the rest. So I am teaching yours to take them apart.','Saying it out loud did not make it lighter. It did make it shorter.'],
  ['The Shogun was my student. Better questions than you. He never stayed for the answers.','I gave him the drawings. He gave himself away, one piece at a time.'],
  ['Nine. Only my worst mistake is left, and he knows my handwriting.','When you see him, look for the boy who swept this yard. If he is not there, do not be slow.'],
  ['It is quiet. I had forgotten the sound of nobody hammering.','I am making a toy again. An ox. It only walks down tables.']];
const BEFORE=['The Ox runs straight and thinks straight. Let it meet a wall.','Do not argue with the front of a crab. Parry the claw or go around.','The Ronin has manners. Parry every bow it gives you.','You cannot hit a rolling fire. Go through it, then wait for it to fall over.','Two foxes. Keep them close and end them together, or do the work twice.','The Mantis has two scythes and one rhythm. Learn it before it learns yours.','It will fly. Bring kunai. Three will change its mind.','Light cuts only polish a tortoise. Heavy blows, and stay under its cannons.','When the river goes quiet, run. When its head comes up, stop running.','He learned from me. So did you. Only one of you kept listening.','That bell is older than my shame. Step through the ring as it reaches your feet.','I did not draw this one. Nobody did. Save your spirit until it lies open.'];
const AFTER=['The Ox is scrap. I felt that one in my knees. Come and see me, there is a lesson about stone.','So the crab had a soft side. Most things do. Come home when you can.','You out-bowed the Ronin. It would have liked you.','The Wheel has stopped. The road smells better already.','Both foxes, together. Clean work. I would say more, but you would remember it.','No more scythes in the reeds. The farmers will pretend they were never afraid.','The Crane is down. Look up tonight. Nothing up there wants you.','I drew the Tortoise to keep people out of the rain. Thank you for ending what it became.','The river can be a river again. One left. You know his name.','It is done. Sit down somewhere. Let the wind be boring.','The bell is silent. Good. I never liked its opinions.','A black thing with no maker, and you put it down. I am running out of insults.'];
const WHY={1:'The Tide Crab wears plate as thick as a door. With a level 2 blade you cut. Without it you knock.',3:'The Ember Wheel is forged twice. It needs a level 3 blade. Iron sits in the dark rocks on the slopes.',5:'The Mantis blocks with steel legs. A level 4 blade goes through. Yours would only ring.',7:'The Tortoise has eaten better swords than yours. Level 5, or it eats another.',9:'The Shogun folded his own armour. Only a level 6 blade will mark it. Do not go with less, I know his work.'};
const UPS={2:'You carry enough for a better edge. See a swordsmith. Every fight gets shorter by a third.',3:'Silk, iron, coins. The smith can fold your blade again. Do it before you need it.',4:'You can pay for a level 4 blade now. Pride is free, but steel cuts better.',5:'The smith is waiting for that jade in your bag. A level 5 edge, hunter.',6:'You have what a level 6 blade costs. That is the last one there is. Go.'};
const TIPS={
  raider:['The raider swung twice. You guarded once. Hold until he is done.','Swordsmen hate Heron stance. That is why I like it.'],
  lancer:['A spear is long and stupid. Step past the point, or use Wolf stance.','You backed away from a spear. That is where a spear wants you.'],
  archer:['The archer killed you, not the swords. Take him first, or throw a kunai.','A late guard sends an arrow home. Try it. He will be surprised.'],
  brute:['Red flash, big arms. You do not block that. You leave.','Brutes break under heavy blows. Light ones only wake them up.'],
  ox:['The Ox needs a straight line. Stand near the edge of the ring and step aside.','It cannot turn while it runs. You can.'],
  crab:['You hit the shell again, yes? Parry the claw. It opens the front.','When it spins, walk away. When it stops, walk back.'],
  ronin:['Stop dodging the Ronin. Parry. Each one cracks its guard.','Its last cut comes late. Wait for it.'],
  wheel:['Roll toward the Wheel, not away. It is faster than you.','Three runs, then it falls over. Count to three.'],
  fox:['Hurt both foxes evenly. The living one wakes the dead one.','Lock on to one and keep the other where you can see it.'],
  mantis:['First scythe, second scythe. Your guard dropped between them.','When it leaves the ground, so should your plans. Move.'],
  crane:['More kunai. Three hits bring it down, and merchants sell them.','It dives where you stand. So do not stand.'],
  tortoise:['You were too far away. Under its chin the cannons cannot see you.','Save your light cuts. The shell does not feel them.'],
  serpent:['It bites where you were. Keep walking until it surfaces, then hit the head.','Do not stand in front of the water jet. It turns slower than you do.'],
  shogun:['He repeats my lessons. Gold you answer, red you leave.','He is slowest just after his longest combo. Be patient. I was not.'],
  monk:['Do not run from the rings. Dodge into them as they arrive.','Stay close to the bell. The gaps are wider than they look.'],
  dragon:['It opens its mouth, you move sideways. Not back. Sideways.','Keep three spirit for the moment it lies open.'],
  fall:['You ran out of health before you ran out of courage. Bring rice next time.']};
const LINES={ // spoken in lessons: a start, p progress in order, m mistakes, w win
  foot:{a:'Red flash means a blow you cannot block. Do not be there.',p:['One.','Better. You looked surprised. Do not.','My broom moves less than you did there. Good.','Now I stop being polite.','Good feet. Shame about the face you make.','One more.'],m:['That was my slow one.','You watched the sword. Watch the shoulder.','Again. The ground is not going anywhere.'],w:'Good. You have learned to not be somewhere. Most people never do.'},
  cuts:{a:'Four cuts, one breath. If you stop to admire the first, I will hit you.',p:['There. That was a sentence, not four words.','Again, and finish it with a heavy blow.'],m:['You admired it.','Longer than that. I am old, not patient.'],w:'That was fencing. Before, it was gardening.'},
  water:{a:'Gold flash. Raise your guard late, just before it lands.',p:['Hear that? That is the sound you want.','Again. I will hide the timing this time.'],m:['Too early. That was a wall. I asked for a door.','Wait for it. Then wait a little more.','A blade is only fast at the end.'],w:'Still water. For a moment there I could not see you thinking.'},
  stone:{a:'I will not move. Light cuts bore me. Make me care.',p:['I felt that in my teeth. Harder now.','Heavier. Pretend I am your landlord.'],m:['You rested. So did my guard.','Do not trade blows with a wall. Heavy ones, between my swings.'],w:'Ow. Good. Do not tell anyone I said ow.'},
  leaf:{a:'You leave too early. A leaf waits until the wind is touching it.',p:['There. You felt it slow down, yes?','Late is the new early.','I would clap, but I am holding a sword.','One more. The fast one.'],m:['Early. You left before I arrived.','Now I have to be faster. Your fault.','A leaf does not flinch.'],w:'I cut the air where you were. The air was very impressed.'},
  breath:{a:'One draw. Hold it. Let go when I move, not when you hope I move.',p:['Hm. That one was yours.'],m:['You drew at a thought. Draw at a thing.','Late. I had time to feel sorry for you.'],w:'I blinked, and it was over. I do not blink much.'},
  winds:{a:'I call the wind. You stand in it. Then you cut.',p:['Yes.','Faster.','Your hands knew that one before you did.','Yes. Again.','Do not think. It shows.','Two more.','Last.'],m:['Wrong wind.','The enemy will not wait while you choose.'],w:'Four stances, one swordsman. It took me eleven years. I am not bitter.'},
  blind:{a:'The fog comes down from the mountain at this hour. I will be in it. Look for the flash.',p:['You did not see me. You still knew.','Behind the flash there is always a foot. Listen for it.','Good. Now two of me.','I am standing where I should not be. So should you.','Quiet. Good. Quiet.','Last one. I will be fair. No, I will not.'],m:['You looked where I was.','Stop searching. Wait.'],w:'Open your eyes. Oh. They were open. Good.'},
  last:{a:'I have nothing left to explain. Defend yourself.',p:['Good. That was the lesson. This is the exam.'],m:['Get up. He will not wait for you to get up.','Red, you leave. You know this.'],w:'Enough. I have nothing left to teach you. It is very annoying.'}};
const FAILS={foot:'Three things hit you: my sword, the ground, and the truth. Watch my shoulder, not the blade.',cuts:'You cut, you stopped, you got hit. Do not stop.',water:'You guard too soon. Count the flash, then half a breath more.',stone:'You traded with me, and I am better at trading. Hit after I swing, not before.',leaf:'Wait until you are sure it is too late. Then go.',breath:'Two draws to me. Empty your head and hold. The flash will tell you.',winds:'Know where each stance lives in your hand. Then I will call again.',blind:'Stay still, face the flash, answer once. Running in fog is only falling with extra steps.',last:'You lasted longer than the last one. He built machines about it. Rest, then again.'};

export default function(X){
const {T,clamp,hyp,ang,rnd,pick}=X,$=X.$,P=X.POSE,M=X.MOVE,g=(x,z)=>X.ground(x,z),D0=X.sites.find(s=>s.kind=='dojo'),CX=D0.x,CZ=D0.z+1.5,YR=10.5;
const key=(k,t)=>X.TOUCH?t:k,lerp=(a,b,k)=>a+(b-a)*k,noop=()=>{},duo=()=>!!(X.net&&X.net.on);
const data=()=>X.save.training||{done:0,said:{}},lv=()=>Math.min(9,data().done||0),bonus=n=>LESSONS.slice(0,n).reduce((a,l)=>[a[0]+l.hp,a[1]+l.pw],[0,0]);
const next=()=>lv()<9?LESSONS[lv()]:null,ready=()=>{const n=next();return !!n&&X.beaten()>=n.open};
let F=null,L=null,K=null;

// ---------- page elements
const css=document.createElement('style');css.textContent=`
#tr-sub{position:fixed;left:50%;top:calc(var(--t) + 32px);transform:translateX(-50%);width:max-content;max-width:min(520px,46vw);padding:7px 16px 8px;background:#0a0608b8;color:var(--paper);text-align:center;font:500 16px/1.35 Body;pointer-events:none;opacity:0;transition:opacity .25s;text-wrap:balance}
#tr-sub b{display:block;font:400 17px/1.1 Title,serif;color:var(--gold);margin-bottom:2px}#tr-sub.on{opacity:1}
#tr-sub.film{top:auto;bottom:calc(11vh + 10px);background:#0a060894;font-size:19px;max-width:min(760px,88vw)}#tr-sub.film b{font-size:20px}
#tr-fade{position:fixed;inset:0;background:#080507;opacity:0;pointer-events:none}
#tr-skip{position:fixed;right:var(--r);bottom:max(8px,calc(5.5vh - 11px));font:500 14px/22px Body;color:var(--paper);opacity:.85;pointer-events:none;text-shadow:0 1px 3px #000}
#tr-fog{position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity 1.2s;background:linear-gradient(#aab4c0f5,#aab4c0d8 30%,#aab4c040 62%,#aab4c018)}
#tr-rank{font:400 17px/1.1 Title,serif;color:var(--gold);white-space:nowrap;margin-bottom:2px}#tr-rank,#tr-goal,#tr-call{text-shadow:0 0 3px #000c,0 1px 3px #000,0 0 10px #000a}
#tr-goal{position:absolute;right:var(--r);top:calc(var(--t) + 56px);width:min(240px,31vw);text-align:right;font-size:15px;line-height:1.35}#tr-goal b{font:400 21px/1.1 Title,serif;display:block;margin-bottom:2px}#tr-goal .p{display:flex;gap:8px;justify-content:flex-end;margin:8px 3px 0}#tr-goal .p i{width:11px;height:11px;transform:rotate(45deg);background:#0a0608a8;box-shadow:0 0 0 1.5px #f3e8d299}#tr-goal .p i.on{background:var(--gold);box-shadow:0 0 0 1.5px var(--gold)}#tr-goal .bar i{background:var(--gold)}
#tr-call{position:absolute;left:0;right:0;top:27%;text-align:center;font:400 clamp(30px,6vw,52px)/1 Title,serif}#tr-call .bar{width:140px;margin:10px auto 0;height:5px}#tr-call small{display:block;font:500 16px/1.4 Body;margin-top:6px}
body.tr-film #hud{opacity:0}body.tr-film #hud,body.tr-film #hud *{pointer-events:none!important}body.tr-lesson #goal,body.tr-lesson #comp,body.tr-lesson #ms-goal,body.tr-lesson #ms-mk,body.tr-lesson #ms-foe,body.tr-film #ms-mk{display:none!important}
body.tr-duel #pad .act:not(#bA),body.tr-duel #stick,body.tr-duel #tl{visibility:hidden}
#pb .tr-l{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:0 24px;margin:4px 0 14px}#pb .tr-l div{display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid #f3e8d226;font-size:15px}#pb .tr-l span{opacity:.85;text-align:right}#pb .tr-l .on span{color:var(--gold);opacity:1}
@media(max-width:620px){#tr-sub{top:calc(var(--t) + 236px);max-width:90vw}#tr-sub.film{top:auto}#tr-goal{width:48vw}#tr-call{top:39%}body.tr-lesson #tr-sub:not(.film){top:calc(var(--t) + 176px)}}
@media(max-height:430px){#tr-sub:not(.film){top:calc(var(--t) + 58px);font-size:15px;padding:5px 12px 6px}#tr-sub.film{font-size:17px}}`;document.head.append(css);
const el=(id,to,before)=>{const e=document.createElement('div');e.id=id;before?to.insertBefore(e,before):to.append(e);return e},hudE=$('hud'),B_=document.body,fogE=el('tr-fog',B_,hudE),fade=el('tr-fade',B_,$('title')),subE=el('tr-sub',B_,$('title')),skipE=el('tr-skip',B_,$('title')),goalE=el('tr-goal',hudE),callE=el('tr-call',hudE),rankE=el('tr-rank',$('me'),$('me').firstChild);
skipE.textContent=key('Press any key to skip','Tap to skip');for(const e of[skipE,goalE,callE])e.classList.add('hide');
const html=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};

// ---------- his voice: one line at a time
let queue=[],line=null,lineT=0,quiet=0,clockT=0,gap=0;
function show(who,t,film){const k=who+'|'+t;if(subE._k!==k){subE._k=k;subE.textContent='';if(who){const b=document.createElement('b');b.textContent=who;subE.append(b)}subE.append(t)}subE.classList.toggle('film',!!film);subE.classList.add('on')}
const hush=()=>{line=null;lineT=0;subE.classList.remove('on')};
// pri 0: guidance, 1: important guidance, 2: in a lesson (replaces what is on screen)
function say(t,pri=0,delay=0,life=40,who='Master Toru'){if(!t)return;if(pri==2){queue=[];line=null;quiet=0}if(queue.length>3&&!pri)return;queue.push({t:''+t,pri,who,at:clockT+delay,end:clockT+delay+life})}
const once=(k,t,pri,delay)=>{const d=X.save.training;if(!d||d.said[k])return false;d.said[k]=1;say(t,pri,delay);return true};
const fighting=()=>X.foes.some(e=>e.alert&&e.state!='dead'&&(e.boss||X.dist(e,X.hero)<22));
function voice(dt){clockT+=dt;const on=X.mode=='play'&&!F;if(line){lineT-=dt;if(lineT<=0&&!F){hush();quiet=gap}else if(!F)subE.classList.toggle('on',on);return}
  quiet-=dt;queue=queue.filter(q=>q.end>clockT);if(!on||!queue.length)return;const busy=!L&&fighting(),i=queue.findIndex(q=>q.at<=clockT&&(q.pri==2||quiet<=0)&&(q.pri>0||!busy));if(i<0)return;const q=queue[i];if((q.pri<2||L&&L.ph=='intro')&&+$('msg').style.opacity>0)return;
  queue.splice(i,1);line=q;lineT=clamp(1.5+q.t.length*.055,2.2,6.5);gap=q.pri==2?0:q.pri?3:9;show(q.who,q.t);X.sfx('ui')}

// ---------- films
// shot: {d seconds, line, who, tod, red, wide (portrait distance), init(q), step(t,k,dt,q), cam(t,k,q) -> [x,y,z, lookx,y,z]}. q is a scratch object for the shot; q.y overrides the hero's height.
const clear=()=>{if(!duo())for(const e of[...X.foes])X.removeFoe(e)};
function film(shots,end){if(F||L||X.control||X.boss||!shots.length)return false;hush();const h=X.hero;if(X.horse)X.horse.on=false;F={shots,i:-1,t:0,all:0,end,tod:X.world.tod,yaw:X.yaw,from:[h.x,h.z],act:[],props:[]};clear();X.lock=null;h.block=false;X.clearIn();
  X.control={step:filmStep,camera:filmCam,press:noop,release:noop,tr:1};X.film(true);B_.classList.add('tr-film');skipE.classList.remove('hide');cutTo(0);return true}
function clearShot(){setFog(0);for(const a of F.act){X.scene.remove(a.c.g);a.c.dispose()}for(const m of F.props){X.scene.remove(m);m.geometry.dispose();m.material.dispose()}F.act=[];F.props=[]}
function cutTo(i){clearShot();F.i=i;F.t=0;const s=F.shots[i],h=X.hero;h.spin=h.tip=h.hop=0;h.state='film';h.fightT=0;F.s={};X.world.tod=s.tod??F.tod;X.world.redT=s.red||0;X.U.red.value=s.red||0;if(s.init)s.init(F.s);for(const a of F.act)drive(a,a.pose||X.calm(0),999,.03);show(s.who||'',s.line||'',true);F.pos=[h.x,h.z]}
function actor(type,x,z,yaw,o={}){const c=o.machine?X.makeMachine(type):X.makeChar(type),a={c,x,z,y:g(x,z),yaw,ph:0,...o};X.scene.add(c.g);if(F)F.act.push(a);return a}
function mesh(geo,col,x,y,z){const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:col}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;X.scene.add(m);F.props.push(m);return m}
function drive(a,p,rate,dt,vf=0){if(!a.c.b)return;X.setPose(a.c,p,rate,dt);X.cloth(a.c,vf,0,0,0,.45+X.U.gust.value*.5,Math.min(dt,.034))}
function filmStep(dt){const h=X.hero;if(!X.control||X.control.tr!==1||hyp(h.x-F.pos[0],h.z-F.pos[1])>3||X.boss){stopFilm(false);return}F.t+=dt;F.all+=dt;let s=F.shots[F.i];if(F.t>=s.d){if(F.i+1>=F.shots.length){stopFilm(true);return}cutTo(F.i+1);s=F.shots[F.i]}
  if(s.step)s.step(F.t,F.t/s.d,dt,F.s);else drive(h,X.calm(F.t),6,dt);h.y=F.s.y??g(h.x,h.z);h.inv=.4;F.pos=[h.x,h.z];clear();const k=Math.max(1-F.t/.35,(F.t-s.d+.3)/.3,0);fade.style.opacity=clamp(k,0,1).toFixed(2)}
function filmDraw(){for(const a of F.act){if(!a.fly)a.y=g(a.x,a.z);a.c.g.position.set(a.x,a.y,a.z);a.c.g.rotation.y=a.yaw;if(a.c.b&&!a.fly&&!a.flat)X.ik(a.c,X.ground)}}
const cv=new T.Vector3();
function filmCam(dt,cam,look){const s=F.shots[F.i],h=X.hero,c=s.cam?s.cam(F.t,F.t/s.d,F.s):[h.x+Math.sin(h.yaw+.5)*4,h.y+1.2,h.z+Math.cos(h.yaw+.5)*4,h.x,h.y+1.1,h.z],k=X.W()<X.H()?s.wide||1.5:1;look.set(c[3],c[4],c[5]);cv.set(c[0],c[1],c[2]).sub(look).multiplyScalar(k).add(look);cv.y=Math.max(cv.y,g(cv.x,cv.z)+.35,X.waterAt(cv.x,cv.z)+.3);cam.position.copy(cv);cam.lookAt(look)}
function stopFilm(home){const f=F,h=X.hero;clearShot();F=null;if(X.control&&X.control.tr==1)X.control=null;X.film(false);B_.classList.remove('tr-film');skipE.classList.add('hide');fade.style.opacity=0;hush();X.world.tod=f.tod;X.world.redT=0;X.U.red.value=0;if(!duo())for(const s of X.sites)s.live=false;if(h.state=='film')X.st(h,'move');h.spin=h.tip=h.hop=0;
  if(home){X.yaw=f.yaw;X.place(f.from[0],f.from[1])}if(f.end)f.end(home)}
// any key or tap skips. Movement keys also reach the game, so a held key keeps walking
let skipAt=-1e9;
addEventListener('keydown',e=>{if(!F||X.mode!='play')return;if(!/^(Key[WASD]|Arrow|Shift)/.test(e.code)){e.stopImmediatePropagation();e.preventDefault()}if(!e.repeat&&F.all>.5)stopFilm(true)},true);
for(const n of['pointerdown','mousedown','touchstart'])addEventListener(n,e=>{if(!F||X.mode!='play'){if(performance.now()-skipAt<350){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()}return}e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();if(n=='pointerdown'&&F.all>.5){skipAt=performance.now();stopFilm(true)}},{capture:true,passive:false});

// ---- pieces for films
const BX=-46,BZ=150,SEA=4.86,at=(x,z,a,d)=>[x+Math.sin(a)*d,z+Math.cos(a)*d];
const lake=X.sites.find(s=>s.name=='Heron Lake')||X.sites.find(s=>s.kind=='lake');
const med=()=>P.meditate||P.sit||{...P.kneel,armL:[-.6,0,-.2],foreL:[-1.0,0,0],armR:[-.6,0,.2],foreR:[-1.0,0,0]},bow=()=>P.bowdeep||{...X.calm(0),spine:[.95,0,0],head:[.2,0,0]};
const heroAt=(x,z,yaw,p)=>{const h=X.hero;h.x=x;h.z=z;h.y=g(x,z);h.yaw=yaw;X.setPose(h.c,p||X.calm(0),999,.03)},hp_=(p,rate,dt,vf)=>drive(X.hero,p,rate,dt,vf);
const flat=q=>{const h=X.hero;h.hop=.11;q.y=g(h.x,h.z)-.11}; // hop switches off foot planting, for lying down
const shake=(p,s,t)=>{const a=(1-s)*.16,q={...p},sp=p.spine||[0,0,0];q.spine=[sp[0]+Math.sin(t*9)*a*.6,sp[1]+Math.sin(t*6.3)*a,Math.sin(t*7.1)*a];if(p.armR)q.armR=[p.armR[0]+Math.sin(t*8.3)*a,p.armR[1],p.armR[2]+Math.sin(t*5.7)*a];return q};
const leafDust=(x,z,y0,n,R=5)=>{if(Math.random()<n)X.parts.add(x+rnd(-R,R),y0+rnd(1.5,5),z+rnd(-R,R),rnd(-.7,.3),-.7,rnd(-.4,.4),3.2,rnd(.10,.17),pick(['#ff7a3a','#ffb04a','#e8502a']),.05,.1)};
const SEQ=['s1','s2','up','s3'];
function swings(s,ln,o={}){return{d:3.9,tod:o.tod??.95,line:ln,init(q){heroAt(CX,CZ,.5,M.s1[0][1]);q.n=-1;q.p=lerp(1.25,.40,s);if(o.pair)q.r=actor('master',CX-2.4,CZ+.6,.5);else q.r=actor('master',CX-3.6,CZ-1.8,1.2,{pose:P.fold})},
  step(t,k,dt,q){const n=t/q.p|0,u=t/q.p%1,m=(o.seq||SEQ)[n%4],h=X.hero,trip=s<.3&&n%2==1&&u>.5;if(trip)hp_(P.hurt,9,dt);else hp_(shake(X.mix(M[m],u),s,t),lerp(12,30,s),dt,u>.3&&u<.5?4:0);
    if(q.n<n&&u>.36&&!trip){q.n=n;X.sfx('swing');X.slash(h,lerp(1.3,2.1,s),lerp(1.2,2.8,s),n%2?1:-1,m=='s3'?1.45:m=='up'?1.2:.4,s>.6?'#ffc24a':'#f3e8d2',1.15,.3);if(s>.5)for(let i=0;i<8;i++)X.parts.add(h.x+Math.sin(h.yaw+rnd(-.8,.8))*2,h.y+rnd(.3,1.6),h.z+Math.cos(h.yaw+rnd(-.8,.8))*2,rnd(-2,2),rnd(0,2),2.5,1,.12,'#ff9a4a',1,1)}
    if(o.pair)drive(q.r,X.mix(M[m],u),30,dt);else drive(q.r,{...X.calm(t),...P.fold},8,dt)},
  cam:t=>{const a=1.15-t*.10,r=4.9,y=g(CX,CZ);return[CX+Math.sin(a)*r-(o.pair?.8:0),y+.95,CZ+Math.cos(a)*r,CX-(o.pair?1.2:.5),y+1.05,CZ]}}}
let shr=null;const shore=()=>{if(shr!=null)return shr;let bs=1e9;for(let a=0;a<6.28;a+=.13){const[x,z]=at(lake.x,lake.z,a,lake.R*1.12),y=g(x,z)-lake.level,q={x,z};X.world.collide(q,1.2);const c=hyp(...X.slope(x,z))*2+Math.abs(y-.35)*2+(y<.08?9:0)+(hyp(q.x-x,q.z-z)>.01?4:0);if(c<bs){bs=c;shr=a}}return shr};
function lakeShot(s,ln,o={}){const a0=shore(),[x,z]=at(lake.x,lake.z,a0,lake.R*1.12),yw=Math.atan2(lake.x-x,lake.z-z),[mx,mz]=at(x,z,yw-PI/2,o.alone?0:.85);return{d:3.9,tod:o.tod??.51,line:ln,init(q){heroAt(x,z,yw,med());const[a,b]=at(x,z,yw-PI/2,1.7);if(!o.alone)q.r=actor('master',a,b,yw,{pose:med()})},
  step(t,k,dt,q){const n=(1-s)*Math.max(0,Math.sin(t*1.9)),m=med(),sp=m.spine||[0,0,0];hp_({...m,spine:[sp[0]+n*.45,sp[1],n*.12],head:[(m.head||[0])[0]+n*.45,0,0]},6,dt);if(q.r)drive(q.r,med(),6,dt);leafDust(x,z,g(x,z),dt*6,6);if(s>.55){const b=t*1.6;for(let i=0;i<2;i++)if(Math.random()<dt*20)X.parts.add(x+Math.sin(b+i*PI)*1.2,g(x,z)+.4+i*.5,z+Math.cos(b+i*PI)*1.2,Math.cos(b+i*PI)*2,.3,-Math.sin(b+i*PI)*2,1.1,.13,'#ffd8a0',0,.2)}},
  cam:t=>{const[a,b]=at(mx,mz,yw+2.35,5+t*.1),y=g(x,z);return[a,y+1.7,b,mx+Math.sin(yw)*1.2,y+.95,mz+Math.cos(yw)*1.2]}}}
function leaves(s,ln){return{d:3.9,tod:.74,line:ln,init(q){heroAt(CX,CZ,.2,M.iai[0][1]);q.n=0;q.at=s<.6?[1.7]:s<.85?[.8,1.7,2.5]:[.5,1.0,1.45,1.9,2.4,2.9]},
  step(t,k,dt,q){const h=X.hero;leafDust(CX,CZ,g(CX,CZ),dt*26,3.4);const i=q.at.findIndex(a=>t>a-.35&&t<a+.35),j=q.at[i];if(j!=null){hp_(X.mix(M[['iai','s2','up','s1'][i%4]],clamp((t-j+.35)/.7*.9,0,1)),30,dt,3);if(q.n<=i&&t>j){q.n=i+1;X.sfx('swing');X.slash(h,2.8,2.6,i%2?-1:1,(.2+i*.35)%1.2,'#dfe8ff',1.3,.4);for(let e=0;e<lerp(4,16,s);e++){const a=h.yaw+rnd(-1.1,1.1),r=rnd(1.2,2.8),y=h.y+rnd(.8,2.2);for(const d of[-1,1])X.parts.add(h.x+Math.sin(a)*r,y,h.z+Math.cos(a)*r,d*rnd(.4,1.4),rnd(-.3,.5),rnd(-.4,.4),1.8,.11,'#ff8a3a',.7,.8)}}}else hp_(M.iai[0][1],10,dt)},
  cam:t=>{const a=.65+t*.07,y=g(CX,CZ);return[CX+Math.sin(a)*4.3,y+.8,CZ+Math.cos(a)*4.3,CX,y+1.15,CZ]}}}
const PST=[[0,0,1.0],[1.3,.5,1.35],[2.5,-.3,1.1]];
function posts(s,ln,o={}){return{d:3.9,tod:o.tod??.9,line:ln,init(q){const y=g(CX,CZ);for(const[a,b,e]of PST)mesh(new T.CylinderGeometry(.15,.18,e+.6,10),'#b08458',CX+a,y+e/2-.3,CZ+b);heroAt(CX,CZ,.4);q.base=y;if(o.fog)setFog(.8);q.r=actor('master',CX-2.4,CZ-.8,1.0)},
  step(t,k,dt,q){const h=X.hero,one={spine:[.02,0,0],armL:[-.3,0,1.45],foreL:[-.15,0,0],armR:[-.3,0,-1.45],foreR:[-.15,0,0],wpn:[1.5,0,0],thighL:[-.05,0,.02],shinL:[.1,0,0],thighR:[-1.35,0,-.1],shinR:[1.7,0,0],two:0};let y=PST[0][2],p=one;
    if(s<.4){const f=t-1.9;if(f>0){const u=Math.min(1,f/.45);h.x=CX+u*.9;h.z=CZ+u;y=lerp(PST[0][2],0,u*u);p=u<1?P.fall:P.open;if(u>=1&&!q.d){q.d=1;X.sfx('slam');X.bump(.3);X.spark(h.x,q.base+.2,h.z,14,'#c8a070',4)}}else{const w=.25+t*.12;p={...one,spine:[Math.sin(t*7)*w*.5,0,Math.sin(t*5.2)*w],armL:[-.3+Math.sin(t*9)*w,0,1.45],armR:[-.3-Math.sin(t*9)*w,0,-1.45]}}}
    else{const T_=lerp(1.9,1.0,s),n=t/T_|0,u=clamp((t/T_%1-.55)/.45,0,1),a=PST[n%3],b=PST[(n+1)%3];h.x=CX+lerp(a[0],b[0],u);h.z=CZ+lerp(a[1],b[1],u);y=lerp(a[2],b[2],u)+Math.sin(u*PI)*.55;p=u>0?P.air:{...one,spine:[0,0,Math.sin(t*3)*(1-s)*.2]};if(s>.7&&u<=0)p={...M.iai[0][1],thighR:one.thighR,shinR:one.shinR,thighL:one.thighL,shinL:one.shinL,lift:[0]};if(u>0)h.yaw+=ang(Math.atan2(b[0]-a[0],b[1]-a[1])-h.yaw)*dt*8}
    q.y=q.base+y-.11;h.hop=.11;hp_(p,14,dt,0);drive(q.r,{...X.calm(t),...(s>.5?P.fold:P.talk)},8,dt)},
  cam:t=>{const y=g(CX,CZ);return[CX+1.4+t*.12,y+1.2,CZ+5.2,CX+.35,y+1.45,CZ]}}}
// a dry, level line of about 34 m for running, looked up once
let trk=null;const track_=()=>{if(trk)return trk;let bs=1e9;for(const[x,z]of[[BX,BZ],[-73,501],[CX,CZ],[CX+4,CZ+12],[-55,460]])for(let a=0;a<6.28;a+=.2){let c=0,y0=null;for(let d=-10;d<27;d+=3){const[u,w]=at(x,z,a,d),y=g(u,w);if(X.waterAt(u,w)>y-.1)c+=9;if(y0!=null)c+=Math.abs(y-y0);y0=y;const q={x:u,z:w};X.world.collide(q,1.6);if(hyp(q.x-u,q.z-w)>.01)c+=5}if(c<bs){bs=c;trk=[a,x,z]}}return trk};
function run(s,ln){const[a,x0,z0]=track_();return{d:3.9,tod:.98,line:ln,init(q){q.v=lerp(4.2,8.6,s);const[x,z]=at(x0,z0,a+PI,8);q.x=x;q.z=z;heroAt(x,z,a);const[u,w]=at(x,z,a,s<.35?2.4:-2.6);q.r=actor('master',u,w,a);q.ph=0;q.d=0},
  step(t,k,dt,q){const h=X.hero;q.d+=q.v*dt;q.ph+=dt*(3.2+q.v*1.28);[h.x,h.z]=at(q.x,q.z,a,q.d);h.yaw=a;const p=X.gait(q.ph,1,0,q.v,false);if(s<.35)p.spine=[p.spine[0]+.35,p.spine[1],Math.sin(q.ph)*.16];hp_(p,16,dt,q.v);[q.r.x,q.r.z]=at(q.x,q.z,a,q.d+(s<.35?2.4:-2.6-t*.9));const rv=s<.35?3:5;q.r.ph+=dt*(3.2+rv*1.28);drive(q.r,{...X.gait(q.r.ph,1,0,rv,false),...(s<.35?{armL:P.fold.armL,foreL:P.fold.foreL,armR:P.fold.armR,foreR:P.fold.foreR}:{})},14,dt,rv);if(Math.random()<dt*16)X.parts.add(h.x,h.y+.1,h.z,rnd(-1,1),1.2,rnd(-1,1),.5,.13,'#e8d8b0',4)},
  cam:(t,k,q)=>{const[x,z]=at(q.x,q.z,a,q.d+.6),[u,w]=at(x,z,a-PI/2+.5,-5.2),y=g(x,z);return[u,y+1.1,w,x,y+1.0,z]}}}
function bamboo(s,ln){const n=s<.3?1:s<.6?3:6;return{d:3.9,tod:.06,line:ln,init(q){heroAt(CX,CZ,.35,X.guard(0,0));q.p=[];const y=g(CX,CZ);for(let i=0;i<n;i++){const a=.35+(i-(n-1)/2)*.42,[x,z]=at(CX,CZ,a,1.85+(i%2)*.35);mesh(new T.CylinderGeometry(.06,.065,1.1,8),'#a8b84a',x,y+.55,z);const top=mesh(new T.CylinderGeometry(.055,.06,1.2,8),'#b4c456',x,y+1.7,z);q.p.push({m:top,v:0,a:rnd(.7,1.3)*(i%2?1:-1)})}q.hits=s<.3?[1.1,2.1,3.0]:[lerp(1.8,1.2,s)];q.n=0;q.cut=0},
  step(t,k,dt,q){const j=q.hits.findIndex(a=>t>a-.4&&t<a+.45),h=X.hero;if(j>=0){const u=(t-q.hits[j]+.4)/.85;hp_(shake(X.mix(M[s>.55?'iai':'s2'],u),s,t),24,dt,2);if(q.n<=j&&t>q.hits[j]){q.n=j+1;const last=j==q.hits.length-1;X.sfx(last?'crit':'block');X.slash(h,2.7,s>.3?3:1.6,1,.1,last?'#ffc24a':'#f3e8d2',1.15,.35);if(last)q.cut=t;else{const m=q.p[0].m.position;X.spark(m.x,h.y+1.1,m.z,8,'#d8e08a',3);q.p[0].sh=.3}}}else hp_(X.guard(0,t),10,dt);
    for(const o of q.p){if(o.sh>0){o.sh-=dt;o.m.rotation.z=Math.sin(t*50)*o.sh*.25}if(q.cut&&t>q.cut+.12){o.v+=9*dt;o.m.position.y=Math.max(h.y+.07,o.m.position.y-o.v*dt);if(o.m.position.y>h.y+.1){o.m.rotation.z+=o.a*2.4*dt;o.m.position.x+=o.a*.5*dt}else o.m.rotation.z+=(Math.sign(o.a)*PI/2-o.m.rotation.z)*Math.min(1,dt*9)}}},
  cam:t=>{const y=g(CX,CZ),[a,b]=at(CX,CZ,1.6,4.6);return[a+t*.1,y+1.25,b,CX+.7,y+1.05,CZ+.8]}}}
function spar(s,ln){const yw=SEA+PI/2;return{d:3.9,tod:.53,line:ln,wide:1.7,init(q){const[a,b]=at(BX,BZ,yw+PI,1.05),[c,d]=at(BX,BZ,yw,1.05);heroAt(a,b,yw,X.guard(0,0));q.r=actor('master',c,d,yw+PI);q.n=-1;q.p=lerp(1.3,.62,s)},
  step(t,k,dt,q){const n=t/q.p|0,u=t/q.p%1,h=X.hero,mine=n%2==0,m=SEQ[n%4],atk=X.mix(M[m],u),low=s<.4&&!mine&&n>=1,def=u<.3?X.guard(0,t):low?P.hurt:P.block;hp_(mine?atk:def,24,dt);drive(q.r,mine?(u<.3?X.guard(3,t):s<.4?{...X.calm(t),armR:[-1.2,0,.2],foreR:[-.4,0,0],wpn:[.3,0,.8]}:P.block):atk,24,dt);
    if(q.n<n&&u>.38){q.n=n;X.sfx(low?'hit':'parry');X.slash(mine?h:q.r,2.2,2,n%2?1:-1,m=='s3'?1.4:.4,'#ffd8a0',1.15,.3);X.spark(BX,g(BX,BZ)+1.3,BZ,lerp(8,26,s),'#ffc24a',6);if(low)q.push=1}
    if(q.push>0){q.push-=dt*2;h.x-=Math.sin(yw)*dt*2.4;h.z-=Math.cos(yw)*dt*2.4}},
  cam:t=>{const[a,b]=at(BX,BZ,SEA+PI+.10-t*.03,5.4),y=g(BX,BZ);return[a,y+.8,b,BX,y+1.15,BZ]}}}
function stone(s,ln){return{d:3.9,tod:.40,line:ln,init(q){heroAt(CX,CZ,.6,X.guard(1,0));const y=g(CX,CZ),[x,z]=at(CX,CZ,.6,1.9);q.o=[x,y,z];q.h=[];for(const d of[0,1]){const m=mesh(new T.SphereGeometry(.85,9,6,d*PI,PI),'#a59f94',x,y+.45,z);m.material.side=T.DoubleSide;m.material.flatShading=true;m.scale.set(1,.85,.9);m.rotation.y=.6+PI/2;q.h.push(m)}q.n=0},
  step(t,k,dt,q){const hits=[1.0,2.5],j=hits.findIndex(a=>t>a-.6&&t<a+.7);if(j>=0){hp_(X.mix(M.s3,clamp((t-hits[j]+.6)/1.3*.95,0,1)),20,dt);if(q.n<=j&&t>hits[j]){q.n=j+1;X.bump(.4);X.slash(X.hero,2.4,1.6,1,1.45,'#ffc24a',1.1,.35);X.spark(q.o[0],q.o[1]+.9,q.o[2],j?40:16,j?'#d8c8b0':'#ffe2b0',j?8:5,.2);X.sfx(j?'slam':'block');if(j)q.sp=1}}else hp_(X.guard(1,t),9,dt);if(q.sp){q.a=Math.min(1,(q.a||0)+dt*2.2);q.h.forEach((m,i)=>{const d=i?1:-1;m.position.x=q.o[0]+Math.cos(.6)*d*q.a*.5;m.position.z=q.o[2]-Math.sin(.6)*d*q.a*.5;m.rotation.z=d*q.a*-.35})}},
  cam:t=>{const y=g(CX,CZ),[a,b]=at(CX,CZ,1.65-t*.05,4.4);return[a,y+.9,b,CX+.7,y+.95,CZ+.8]}}}
function bowShot(ln){return{d:4.6,tod:.97,line:ln,init(q){heroAt(CX-1.5,CZ,PI/2);q.r=actor('master',CX+1.5,CZ,-PI/2)},step(t,k,dt,q){hp_(t>1.4&&t<3.4?bow():X.calm(t),4,dt);drive(q.r,t>.7&&t<3.1?bow():X.calm(t),4,dt);leafDust(CX,CZ,g(CX,CZ),dt*8,5)},cam:t=>{const y=g(CX,CZ);return[CX+.4-t*.1,y+1.1,CZ+5.4,CX,y+1.0,CZ]}}}
const MONTAGE=[
  ()=>[posts(.05,'Day one. The post won.'),run(.05,'He walked. You ran. He was ahead.'),posts(.45,'Day nine. The post is considering it.')],
  ()=>[swings(.08,'A hundred cuts before breakfast. Ninety of them bad.'),bamboo(.1,'The bamboo was told to be patient.'),swings(.4,'A hundred more. Sixty of them bad.')],
  ()=>[lakeShot(.1,'Sit, he said. It was the hardest thing yet.'),spar(.2,'Every mistake made a sound.'),lakeShot(.5,'One evening the lake forgot you were there.')],
  ()=>[run(.45,'Now he is the one behind.'),stone(.5,'One stone. One week. One crack.'),bamboo(.5,'Three stalks. One cut.')],
  ()=>[leaves(.5,'First, one leaf.'),posts(.65,'The posts have stopped winning.'),leaves(.7,'Then the next one, before it noticed.')],
  ()=>[lakeShot(.75,'Breathe out. Leave the rest of the world in.',{alone:1}),bamboo(.75,'Six stalks. They fell a moment after you were done.'),swings(.75,'Forty good cuts. No bad ones. He counted twice.')],
  ()=>[swings(.82,'Four stances. Then no seams between them.',{seq:['s1','s3','th','sp']}),posts(.85,'He moved a post while you were in the air.'),spar(.8,'He stopped holding back. He did not say so.')],
  ()=>[leaves(.95,'Eyes shut. The leaves are loud enough.'),posts(1,'The fog came. You did not come down.',{tod:.88,fog:1}),lakeShot(1,'Even the fish kept still.')],
  ()=>[spar(1,'Until dusk, and neither of you gave a step.'),swings(1,'The same cut. The same breath.',{pair:1}),bowShot('He bowed first.')]];

const opening=()=>[
  {d:6.2,tod:.565,red:.8,line:'You met the Hollow Shogun with a borrowed sword and a good reason. He needed only the sword.',wide:1.25,init(q){const[a,b]=at(BX,BZ,SEA,6.4);heroAt(BX,BZ,SEA,X.guard(0,0));q.m=actor('shogun',a,b,SEA+PI,{machine:1})},
    step(t,k,dt,q){const h=X.hero,u=t<2.6?t/2.6*.29:clamp(.30+(t-2.6)*.5,0,.95),hit=t>2.95;drive(q.m,t<.6?X.guard(3,t):X.mix(M.s3,u),t<2.6?5:24,dt);if(hit)flat(q);hp_(hit?t<3.35?P.hurt:P.dead:t>1.7?P.block:X.guard(0,t),hit?9:12,dt);if(hit&&!q.d){q.d=1;X.sfx('slam');X.sfx('crit');X.bump(1);X.slash(q.m,6,2,1,1.45,'#ff2412',2.6,.5);X.spark(h.x,h.y+1.2,h.z,40,'#ff6a3a',9,.2);X.ring(h.x,h.y,h.z,4,'#ff4a26',.6)}if(hit&&t<3.6){h.x-=Math.sin(SEA)*dt*2.4;h.z-=Math.cos(SEA)*dt*2.4}},
    cam:t=>{const[a,b]=at(BX,BZ,SEA+PI-.34,5.6-t*.18),y=g(BX,BZ),[c,d]=at(BX,BZ,SEA,2.6);return[a,y+.75,b,c,y+2.0,d]}},
  {d:4.6,tod:.93,line:'The sea kept you for a night. In the morning it gave you back.',wide:1.3,init(q){const p=q.p=at(BX,BZ,SEA,2.4);heroAt(...p,SEA+2.0,P.dead);flat(q)},step(t,k,dt,q){hp_(P.dead,20,dt);if(Math.random()<dt*9){const[a,b]=at(...q.p,rnd(0,6.28),rnd(.8,2.4));X.parts.add(a,g(a,b)+.15,b,0,.3,0,.8,.07,'#e8f4f8',0)}},
    cam:(t,k,q)=>{const[a,b]=at(...q.p,SEA+PI+.9-t*.05,3.6-t*.12),y=g(...q.p);return[a,y+1.3,b,q.p[0],y+.25,q.p[1]]}},
  {d:5.4,tod:.96,who:'Master Toru',line:'Still breathing. Good. I brought a shovel, but I did not want to use it.',wide:1.45,init(q){const p=q.p=at(BX,BZ,SEA,2.4);heroAt(...p,SEA+2.0,P.dead);flat(q);const[c,d]=at(...p,SEA+PI,6.4);q.r=actor('master',c,d,SEA)},
    step(t,k,dt,q){hp_(P.dead,20,dt);const r=q.r,D=hyp(r.x-q.p[0],r.z-q.p[1]);if(D>1.35){const v=2.1;r.x+=Math.sin(SEA)*v*dt;r.z+=Math.cos(SEA)*v*dt;r.ph+=dt*(3.2+v*1.6);drive(r,X.gait(r.ph,1,0,v,false),12,dt,v)}else{q.w=(q.w||0)+dt;drive(r,{...X.calm(t),spine:[.32,0,0],head:[.35,0,0],armR:[-.75+Math.sin(q.w*7)*.10,0,.05],foreR:[-.35,0,0],wpn:[1.2,0,0]},7,dt)}},
    cam:(t,k,q)=>{const[a,b]=at(...q.p,SEA+1.15,4.6),y=g(...q.p),[c,d]=at(...q.p,SEA+PI,.9);return[a,y+.7,b,c,y+.95,d]}},
  {d:5.8,tod:.99,who:'Master Toru',line:'You swing like someone closing a door. I can fix that. Come to my dojo.',wide:1.35,init(q){heroAt(BX,BZ,SEA+PI,P.kneel);const[c,d]=at(BX,BZ,SEA+PI,1.7);q.r=actor('master',c,d,SEA)},
    step(t,k,dt,q){hp_(t<3.2?{...P.kneel,head:[-.15,0,0]}:X.calm(t),5,dt);drive(q.r,t<3.4?{...X.calm(t),armL:[-1.15,0,-.1],foreL:[-.45,0,0],spine:[.18,0,0]}:{...X.calm(t),...P.talk},6,dt);if(t>3.4&&!q.b){q.b=1;X.sfx('bell')}},
    cam:t=>{const[a,b]=at(BX,BZ,SEA+PI/2+.65,3.9-t*.1),y=g(BX,BZ),[c,d]=at(BX,BZ,SEA+PI,.75);return[a,y+1.15,b,c,y+1.1,d]}}];
function startOpening(){return film(opening(),()=>{const d=X.save.training,h=X.hero;d.open=1;X.world.tod=.26;h.hp=h.max=X.maxHp();const st=X.missions&&X.missions.active&&X.missions.active();if(!st)X.follow(D0);X.msg('Saltwind Cove',st?'Elder Sachi is waiting in the village':'Follow the wind to Windfold Dojo, or go your own way',4.2);say('Keep the little bell on your belt. When I speak, the wind carries it. '+(st?'Help Elder Sachi first. My dojo will still be there, and so will the sweeping.':'The dojo is north-east.'),1,4);X.store()})}

// ---------- lessons
const pc=p=>X.hero.max*p/SOAK[X.save.armor],words=k=>LINES[L.d.k][k];
function goal(){if(!L)return;const d=L.d,b=L.bar!=null;html(goalE,`<b>${d.name}</b>${L.text||d.goal}${b?'<div class="bar"><i></i></div>':''}${d.k=='last'?'':`<div class="p">${Array.from({length:d.need},(_,i)=>`<i class="${i<L.n?'on':''}"></i>`).join('')}</div>`}`);if(b)goalE.querySelector('.bar i').style.transform=`scaleX(${clamp(L.bar,0,1).toFixed(3)})`}
function begin(i,again){if(L||F||X.control||X.boss)return false;const h=X.hero,d=LESSONS[i],s=X.save;if(X.horse)X.horse.on=false;if(!duo())for(const e of[...X.foes])if(X.dist(e,D0)<20)X.removeFoe(e);L={i,d,again,n:0,t:0,ph:'intro',keep:{rice:s.rice,kunai:s.kunai,spirit:h.spirit},tod:X.world.tod,miss:0,ch:0,lastHit:-9,lastDash:-9,lastHurt:-9,text:''};X.setTrack(null);hush();queue=[];
  X.yaw=0;X.pitch=.2;X.place(CX,CZ+3);h.yaw=PI;h.fightT=9;h.spirit=Math.max(h.spirit,2);dropRen();const e=X.spawnMan('raider',CX,CZ-2.4,null);X.scene.remove(e.c.g);e.c.dispose();e.c=X.makeChar('master');X.scene.add(e.c.g);Object.assign(e,{ren:1,noKill:true,alert:true,state:'hunt',yaw:0,dk:1,cd:9,hp:1e6,max:1e6,stag:1e4,stagMax:1e4,roam:true,saidT:Infinity});L.e=e;L.r=RULES[d.k];X.lock=e;if(L.r.init)L.r.init(e);e.gen=idle(e);e.gen.next();
  B_.classList.add('tr-lesson');goalE.classList.remove('hide');goal();X.msg(d.name,L.r.hint||d.goal,2.4);say(words('a'),2);X.sfx('bell');return true}
function endLesson(){const h=X.hero,k=L.keep,s=X.save;callE.classList.add('hide');html(callE,'');if(X.control&&X.control.tr==2)X.control=null;if(h.state=='duel')X.st(h,'move');if(X.foes.includes(L.e))X.removeFoe(L.e);X.lock=null;s.rice=Math.max(s.rice,k.rice);s.kunai=Math.max(s.kunai,k.kunai);X.world.tod=L.tod;setFog(0);B_.classList.remove('tr-lesson','tr-duel');X.film(false);goalE.classList.add('hide');L=null;K=null;h.hp=h.max=X.maxHp();h.spirit=Math.max(1,k.spirit);h.fightT=0;h.push=null}
function quit(){if(!L)return;endLesson();queue=[];hush();X.msg('','The lesson waits for you',1.8)}
function point(){if(!L||L.ph!='go')return;L.n++;X.sfx('pick');if(L.n>=L.d.need){win();goal();return}say(words('p')[L.n-1],2);goal()}
function slip(){if(!L||L.ph!='go')return;const m=words('m');say(m[L.miss++%m.length],2)}
function win(){L.ph='won';L.t=0;const e=L.e;X.cancel(e);e.state='hunt';e.gen=rest(e,L.d.k=='last');e.gen.next();X.slow(.7,.35);X.sfx('level');say(words('w'),2);const h=X.hero;X.ring(h.x,h.y,h.z,3,'#e6b04a',.7)}
function lose(t){if(!L||L.ph!='go')return;L.ph='lost';L.t=0;const e=L.e;X.cancel(e);e.state='hunt';e.gen=rest(e);e.gen.next();X.hero.block=false;say(t,2)}
function award(i){const d=X.save.training,l=LESSONS[i],h=X.hero;if(d.done==i)d.done=i+1;h.hp=h.max=X.maxHp();X.msg(RANK[lv()],`${l.name} learned. +${l.hp} health, +${Math.round(l.pw*100)}% damage`,4.6);X.sfx('level');for(let k=0;k<26;k++)X.parts.add(h.x+rnd(-.6,.6),h.y+rnd(0,1.6),h.z+rnd(-.6,.6),0,rnd(1,3),0,1.1,.15,'#e6b04a',0,.5);
  if(i==2){if(!X.beaten()){X.save.met=1;X.setTrack(null);say('Ten machines hold the road. The Iron Ox is first. Draw embers from the blue wells to wake it.',1,5);say('Break it, then come back. I will have thought of something worse for you.',1,13)}else if(ready())say('Rest a moment, then speak to me. There is more today.',1,5)}
  else if(i==8)say('Go and finish it. Then come back and sweep. The yard is still a yard.',1,5);else say(ready()?'Rest a moment, then speak to me. There is more today.':'That is all I have for now. The road teaches the next part.',1,5);X.store()}
const placeYard=()=>{X.yaw=.35;X.place(CX+1.2,CZ+3.6);X.hero.yaw=PI+.3};
function after(){const i=L.i,ag=L.again;endLesson();placeYard();if(ag){X.msg('Well practised',LESSONS[i].name,2.4);X.store();return}if(!film(MONTAGE[i](),()=>{placeYard();award(i)}))award(i)}
function failMenu(){const d=L.d,i=L.i,ag=L.again,got=L.n;endLesson();placeYard();X.menu(`<h2>${d.name}</h2><p>${FAILS[d.k]}</p><p style="opacity:.85">${d.k=='last'?(got?'You reached his second form.':'He is still in his first form.'):`You reached ${got} of ${d.need}.`} A failed lesson costs you nothing.</p><button class="go" id="trA">Try again</button><button class="go alt" id="ok">Rest</button>`,{trA:()=>{X.close();begin(i,ag)},ok:X.close})}
const keepGen=(e,f)=>{if(e.state=='hunt'&&!e.gen){e.gen=f(e);e.gen.next()}};
function lessonStep(dt){const h=X.hero,e=L.e,t=X.time,k=L.d.k;L.t+=dt;if(X.boss||!X.foes.includes(e)||hyp(h.x-CX,h.z-CZ)>24){endLesson();return}if(h.state=='dash')L.lastDash=t;e.alert=true;e.cd=9;if(!duo())for(const f of X.foes)if(f!==e){f.alert=false;if(f.gen)X.cancel(f);if(f.state=='hunt')f.state='idle'}
  for(const a of[h,e]){const d=hyp(a.x-CX,a.z-CZ);if(d>YR){a.x=CX+(a.x-CX)/d*YR;a.z=CZ+(a.z-CZ)/d*YR;if(a===h&&Math.random()<.5){const s=Math.atan2(h.x-CX,h.z-CZ)+rnd(-.35,.35);X.parts.add(CX+Math.sin(s)*(YR+.5),h.y+rnd(.1,1.6),CZ+Math.cos(s)*(YR+.5),Math.cos(s)*1.5,.6,-Math.sin(s)*1.5,.7,.14,'#ffb04a',0,.5)}}}
  if(L.ph=='intro'){h.inv=.2;keepGen(e,idle);if(L.t>3.2){L.ph='go';L.t=0;h.inv=0;X.cancel(e);e.state='hunt';if(L.r.go)L.r.go()}return}
  if(L.ph!='go'){h.inv=.3;keepGen(e,q=>rest(q,L.ph=='won'&&k=='last'));if(L.t>(L.ph=='won'?3.4:1.4)&&h.state!='exec')L.ph=='won'?after():failMenu();return}
  L.hpS=e.hp;if(k!='last'&&k!='stone')e.stag=e.stagMax;if(L.r.brain)keepGen(e,L.r.brain);if(L.r.step)L.r.step(dt,e);if(!L)return;goal();if(L.ph=='go'&&h.hp<=h.max*.15&&k!='breath')lose('Stop. You are done for now. Breathe.')}

// ---- how he moves and strikes
const shove=(e,d)=>{e.x+=Math.sin(e.yaw)*d;e.z+=Math.cos(e.yaw)*d},face=(e,dt,r=8)=>{e.yaw+=ang(X.to(e,X.hero)-e.yaw)*Math.min(1,dt*r)};
function* idle(e){while(true){const dt=yield;face(e,dt);e.pose=L&&L.t<1.5?{...X.calm(X.time),spine:[.45,0,0],head:[.15,0,0]}:X.guard(3,X.time)}}
function* rest(e,kneel){while(true){const dt=yield;face(e,dt,4);e.pose=kneel?P.kneel:X.calm(X.time)}}
function* walk(e,want,T_,o={}){let t=0;const st=o.st??3;while(t<T_||(X.dist(e,X.hero)>want+1.1&&t<T_+4)){const dt=yield;t+=dt;const q=X.dist(e,X.hero);face(e,dt);const f=q>want+.4?1:q<want-.6?-.75:0,s=e.side*(f>0?.12:.5),sp=(o.sp||3.3)*(q>6?1.6:1),vf=f*sp,vr=s*sp,v=hyp(vf,vr),a=e.yaw;e.x+=(Math.sin(a)*vf+Math.cos(a)*vr)*dt;e.z+=(Math.cos(a)*vf-Math.sin(a)*vr)*dt;e.ph+=dt*(3+v*1.35);if(Math.random()<dt*.5)e.side*=-1;e.pose=X.gait(e.ph,vf/v,vr/v,v,true,st)}}
function* back(e,D,T_=.4){let t=0;X.sfx('dash');while(t<T_){const dt=yield;t+=dt;face(e,dt);shove(e,-D/T_*dt);e.pose={...P.hurt,spine:[-.1,0,0]}}}
function* sw(e,o){e.att=true;L.cnt=0;L.t0=X.time;const r=yield*X.cut(e,{R:2.8,arc:2.3,step:3.6,rec:.35,...o,dmg:pc(o.p||.18)});e.att=false;return r}
const evaded=()=>L&&!L.cnt&&L.lastDash>L.t0&&L.lastHurt<L.t0;
function* lunge(e,o){e.att=e.redAtk=true;X.glint(e,true);e.warn=X.lane(e,e.yaw,o.D,2.2);yield*X.wait(o.wind,(k,dt)=>{e.pose=X.mix(M.iai,k*.3);if(k<.75)face(e,dt,10);if(e.warn){e.warn.m.position.set(e.x,e.y+.18,e.z);e.warn.m.rotation.y=e.yaw}});if(e.warn){X.dropFx(e.warn);e.warn=null}X.sfx('dash');X.sfx('swing');let d=0,hit=false;while(d<o.D){const dt=yield;shove(e,34*dt);d+=34*dt;e.pose=X.mix(M.iai,.46);X.parts.add(e.x,e.y+1,e.z,0,0,0,.35,.2,'#ff6a3a');if(!hit&&X.strikeAt(e,e.x,e.z,1.5,0,e.yaw,pc(o.p),{red:1,kb:8}))hit=true}X.slash(e,3,2.6,1,.1,'#ff2412',1.15,.35);yield*X.wait(.7,k=>{e.pose=X.mix(M.iai,.46+k*.5)});e.att=e.redAtk=false}

// the sky sets its own fog every frame, so thicken what it sets instead of writing over it
let fogV=0;const thicken=(o,p,hi)=>{let b=o[p];Object.defineProperty(o,p,{configurable:true,enumerable:true,get:()=>fogV?lerp(b,Math.max(b,hi),fogV):b,set:v=>{b=v}})};thicken(X.scene.fog,'density',.13);thicken(X.U.fogD,'value',.105);
const setFog=v=>{fogV=v;fogE.style.opacity=v?.92:0};
const call=(t,c,k,s)=>{callE.classList.remove('hide');html(callE,`${t}${s?`<small>${s}</small>`:''}${k!=null?'<div class="bar"><i></i></div>':''}`);callE.style.color=c||'';if(k!=null){const i=callE.querySelector('i');i.style.transform=`scaleX(${clamp(k,0,1).toFixed(3)})`;i.style.background=c}},hideCall=()=>callE.classList.add('hide');
const SC=['#ff7a4a','#ffb84a','#6adcff','#c8ff7a'],SN=['Heron','Bear','Wolf','Kite'],hasSt=()=>[0,X.done(0)&&1,X.done(2)&&2,X.done(4)&&3].filter(s=>s!==false);

const RULES={
  foot:{hint:key('Press Space as he swings','Tap the double arrow as he swings'),*brain(e){while(L){const n=L.n;yield*walk(e,2.9,Math.max(.3,.95-n*.09));const m=pick(['s1','s2','s3']),two=n>2&&Math.random()<.45;yield*sw(e,{mv:m,wind:.86-n*.055,red:1,arc:m=='s3'?1.4:2.4,p:.2,rec:two?.08:.4});if(evaded())point();if(two&&L){yield*sw(e,{mv:m=='s1'?'s2':'s1',wind:.44-n*.02,red:1,p:.2,rec:.4});if(evaded())point()}}},
    dodged(){if(!L.cnt&&X.hero.state=='dash'){L.cnt=1;point()}}},
  cuts:{hint:key('Left mouse or J, four times without a pause','Red button, four times without a pause'),init(){L.text='Land 4 cuts in one flow'},*brain(e){while(L){if(L.back){L.back=0;yield*back(e,3.4);yield*walk(e,2.6,.5);yield*sw(e,{mv:'s2',wind:.72-L.n*.1,red:1,p:.18,rec:.8})}yield*walk(e,2.7,2.1-L.n*.4,{sp:2.4});yield*sw(e,{mv:pick(['s1','s3']),wind:.85-L.n*.12,p:.17,rec:.7})}},
    step(){if(X.time-L.lastHit>=1.25&&L.ch){if(L.ch>1&&!L.back)slip();L.ch=0}L.text=(L.n<2?'Land 4 cuts in one flow':'4 cuts, then a heavy blow')+`<br>${L.n==2&&L.ch>=4?'Now heavy':`This flow: ${Math.min(L.ch,4)} of 4`}`},
    hit(q){const hv=q.o.heavy;L.ch=X.time-L.lastHit<1.25?L.ch+(hv?0:1):hv?0:1;L.lastHit=X.time;if(L.ch>=4&&(L.n<2||hv)){L.ch=0;L.back=1;point()}}},
  water:{hint:key('Tap Q or K just before the blow lands','Tap the shield just before the blow lands'),init(e){e.type='brute';e.shell=.04},*brain(e){while(L){const n=L.n;yield*walk(e,2.7,1-n*.2);const g0=X.hero.guard,h0=L.lastHurt;if(n==2&&Math.random()<.6){X.sfx('swing');yield*X.wait(.45,k=>{e.pose=X.mix(M.s3,k*.3)});yield*X.wait(rnd(.1,.4),()=>{e.pose=X.guard(3,X.time)})}yield*sw(e,{mv:n?pick(['s1','s2','s3']):'s1',wind:[.8,.62,.5][n]+(n?rnd(-.06,.16):0),p:.17,rec:.5});if(L&&(X.hero.guard<g0-4||L.lastHurt>h0))slip()}},parry(){point()}},
  stone:{hint:key('Right mouse or L between his swings. Bear stance hits hardest','Down arrow button between his swings. Bear stance hits hardest'),init(e){e.type='brute';e.shell=.04;e.stag=e.stagMax=120;L.bar=1;L.text='Break his guard with heavy blows'},*brain(e){while(L){const n=L.n;yield*walk(e,2.5,1.7-n*.35,{sp:2.2,st:0});if(Math.random()<.5)yield*sw(e,{mv:'th',wind:.82-n*.1,red:1,R:3.3,arc:.9,p:.2,rec:.7});else yield*sw(e,{mv:pick(['s1','s2']),wind:.72-n*.09,big:1,p:.17,rec:.6})}},
    step(dt,e){if(e.state!='open'&&X.time-L.lastHit>3)e.stag=Math.min(e.stagMax,e.stag+dt*16);L.bar=e.state=='open'?0:e.stag/e.stagMax},hit(q){if(q.o.heavy)L.lastHit=X.time;else if(!L.told&&++L.ch>5){L.told=1;say(LINES.stone.m[1],2)}},broken(){L.lastHit=X.time;L.e.stagMax=L.n?200:160;point()}},
  leaf:{hint:key('Space at the last instant','Double arrow at the last instant'),*brain(e){while(L){const n=L.n;yield*walk(e,2.4,.9-n*.1);const m=pick(['s1','s2','s3','th']);yield*sw(e,{mv:m,wind:rnd(.5,.95)-n*.04,red:m=='s3'||m=='th',R:3.0,arc:m=='th'?1:2.6,p:.19,rec:.5});if(evaded()){X.num(X.hero.x,X.hero.y+2.1,X.hero.z,'Early','#c8d0d8');if(++L.ch%3==1)slip()}}},
    perfect(){if(L.cnt)return;L.cnt=1;const h=X.hero;for(let i=0;i<22;i++)X.parts.add(h.x+rnd(-.7,.7),h.y+rnd(.3,2),h.z+rnd(-.7,.7),rnd(-2,2),rnd(0,2),rnd(-2,2),1.6,.15,'#ff8a3a',.6,1);point()},hurt(){if(L.n>0)L.n--}},
  winds:{hint:key('Keys 1 to 4 change stance. Then hit him','The circling arrows change stance. Then hit him'),init(e){e.shell=.04},go(){newCall(1)},*brain(e){while(L){if(L.punish){L.punish=0;yield*sw(e,{mv:pick(['s1','s2','s3']),wind:.5,red:1,R:3,step:7,p:.2,rec:.45});if(L&&L.ph=='go')newCall(.3)}yield*walk(e,2.5,.25,{sp:3})}},
    step(dt,e){const c=L.call;if(!c)return;if(c.w>0){c.w-=dt;hideCall();e.shell=.04;if(c.w<=0)X.sfx('warn');return}c.t+=dt;e.type=['raider','brute','lancer','archer'][c.s];e.shell=X.save.stance==c.s?0:.04;call(SN[c.s],SC[c.s],1-c.t/c.T,key('Key '+(c.s+1),''));if(c.t>c.T){L.call=null;hideCall();slip();L.punish=1;if(e.state=='hunt')X.cancel(e)}},
    hit(){const c=L.call,e=L.e;if(!c||c.w>0)return;if(X.save.stance==c.s){X.ring(e.x,e.y,e.z,2.4,SC[c.s],.5);L.call=null;hideCall();point();if(L.ph=='go')newCall(.75)}else if(X.time-L.lastHit>1.2){L.lastHit=X.time;X.num(X.hero.x,X.hero.y+2.1,X.hero.z,'Wrong stance','#ff9a88')}}},
  blind:{hint:'Dodge or parry when you see the flash',go(){X.world.tod=.93;setFog(1);X.lock=null;L.e.hidden=true},*brain(e){while(L){const n=L.n,h=X.hero,two=n>2&&Math.random()<.5;for(let i=0;i<(two?2:1);i++){let t=0,stp=0;const T_=i?.35:rnd(1,2.5),a=X.yaw+PI+rnd(-.85,.85)*(n>4?1.25:1),a0=a+rnd(-1,1);while(t<T_){const dt=yield;t+=dt;const b=lerp(a0,a,Math.min(1,t/T_));e.x=h.x+Math.sin(b)*3;e.z=h.z+Math.cos(b)*3;face(e,dt,20);if(Math.random()<dt*5)X.parts.add(e.x,h.y+.12,e.z,rnd(-.4,.4),.5,rnd(-.4,.4),.6,.12,'#d8c0a0');if(t>T_-.4&&!stp){stp=1;X.sfx('gallop')}}yield*sw(e,{mv:pick(['s1','s2']),wind:.74-n*.04,R:3.1,step:4.5,p:.15,rec:.25});if(!L)return;L.show=X.time+.5;if(evaded()){L.cnt=1;point()}}}},
    step(dt,e){e.hidden=true;if(X.lock===e)X.lock=null},dodged(){if(!L.cnt&&X.hero.state=='dash'){L.cnt=1;L.show=X.time+.5;point()}},parry(){L.show=X.time+.8;if(!L.cnt){L.cnt=1;point()}},hurt(){L.show=X.time+.5;L.cnt=1}},
  breath:{hint:key('Hold left mouse or J. Let go the moment he moves','Hold the red button. Let go the moment he moves'),init(e){e.state='duel';e.duelPose=X.guard(3,0)},go:startDraw},
  last:{hint:'Everything you know. He goes twice',init(e){e.max=e.hp=X.power()*70;e.type='master';e.stag=e.stagMax=130;L.bar=1;L.text='First form';L.form=1},*brain(e){const two=L.form==2,w=two?.80:1,p=two?.21:.17;e.type='master';e.shell=0;
      if(L.ripost){L.ripost=0;e.type='brute';e.shell=.05;yield*X.wait(.12,()=>{e.pose=P.block});if(yield*sw(e,{mv:'s2',wind:.36*w,p,rec:.1}))return;e.shell=0;yield*sw(e,{mv:'th',wind:.42*w,R:3.3,arc:.9,red:1,p:p*1.3,rec:.7});e.type='master';yield*back(e,2.6,.35)}
      while(L){if(X.dist(e,X.hero)>5.2&&Math.random()<.75)yield*lunge(e,{wind:.78*w,D:8,p:p*1.5});else{yield*walk(e,2.8,rnd(.25,two?.6:.95),{sp:two?4.4:3.7,st:two?1:3});
          const set=two?[[['s1',.44],['s2',.24],['s1',.24],['up',.30],['s3',.56]],[['up',.46],['s2',.26],['th',.42,1]],[['s2',.42],['s1',.24],['sp',.62,1],['s3',.4]],[['s3',.74,1],['s1',.28],['s2',.24]]]:[[['s1',.58],['s2',.30],['s3',.50]],[['s2',.50],['up',.30],['th',.52,1]],[['s3',.90,1]],[['s1',.55],['s1',.42]]];
          if(two&&Math.random()<.28){X.sfx('swing');yield*X.wait(.34,k=>{e.pose=X.mix(M.s1,k*.3)});yield*X.wait(.16,()=>{e.pose=X.guard(1,X.time)})}
          const c=pick(set);for(let i=0;i<c.length;i++){const[m,wd,red]=c[i];if(X.dist(e,X.hero)>3.4)yield*X.wait(.06,(k,dt)=>shove(e,9*dt));if(yield*sw(e,{mv:m,wind:wd,red,R:m=='sp'?3.3:2.8,arc:m=='sp'?6.3:m=='th'?.95:2.3,step:4.6,p:red?p*1.35:p,rec:i==c.length-1?.62:.1}))return}
          if(Math.random()<.4)yield*back(e,3.2,.35)}}},
    step(dt,e){L.bar=e.hp/e.max;if(L.form==2)leafDust(CX,CZ,g(CX,CZ),dt*24,9);const h=X.hero;if(L.sw>0){h.inv=.3;e.hp=1;L.sw-=dt;if(L.sw<=0){L.form=2;L.text='Second form';h.hp=Math.min(h.max,h.hp+h.max*.45);h.spirit=Math.max(h.spirit,2);X.ring(e.x,e.y,e.z,5,'#ff7a3a',.8);X.sfx('roar');X.bump(.5);X.cancel(e);e.state='hunt';e.type='master';e.stag=e.stagMax=165;e.max=e.hp=X.power()*95}return}if(X.time-L.lastHit>4&&e.state=='hunt')e.stag=Math.min(e.stagMax,e.stag+dt*10)},
    hit(q){const e=L.e;if(L.sw>0){e.hp=1;return}L.ch=X.time-L.lastHit<.95?L.ch+1:1;L.lastHit=X.time;if(e.state=='open'||q.o.heavy||e.hp<=0)return;if(L.ch>=(L.form==2?3:4)&&!e.att){L.ch=0;L.ripost=1;e.type='brute';X.cancel(e);X.sfx('block');X.spark((e.x+X.hero.x)/2,e.y+1.3,(e.z+X.hero.z)/2,14,'#ffe2b0',6)}},
    spared(e){if(L.sw>0)return;const was=L.hpS||0;if(e.state=='open'&&was>e.max*.22){e.hp=was-e.max*.2;e.stag=e.stagMax;X.st(e,'hurt');e.long=.7;return}
      if(L.form==1){L.n=1;say(LINES.last.p[0],2);L.sw=3.4;L.text='He bows, and smiles';X.world.tod=.53;X.cancel(e);e.type='brute';e.state='hunt';e.gen=rest(e,true);e.gen.next();X.slow(.6,.3)}else{L.n=2;win()}}}};
function newCall(w){const o=hasSt().filter(s=>s!==(L.lastC??X.save.stance)),s=o.length?pick(o):0;L.lastC=s;L.call={s,t:0,w,T:(X.TOUCH?.6:0)+lerp(4.6,2.3,L.n/7)}}

// ---- One Breath: hold, wait, let go
function startDraw(){const h=X.hero,e=L.e;K={ph:'set',t:0,r:0,me:0,him:0,held:false,hT:0};B_.classList.add('tr-duel');if(!X.TOUCH)X.film(true);X.control={tr:2,step:drawStep,camera:drawCam,press(n){if(n=='atk'&&!K.held){K.held=true;K.hT=0}},release(){if(K&&K.held){K.rel=true;K.held=false}}};e.state='duel';h.state='duel';h.block=false}
function drawStep(dt){if(!L||!K){X.control=null;return}const h=X.hero,e=L.e;K.t+=dt;if(X.input.b.atk&&!K.held&&!K.rel){K.held=true;K.hT=0}if(K.held)K.hT+=dt;h.fightT=6;h.inv=.3;let p=M.iai[0][1],ep=X.guard(3,X.time);const go=(a,x)=>{a.x+=(x-a.x)*Math.min(1,dt*7);a.z+=(CZ-a.z)*Math.min(1,dt*7)};
  if(K.ph=='set'){const w=X.W()<X.H()?1.8:2.3;go(h,CX-w);go(e,CX+w);h.yaw=PI/2;e.yaw=-PI/2;if(K.t>.7){if(K.held&&K.hT>.25){K.ph='wait';K.t=0;K.w=rnd(1.3,3.7);K.f=Math.random()<.3+K.r*.25?rnd(.5,Math.max(.6,K.w-.45)):99;hideCall()}else call('Hold','#f3e8d2',null,key('Left mouse or J','The red button'))}}
  else if(K.ph=='wait'){const f=Math.abs(K.t-K.f)<.15;if(f){ep=M.s3[0][1];if(!K.fs){K.fs=1;X.sfx('dash')}}if(K.rel)result(false,'Too soon');else if(K.t>K.w){K.ph='go';K.t=0;X.glint(e,false)}}
  else if(K.ph=='go'){const W=[.52,.46,.40][K.r]*[1.25,1,.92][X.save.diff??1]+(X.TOUCH?.04:0);ep=X.mix(M.s1,K.t/W*.46);if(K.rel)result(true,K.t.toFixed(2)+' s');else if(K.t>=W)result(false,'Too late')}
  else{const a=K.won?h:e;p=K.won?M.iai[2][1]:P.hurt;ep=K.won?(K.t>.35?P.kneel:P.hurt):M.s1[3][1];a.x+=(a===h?1:-1)*K.v*dt;K.v*=Math.exp(-dt*9);if(K.t>1.7){if(K.me>1||K.him>1){const ok=K.me>1;X.control=null;B_.classList.remove('tr-duel');X.film(false);hideCall();X.st(h,'move');e.state='hunt';if(ok)point();else lose('Enough. Your hands are thinking again.');return}K.r++;K.ph='set';K.t=0;K.fs=0;K.hT=0}}
  K.rel=false;h.y=g(h.x,h.z);drive(h,p,26,dt);e.duelPose=ep}
function result(ok,t){const h=X.hero,e=L.e,a=ok?h:e,b=ok?e:h;K.won=ok;K.ph='end';K.t=0;K.v=ok?26:22;X.sfx(ok?'crit':'hurt');X.sfx('swing');X.stop(.12);X.slow(.6,.25);X.bump(.5);X.slash(a,3.4,2.6,1,.15,'#ffffff',1.2,.45);X.spark(b.x,b.y+1.2,b.z,26,ok?'#ffc24a':'#ff5a3a',7,.16);b.flash=1;call(t,ok?'#e6b04a':'#ff8a78',null,ok?'Your draw':'His draw');if(ok){K.me++;L.n=1;if(K.me<2)say(LINES.breath.p[0],2)}else{K.him++;say(LINES.breath.m[t=='Too soon'?0:1],2)}L.text=`You ${K.me}, Master Toru ${K.him}`;goal()}
function drawCam(dt,cam,look){const y=g(CX,CZ),v=X.W()<X.H(),k=v?1.6:1,z=K&&K.ph=='wait'?Math.min(1,K.t/3)*.5:0;cam.position.set(CX+(v?.1:.5),y+(v?1.7:1.05),CZ+(5.4-z)*k);look.set(CX,y+1.15,CZ);cam.lookAt(look)}

// ---------- Master Toru at the dojo
let ren=null;const RX=CX-1.2,RZ=CZ-2.2;
function dropRen(){if(ren){X.scene.remove(ren.c.g);ren.c.dispose();ren=null}}
function renStep(dt){const h=X.hero,d=hyp(RX-h.x,RZ-h.z);if(d>78||L||F||X.boss){dropRen();return}if(!ren){if(d>62)return;ren={c:X.makeChar('master'),yaw:.2,t:0};X.scene.add(ren.c.g);ren.c.g.position.set(RX,g(RX,RZ),RZ)}
  const r=ren,t=r.t+=dt,near=d<8;r.yaw+=ang((near?Math.atan2(h.x-RX,h.z-RZ):.2)-r.yaw)*Math.min(1,dt*3);r.c.g.position.y=g(RX,RZ);r.c.g.rotation.y=r.yaw;if(d>40)return;let p,rate=6;const c=t%34;if(near)p=d<4?{...X.calm(t),...P.talk,armL:[-.35+Math.sin(t*2)*.12,0,.12]}:{...X.calm(t),...P.fold};else if(c<15)p=P.meditate||{...X.calm(t),...P.fold};else if(c<17)p=X.calm(t);else{const n=(c-17)/3.4|0;p=X.mix(M[['s1','s2','up','s3','th'][n%5]],(c-17)/3.4%1);rate=9}
  X.setPose(r.c,p,rate,dt);X.cloth(r.c,0,0,0,0,.35,dt);if(ready()&&Math.random()<dt*7)X.parts.add(RX+rnd(-.5,.5),g(RX,RZ)+rnd(1.9,2.6),RZ+rnd(-.5,.5),0,.5,0,1.1,.11,'#e6b04a',0,.4)}
const opens=n=>n.open?`Opens when ${X.BOSS[n.open-1].name} is broken`:'Ready now',when=n=>ready()?'Ready now':opens(n),plus=l=>`+${l.hp} health, +${Math.round(l.pw*100)}% damage`,toDojo=()=>$('goal').textContent.startsWith(D0.name);
function talk(){const d=X.save.training,b=Math.min(10,X.beaten()),T_=TALKS[b],i=d.tk&&d.tk[0]==b?(d.tk[1]+1)%T_.length:0,n=next();if(toDojo())X.setTrack(null);const ln=d.met?T_[i]:'You found it. Good. The wind is a better guide than I am, and it talks less.';if(d.met)d.tk=[b,i];d.met=1;
  X.menu(`<h2>Master Toru</h2><p>${ln}</p>${n?`<div class="row"><div><h3>${n.name}</h3><small>${n.sum}</small><small>${ready()?plus(n):opens(n)}</small></div>${ready()?'<button class="go" id="trB">Begin</button>':''}</div>`:'<p>There are no lessons left. There is always sweeping.</p>'}<br>${lv()?'<button class="go alt" id="trP">Practise a lesson</button>':''}<button class="go alt" id="ok">Leave</button>`,{trB:()=>{X.close();begin(lv())},trP:practise,ok:X.close})}
function practise(){const S=LESSONS.slice(0,lv());X.menu(`<h2>Practise</h2><p>No new bonus, only the pleasure of my company.</p>${S.map((l,i)=>`<div class="row"><div><h3>${l.name}</h3><small>${l.sum}</small></div><button class="go" id="trP${i}">Practise</button></div>`).join('')}<br><button class="go alt" id="ok">Leave</button>`,{ok:X.close,...Object.fromEntries(S.map((l,i)=>['trP'+i,()=>{X.close();begin(i,true)}]))})}
function page(){const[h,p]=bonus(lv()),n=next();X.menu(`<h2>${RANK[lv()]}</h2><p>${lv()} of 9 lessons learned. ${lv()?`Your training gives you +${h} health and +${Math.round(p*100)}% damage.`:'Each one makes you stronger for good.'}</p>${n?`<p>Next: ${n.name}. ${when(n)}.</p>`:'<p>You know everything he knows. He denies it.</p>'}<div class="tr-l">${LESSONS.map((l,i)=>`<div class="${i<lv()?'on':''}">${l.name}<span>${i<lv()?plus(l):i==lv()?when(l):'After '+(l.open?X.BOSS[l.open-1].name:LESSONS[i-1].name)}</span></div>`).join('')}</div><button class="go" id="trF">Follow the wind to the dojo</button><button class="go alt" id="ok">Back</button>`,{trF:()=>{X.close();X.follow(D0)},ok:X.close})}

// ---------- guidance on the road
let killer=null,wasDead=false,tick=0,seen=null,wait=0,deathTip=null;const tipN={};
function guide(dt){const h=X.hero,s=X.save,d=s.training;tick-=dt;if(h.state=='dead'&&!wasDead){wasDead=true;queue=[];hush();const k=TIPS[killer]?killer:'fall',a=TIPS[k];tipN[k]=((tipN[k]??-1)+1)%a.length;deathTip=a[tipN[k]]}else if(h.state!='dead'&&wasDead){wasDead=false;queue=[];quiet=0;tick=9;say(deathTip,1,1.2);killer=null}
  if(tick>0||L||F||X.control||!d.open)return;tick=.5;const f=fighting(),b=X.nextB(),B=X.sites.find(q=>q.n==b&&q.kind=='boss');
  if(f&&h.hp<h.max*.32&&h.hp>0)once('low',key('You are bleeding on my teaching. Step back and press R to heal.','You are bleeding on my teaching. Step back and tap the cross to heal.'),1,0);
  if(X.boss||f)return;const near=B?hyp(B.x-h.x,B.z-h.z):1e9;
  if(near<42){once('bf'+b,BEFORE[b],1,0);if(WHY[b]&&near<30&&s.blade<X.BOSS[b].blade)once('why'+b,WHY[b],1,1)}
  for(const q of X.sites){const m=hyp(q.x-h.x,q.z-h.z);if(m>46)continue;if(q.kind=='secret'&&m<38&&!X.done(q.n))once('bf'+q.n,BEFORE[q.n],1,0);if(q.kind=='camp'&&!s.camps[q.name])once('camp','Smoke and bad singing. That is a raider camp. Take the archer first, and the chest after.',1,0);if(q===D0&&m<13&&toDojo())X.setTrack(null);if(q.kind=='well'&&m<26&&!s.wells[q.x|0])once('well','That blue light is a spirit well. Embers wake the machines. Raiders like them too.',0,0)}
  if(X.U.star.value>.8)once('night','Night. The road looks longer and is not. Tea houses let you wait for morning.',0,0);
  if(s.blade<6){const c=COST.blade[s.blade+1];if(c&&Object.entries(c).every(([k,v])=>s[k]>=v))once('up'+(s.blade+1),UPS[s.blade+1],1,0)}
  const n=next(),dj=hyp(CX-h.x,CZ-h.z);if(n&&n.open&&ready()&&dj>30)once('new'+lv(),`${COUNT[n.open]} down. You are ready for ${n.name}. Come to the dojo.`,1,26);
  if(lv()<3&&!X.beaten()&&dj<16)once('here','There you are. Come and stand in the yard. Bring your feet.',1,.5)}

// ---------- shared: other modules may use his voice and the film player.
// say(text,{who,pri 0|1|2,delay,life}). film(shots,done(finishedOrSkipped)) -> false when one cannot start now. X.ren is also the renderer, so these are added to it.
const shared={say:(t,o={})=>say(t,o.pri??1,o.delay||0,o.life||40,o.who===undefined?'Master Toru':''+o.who),film,skip:()=>{if(F)stopFilm(true)},hush(){queue=[];hush()},get busy(){return !!(F||L)},get rank(){return RANK[lv()]},actor,mesh,drive,heroAt,lie:flat,at,calm:X.calm};
X.ren=X.ren||{};Object.defineProperties(X.ren,Object.getOwnPropertyDescriptors(shared));

return{
  hp:()=>bonus(lv())[0],power:()=>1+bonus(lv())[1],
  saveHero:()=>{if(!L)return false;if(L.ph=='go')lose('Stop. You are done for now. Breathe.');return true},
  near(add){if(ren&&!L&&!F)add(RX,RZ,ready()?'Train with Master Toru':'Talk to Master Toru',talk,3.4)},
  menu:()=>L?[{label:'Leave the lesson',fn:quit}]:[{label:'Master Toru',fn:page}],
  step(dt){const s=X.save;if(!s.training)s.training={done:0,open:s.x==null&&!s.met&&!X.beaten()?0:1,said:{},met:0};const d=s.training;
    if(seen!==s){seen=s;d.said??={};queue=[];hush();wasDead=false;wait=0;if(d.open&&d.done<3&&!X.beaten()&&!s.met&&!X.missions)X.setTrack(D0)}
    if(!d.open&&!F){wait+=dt;if(X.boss||s.met)d.open=1;else if(s.diffChosen||wait>1)startOpening()}
    if(L)lessonStep(dt);renStep(dt);guide(dt)},
  draw(){if(F)filmDraw();if(L&&L.e.hidden)L.e.c.g.visible=X.time<(L.show||0)},
  hud(dt){voice(dt);html(rankE,RANK[lv()])},
  on:{hurt(q){killer=q.src?q.src.type:null;if(L&&q.src===L.e){L.lastHurt=X.time;if(L.r.hurt)L.r.hurt();if(L.ph=='go'&&L.d.k!='water'&&L.d.k!='cuts'&&Math.random()<.6)slip()}},
    dodged(src){if(L&&L.ph=='go'&&src===L.e&&L.r.dodged)L.r.dodged()},perfectDodge(src){if(L&&L.ph=='go'&&src===L.e&&L.r.perfect)L.r.perfect()},parry(src){if(L&&L.ph=='go'&&src===L.e&&L.r.parry)L.r.parry()},
    hit(q){if(!L||q.e!==L.e)return;const e=L.e;if(L.d.k!='last')e.hp=e.max;if(L.ph=='go'&&L.r.hit)L.r.hit(q)},
    broken(e){if(L&&e===L.e){if(L.ph=='go'&&L.r.broken)L.r.broken()}else if(!e.boss)once('open','Its guard is broken. One cut now ends it.',1,0)},
    spared(e){if(!L||e!==L.e)return;if(L.ph=='go'&&L.r.spared)L.r.spared(e);else if(e.state=='open'){e.hp=e.max;e.stag=e.stagMax;X.st(e,'hurt');e.long=.8}},
    bossDown(q){if(q.last&&!X.done(q.n)){say(AFTER[q.n],1,8,90);const n=q.n<9?q.n+1:-1;if(WHY[n]&&X.save.blade<X.BOSS[n].blade){X.save.training.said['why'+n]=1;say(WHY[n],1,18,120)}}},
    wake(){if(F)stopFilm(false);if(L)endLesson();hush();queue=[]}},
  api:{begin,quit,talk,page,film:i=>film(MONTAGE[i](),placeYard),opening:startOpening,skip:shared.skip,say,get L(){return L},get K(){return K},get F(){return F}}}}
