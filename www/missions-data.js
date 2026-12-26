// Story, people, side missions and short mission templates. Words and numbers only; missions.js runs them.
// A place is [site name or index, dx, dz]. A line is 'who|text' ('me' is the hunter, '' is the narrator). {c:[[label, flag, reply lines], ...]} is a choice.
export const PEOPLE={
 sachi:{name:'Elder Sachi',look:'woman',home:['Saltwind Cove',9.6,18],moves:[['s22',['Last Blossoms',-5,3]]],chat:[['','The tide is out, the tea is in. Sit when you can.'],['s2','Dobu talks of nothing but cages and heroes. Mostly cages.'],['s4','I had that ox in my rice field once. I gave it a carrot. It did not eat it.'],['s13','They tell me you held Cedar Rest. I told them you once dropped a whole tray of cups here.'],['s22','Children are swimming past the harbour lamp. I pretend to disapprove.']]},
 dobu:{name:'Dobu',look:'farmer',home:['Saltwind Cove',8.6,8],moves:[['s2',['Saltwind Cove',8.6,8]],['s5',['Tide Crab',30,8]],['s6',['Mill Hollow',-9,8]],['s17',['Moonwatch',-10,6]],['s22',['Last Blossoms',6,5]]],hide:'s2',chat:[['s2','I was in that cage three days. I have named every plank.'],['s6','I am a captain now. There are four of us. One is my aunt.'],['s13','My aunt has been promoted. She outranks me.'],['s22','I planted the first field where the ox used to charge. Good soil. Very well turned.']]},
 ren:{name:'Master Toru',look:'master',home:['Windfold Dojo',4,-5],moves:[['s13',['Willow Pool',30,14]],['s18',['Moonwatch',7,-9]],['s22',['Last Blossoms',0,-4]]],chat:[['','Heels down. Yes, even while you are talking to me.'],['s9','You have a question in your face. Keep it until I can answer it well.'],['s14','I sleep better since I told you. Not well. Better.'],['s22','I have nothing left to teach you. Come tomorrow anyway, there is soup.']]},
 banzo:{name:'Banzo the smith',look:'smith',home:['Mill Hollow',10,-8],moves:[['s17',['Moonwatch',11,4]],['s22',['Last Blossoms',9,-3]]],hide:'s7',chat:[['s7','That cart has a squeak. After what it went through it may squeak all it likes.'],['s13','I made a thousand nails for the Shogun before I asked what they held. I ask first now.'],['s22','I make hinges these days. Nobody was ever chased by a hinge.']]},
 moku:{name:'Brother Moku',look:'monk',home:['Heron Lake',34,-8],chat:[['','I have taken a vow of silence. It begins tomorrow.'],['s5','Hear that? One bell, and the whole lake stands up straight.'],['x1','So the big bell was only lonely. I have met abbots like that.']]},
 mika:{name:'Mika the lamp maker',look:'woman',home:['Lantern Market',-8,7],moves:[['s17',['Moonwatch',-4,-11]],['s22',['Last Blossoms',-9,-2]]],chat:[['','Every lamp here is for somebody who has not come home yet. Business is far too good.'],['s9','I still see that seal when I shut my eyes. Ask him, hunter. Kindly.'],['s22','I sold no lamps this week. Best week of my life.']]},
 saya:{name:'Saya the archer',look:'she3',tint:'#4a6a3a',home:['Cedar Rest',9,7],moves:[['s17',['Moonwatch',2,13]],['s22',['Last Blossoms',4,-9]]],hide:'s11',chat:[['s11','I count arrows when I cannot sleep. I am at four thousand.'],['s15','My brother snores. I had forgotten. It is wonderful.'],['s22','I hung up the bow. Then I took it down again, for festivals.']]},
 isamu:{name:'Isamu',look:'he2',tint:'#5a2a30',home:['Cedar Rest',-10,6],moves:[['s17',['Moonwatch',-13,-3]],['s22',['Last Blossoms',-6,-8]]],hide:'s11',chat:[['s11','You could have finished it, at the blossoms. I think about that more than about losing.'],['s13','They gave me the watch by the well. Nobody has spat in my tea since Tuesday.'],['s22','I carry water now. It is heavier than a spear and I like it more.']]},
 oki:{name:'Widow Oki',look:'woman',home:['Mill Hollow',-11,-6],chat:[['','My husband went out in the fog nine years ago. He took the good kettle.'],['a9','Alive! Mending nets, with my kettle! I am going to forgive him very slowly.']]},
 tama:{name:'Tama the ferryman',look:'farmer',home:['Lantern Meadow',17,11],chat:[['','I have a pole, a hat and no boat. Two of three is a living.'],['a2','That soup still visits me in dreams.']]},
 fumi:{name:'Fumi the lantern keeper',look:'woman',home:['Lantern Meadow',5,-7],chat:[['','Come after dark. The lamps do all the talking and I just hold the string.'],['a3','That well has been in tune ever since. I tap my feet to it.'],['s23','We are out of lanterns. Everybody wanted one at once. What a lovely problem.']]},
 bunta:{name:'Bunta the drummer',look:'farmer',home:['Lantern Meadow',13,-9],chat:[['','One drum, two sticks, no sense of time. People dance anyway, out of kindness.'],['s6','A man called Dobu came for lessons. We agreed that he should stand further away.']]},
 shizu:{name:'Shizu the games judge',look:'smith',home:['Lantern Meadow',-15,7],chat:[['','Closest to the middle wins. If you hit the judge, you lose. That happened once. Twice.'],['s16','You brought down the Storm Crane? Then I am moving your targets back a little.']]},
 goro:{name:'Old Hachi',look:'farmer',home:['Dawn Blossoms',8,10],chat:[['','The deer here know me. They think I am a slow tree.']]},
 nao:{name:'Nao the wall keeper',look:'smith',home:['Cedar Rest',-4,-12],chat:[['','A wall is just a promise with nails in it.']]},
 yone:{name:'Yone of the lake',look:'woman',home:['Cold Moon Lake',33,4],chat:[['','One lamp for each boat that did not come back. I know all their names.'],['a12','They burned until morning. Thank you for that.']]}};

export const CH=['Salt and iron','What the tide kept','Paper and ash','The hands that made them','Cold moon','The hollow crown'];
const R=(coins,embers,iron=0,bamboo=0,silk=0,jade=0)=>({coins,embers,iron,bamboo,silk,jade});
export const STORY=[
// ---- 1
{id:'s1',ch:0,n:'A quiet cove',by:'sachi',d:'Saltwind Cove has gone very quiet. Its elder would like that explained.',rw:R(40,5,3,3),steps:[
 {k:'talk',who:'sachi',met:1,t:'Speak to Elder Sachi',l:['sachi|So you are the one Toru found on the beach. He told me you were mostly water.','sachi|I am Sachi. I am the elder here, which means I am blamed for the weather.','sachi|Ten war machines hold the road north. A lord they call the Hollow Shogun set them walking, and raiders came behind them like gulls behind a plough.',{c:[['I am here to break them.','bold',['sachi|All ten? Good. I had only hoped for one.']],['I was hoping for breakfast.','dry',['sachi|There is fish. There is always fish. Machines first, then fish.']]]},'sachi|Start small. There are raiders in our rice store at this moment, and I can hear them chewing.']},
 {k:'defeat',at:['Saltwind Cove',-24,-6],foes:['raider','raider'],t:'Clear the raiders from the rice store'},
 {k:'use',pts:[['Saltwind Cove',12.6,30]],what:'lamp',hold:1.4,label:'Light the harbour lamp',t:'Light the harbour lamp'},
 {k:'talk',who:'sachi',t:'Tell Sachi the lamp is lit',l:['sachi|Look at that. I had forgotten the harbour had an edge.','sachi|Now they can see us from the hills. That is good for our friends, and I have decided not to think about the rest.','sachi|You will need spirit embers to wake a machine, and a better blade to mark one. The blue wells hold embers. So do people with problems.']}]},
{id:'s2',ch:0,n:'Nets and cages',by:'sachi',d:'Raiders took three people from the shore. Drift Camp is a short walk and a long night away.',rw:R(50,6,4,4,1),steps:[
 {k:'talk',who:'sachi',t:'Ask Sachi who is missing',l:['sachi|Dobu, his cousin, and the boy who mends nets. Taken from the shore, two mornings ago.','sachi|They are at Drift Camp, behind the dunes. The raiders want them to dig. Dobu cannot dig. He will talk them to death first, or they will lose patience.']},
 {k:'camp',name:'Drift Camp',foes:['raider','lancer','raider'],t:'Clear Drift Camp'},
 {k:'use',pts:[['Drift Camp',-5,2],['Drift Camp',-3,-6],['Drift Camp',6,-3]],what:'cage',hold:1.2,label:'Break the cage open',t:'Free the villagers'},
 {k:'talk',who:'dobu',at:['Drift Camp',0,8],t:'Speak to Dobu',l:['dobu|You are smaller than I pictured. No, sorry. Thank you. That is what I meant to say first.','dobu|I counted them. Eleven raiders pass here in a day, always toward the meadow. They are listening for something big.',{c:[['Go home and rest.','rest',['dobu|I will rest. Then I will be angry. I have made a plan.']],['Take a spear. You could fight.','militia',['dobu|Me? I once lost to a goose. But the spear does feel nice.']]]}]}]},
{id:'s3',ch:0,n:'Seven lanterns',by:'sachi',d:'The old warning lanterns can still speak to the whole coast, if somebody rides fast enough.',rw:R(50,6,4),steps:[
 {k:'talk',who:'sachi',t:'Speak to Sachi about the lanterns',l:['sachi|Seven warning lanterns stand along the meadow road. Light them all and every house shuts its doors before the raiders reach it.','sachi|They burn low quickly, so you cannot stroll. Call your horse. It is the grey one that looks disappointed in you.']},
 {k:'ride',t:'Call your horse and mount it'},
 {k:'race',from:['Saltwind Cove',30,-6],to:['Lantern Meadow',0,24],n:7,what:'lamp',pace:7.5,t:'Light the seven lanterns before they fade'},
 {k:'goto',at:['Windfold Dojo',2,24],r:9,t:'Ride on to the Windfold Dojo'},
 {k:'lesson',n:1,t:'Take Master Toru\'s first lesson'}]},
{id:'s4',ch:0,n:'The ox that forgot the field',by:'ren',d:'Master Toru knows the first machine well. He will not say why.',rw:R(40,6,5,6),steps:[
 {k:'talk',who:'ren',t:'Speak to Master Toru at the dojo',l:['ren|So you lit the lanterns. I saw them from the step. The third one leans. It always has.','ren|The Iron Ox walks the ring south of here. It was made to pull ploughs. Somebody taught it to charge.',{c:[['You sound sorry for it.','kind',['ren|Do I? It had a good straight pull. That is all.']],['How do I break it?','plain',['ren|Let it run. A thing that only knows forward will always find a wall.']]]},'ren|There are pieces of its old harness in the grass. Bring me two. I want to be sure of something.']},
 {k:'collect',at:['Iron Ox',0,30],r:15,n:2,what:'iron',item:'harness ring',t:'Find two pieces of the old harness'},
 {k:'boss',n:0},
 {k:'scene',at:['Iron Ox',0,0],cam:1,l:['|The ox lies still. Under the armour, where only a mender would look, the wood is worn smooth by an ordinary yoke.','|Somebody carved a small fold of wind beside it. The cut is old and very careful.']}]},
// ---- 2
{id:'s5',ch:1,n:'The bell in the lake',by:'moku',d:'A monk has lost a bell. He has not lost his voice.',rw:R(60,14,2,2,2),steps:[
 {k:'talk',who:'moku',t:'Speak to Brother Moku at Heron Lake',l:['moku|A visitor! I am under a vow of silence, so I shall be brief. Do sit. How are you? How was the road?','moku|The raiders rolled our bell down the hill for sport, and it kept going. It is in the lake. When it rings, honest people wake and raiders sleep badly. We need it.','moku|It hums under the water. Wade about and you will feel it in your teeth.']},
 {k:'find',at:['Heron Lake',0,0],r:15,what:'bell',water:1,label:'Pull up the bell',t:'Search the lake for the bell',l:['Your teeth begin to hum','You can hear it through the water']},
 {k:'use',pts:[['Heron Lake',37,-14]],what:'bell',hold:2,label:'Hang and ring the bell',t:'Hang the bell on the shore'},
 {k:'defeat',at:['Heron Lake',36,-10],foes:['raider','lancer','archer'],rush:1,t:'The raiders heard it too'},
 {k:'talk',who:'moku',t:'Speak to Brother Moku',l:['moku|You rang it, they came, and you rang them. I am moved. I am nearly speechless.','moku|There is a second bell, you know. A great one, out on the western islet. It rings by itself at night. We do not discuss it. I will tell you everything.','moku|Pray at three shrines and it may answer you. Bring earplugs. And courage.']}]},
{id:'s6',ch:1,n:'Low water',by:'dobu',d:'Dobu has a plan for the Tide Crab. It involves a pot.',rw:R(50,14,3,4),steps:[
 {k:'talk',who:'dobu',t:'Meet Dobu above the crab sands',l:['dobu|Hunter! I found your crab. It was built to lift boats off the mud. Now it lifts them and forgets to put them down.','dobu|It loves lamp oil. I have a pot of it by the road. Carry it to the ring and it will come out for you.','dobu|Do not roll about with it. Do not get hit. Do not ride. I dropped the first two, so I speak from experience.']},
 {k:'carry',from:['Tide Crab',44,20],to:['Tide Crab',14,16],what:'pot',fragile:1,label:'Pick up the oil pot',t:'Carry the oil to the sand ring'},
 {k:'boss',n:1},
 {k:'talk',who:'dobu',at:['Tide Crab',18,12],t:'Speak to Dobu',l:['dobu|It is down. It is really down. I am going to tell people I helped.',{c:[['You did help.','kind',['dobu|I did, didn\'t I? I am going to need a bigger hat.']],['Tell them it was the pot.','dry',['dobu|The pot was very brave.']]]},'dobu|I am going up to Mill Hollow to start a guard. A real one. We have a drum.']}]},
{id:'s7',ch:1,n:'The smith\'s cart',by:'ren',d:'A smith wants to stop working for the wrong side. He owns one cart and many enemies.',rw:R(80,22,8,4,1),steps:[
 {k:'talk',who:'banzo',at:['Windfold Dojo',2,26],t:'Meet the smith on the dojo road',l:['banzo|You are the hunter? Banzo. I made plates for the Shogun until last night. Then I took my tools and left by the window.','banzo|All of it is on this cart. Get me to Mill Hollow and I will sharpen for your side until my arms fall off.','banzo|I push, you hit. If they reach the cart, please hit faster.']},
 {k:'escort',from:['Windfold Dojo',5,28],to:['Mill Hollow',4,26],what:'cart',who:'banzo',amb:[['raider','raider'],['raider','lancer','archer']],t:'Protect the smith\'s cart'},
 {k:'talk',who:'banzo',t:'Speak to Banzo',l:['banzo|Every tool still here. And one arrow that was not mine. I shall keep it.','banzo|I will tell you a thing. The plates I made were copies. The first ones, the old ones, came from a better hand than mine. With a little fold of wind cut in the corner.']}]},
{id:'s8',ch:1,n:'A mirror with a sword',by:'ren',d:'The Clockwork Ronin fights in a style you know. You learned it this month.',rw:R(70,14,9,8,2),steps:[
 {k:'talk',who:'ren',t:'Ask Toru about the Ronin',l:['ren|The Clockwork Ronin. Yes. It was made to teach children the sword. It never tired, and it never once laughed at them.','ren|Then its rings were taken out so it could not stop. Three people have gone to end it. Their blades are still there.','ren|Bring the blades back first. Then stand where they stood, and do not be polite.']},
 {k:'collect',at:['Clockwork Ronin',0,0],ring:27,n:3,what:'blade',item:'fallen blade',foes:['raider','lancer'],t:'Gather the three fallen blades'},
 {k:'boss',n:2},
 {k:'scene',at:['Clockwork Ronin',0,0],cam:1,l:['|The Ronin kneels. Before the light goes out it turns its wrist a little, the way Toru turns yours when your cut is crooked.','me|You learned that from him.','|It does not answer. It was never built to. But the lesson is over, and it seems to know.']}]},
// ---- 3
{id:'s9',ch:2,n:'The stolen plan',by:'mika',d:'Somebody is selling drawings of the machines. Mika would like to see one before the raiders do.',rw:R(90,28,8,2,2),steps:[
 {k:'talk',who:'mika',t:'Speak to Mika in Lantern Market',l:['mika|You are the one from the lanterns. The third one leans, did you notice?','mika|Raiders have a drawing of the Ember Wheel, up in the quarry hollow. If I can read it I can tell you where it breaks.','mika|There are four guards, and they are bored. You could go in quietly. You could also go in as yourself.']},
 {k:'steal',at:['Petal Hollow',0,0],guards:['raider','raider','archer','lancer'],what:'scroll',label:'Take the plan',t:'Take the plan from the raiders'},
 {k:'talk',who:'mika',t:'Bring the plan to Mika',l:['mika|Let me see. Yes, here. When it rolls it cannot turn well, and when it falls it needs a moment to feel sorry for itself.','mika|Wait. Look at the corner. That is a seal. A small fold of wind.','me|I have seen that mark.','mika|So have I. It is on the gate of Windfold Dojo.',{c:[['I will ask him to his face.','ask',['mika|Then ask him gently. Old men break in odd places.']],['Say nothing yet.','keep',['mika|All right. But a secret is like a lamp in a paper house.']]]}]}]},
{id:'s10',ch:2,n:'Fire on the road',by:'mika',d:'The Ember Wheel has been this way. You can tell by the everything.',rw:R(70,18,8,4,1),steps:[
 {k:'use',pts:[['Ember Wheel',26,14],['Ember Wheel',31,-3],['Ember Wheel',24,-18],['Ember Wheel',-26,12]],what:'fire',hold:1.6,label:'Beat out the fire',limit:120,t:'Put out the fires before they spread'},
 {k:'boss',n:3},
 {k:'scene',at:['Ember Wheel',0,0],cam:1,l:['|It was a kiln once. You can still see the shelf where the bowls went in.','|There is one bowl left inside, black as a night with no moon. It is not even cracked.']}]},
{id:'s11',ch:2,n:'Duel at dusk',by:'mika',d:'A raider captain has sent you a letter. The handwriting is excellent.',rw:R(110,32,8,4,2,1),steps:[
 {k:'goto',at:['Strait Blossoms',12,12],r:9,tod:.47,t:'Go to the Strait Blossoms at dusk'},
 {k:'scene',with:'isamu',look:'raider',at:['Strait Blossoms',-3,-3],cam:1,l:['isamu|You came. Alone, too. My men said you would bring a crowd.','isamu|I am Isamu. I led forty. I have eleven left, and most of those are holes you made. So. No arrows, no friends. One of us walks away and my men go with him.','me|And if I walk away?','isamu|Then they go home. I am so tired of telling them they cannot.']},
 {k:'duel',at:['Strait Blossoms',-3,-3],type:'raider',name:'Isamu',hp:5.2,t:'Win the duel'},
 {k:'scene',with:'isamu',kneel:1,at:['Strait Blossoms',-3,-3],cam:1,l:['|He takes off the red mask and puts it down carefully, as if it might wake.','isamu|That was it, then. I had a speech ready for winning.',{c:[['Go. Take your men home.','mercy',['isamu|Just like that? No. I will send them home. I would rather go somewhere useful.']],['Rebuild what you burned.','amends',['isamu|All of it? That is a long list. Give me the hammer, then.']]]},'isamu|Cedar Rest is next on the Shogun\'s map. There is an archer there, Saya. She put an arrow through my hat. Tell her I am coming to help, and please tell her slowly.']}]},
{id:'s12',ch:2,n:'Tracks in the reeds',by:'mika',d:'Fox prints lead out of the market. Real ones. Real foxes do not usually ask for help.',rw:R(90,18,12,6,2,1),steps:[
 {k:'follow',from:['Lantern Market',-30,-8],to:['Twin Foxes',34,-24],track:1,t:'Follow the fox tracks'},
 {k:'use',pts:[['Twin Foxes',36,-24]],what:'trap',hold:1.6,label:'Open the trap',foes:['raider','raider','archer'],animal:'fox',t:'Free the trapped fox'},
 {k:'scene',at:['Twin Foxes',36,-24],l:['|The fox looks at the trap, then at you. It has met people before and is changing its mind.','|It runs a little way toward the ring of stones and waits, tail low. Something there wears its shape and does not smell of anything.']},
 {k:'boss',n:4}]},
// ---- 4
{id:'s13',ch:3,n:'The long evening at Cedar Rest',by:'saya',d:'Three waves are coming. The village has a well, an archer and one former villain.',rw:R(130,44,14,4,4,2),steps:[
 {k:'talk',who:'saya',t:'Speak to Saya in Cedar Rest',l:['saya|You brought Isamu here. I have an arrow with his name on it. I wrote it myself.','isamu|It is spelled wrong.','saya|They come at dusk, for the grain store. If it burns, nobody here sees spring.',{c:[['Isamu fights beside us.','trust',['saya|Fine. He stands where I can see him.','isamu|I would expect nothing less.']],['Isamu guards the children.','care',['saya|Oh. That is, no. That is actually good.','isamu|They have already taken my hat.']]]},'saya|We need bamboo stakes in front of the store. Then we need you in front of the stakes.']},
 {k:'give',at:['Cedar Rest',-3,16],res:{bamboo:4},what:'stakes',label:'Plant the stakes',t:'Bring bamboo for the stakes'},
 {k:'defend',at:['Cedar Rest',0,20],obj:'store',hp:260,tod:.48,waves:[['raider','raider','raider'],['lancer','raider','archer','raider'],['brute','raider','lancer','raider']],t:'Defend the grain store'},
 {k:'talk',who:'saya',t:'Speak to Saya',l:['saya|It is standing. There is an axe in it, but it is standing.','saya|Your teacher walked in during the last wave. He did not draw his sword. He just looked at the machine parts they left behind, and then he sat down by the pool.']}]},
{id:'s14',ch:3,n:'What Toru kept',by:'ren',d:'Your teacher is sitting by Willow Pool. It is time to talk about the little mark.',rw:R(110,34,12,6,2),steps:[
 {k:'talk',who:'ren',t:'Speak to Toru by Willow Pool',l:['ren|Sit. This one takes a while.','ren|The ox was for ploughing. The crab was for boats. The Ronin was for children who could not afford a teacher. I made the first ones with these hands, and I drew the rest. I was proud. I marked them.','me|The fold of wind.','ren|There was a boy who swept my yard. A lord\'s son, frightened of everything, with better questions than yours. He asked me for armour that nothing could hurt.','ren|It worked. Nothing could hurt him. After a while nothing could reach him either. Then he gave the others knives.',{c:[['You should have told me.','hurt',['ren|Yes. I was afraid you would stop coming to breakfast.']],['You were trying to help.','forgive',['ren|So was he. That is what keeps me awake.']]]},'ren|The Reed Mantis is close. It cut hay. It was the gentlest of them. Please be quick.']},
 {k:'boss',n:5},
 {k:'scene',at:['Reed Mantis',0,0],cam:1,l:['|Between the scythes there is a nest of dry grass. Something small had been living there, and nothing had harmed it.','|You carry the nest to the edge of the reeds before you clean your blade.']}]},
{id:'s15',ch:3,n:'Do not get this wet',by:'saya',d:'Saya has written a letter to her brother. She has not sent one in two years.',rw:R(130,50,12,4,3,1),steps:[
 {k:'talk',who:'saya',t:'Speak to Saya',l:['saya|My brother went to work the Shogun\'s forges. We argued. I said a thing about his cooking that I cannot take back.','saya|He is held near the wayside shrine to the north. If he sees my hand he will know you are not one of them.','saya|There is a flask of our mother\'s plum wine wrapped in it. So. Carefully.']},
 {k:'carry',from:['Cedar Rest',4,12],to:[57,3,9],what:'parcel',fragile:1,amb:['raider','lancer','archer'],label:'Take the parcel',t:'Carry the parcel to the northern shrine'},
 {k:'use',pts:[[57,10,14]],what:'cage',hold:1.6,label:'Break the cage open',foes:['raider','brute'],t:'Free Saya\'s brother'},
 {k:'scene',at:[57,8,14],l:['|He reads the letter twice, laughs once, and drinks to everybody\'s health with great care.','|On the back he writes a reply. It is only a recipe, with one line under it: you were right about the salt.']},
 {k:'talk',who:'saya',t:'Bring the reply to Saya',l:['saya|He is alive. He says I was right about the salt.','saya|I have something in my eye. It is an arrow. Look away.']}]},
{id:'s16',ch:3,n:'The crane that never lands',by:'saya',d:'It has been in the air for a year. Everything has to come down some time.',rw:R(140,34,16,12,3,1),steps:[
 {k:'collect',at:['Lake of Reeds',0,0],ring:40,n:3,what:'feather',item:'iron feather',t:'Find three iron feathers by the Lake of Reeds'},
 {k:'talk',who:'saya',t:'Show Saya the feathers',l:['saya|Light. Hollow in the middle. So it cannot take a knock while it flies.','saya|Three good throws, one after another, and the sky will let go of it. Take these. I made them badly but I made plenty.'],kunai:9},
 {k:'boss',n:6},
 {k:'scene',at:['Storm Crane',0,0],cam:1,l:['|It was made to carry letters over the mountains. There is still one in the case at its throat.','|The letter says: arrived safely, the plums are early this year, come soon. It is forty years old.']}]},
// ---- 5
{id:'s17',ch:4,n:'The long climb',by:'ren',d:'Everybody who has nowhere left to go is going to Moonwatch. The road is steep and watched.',rw:R(160,54,18,12,3,2),steps:[
 {k:'talk',who:'mika',at:[58,6,8],t:'Meet the travellers at the high shrine',l:['mika|There you are. Forty people, two goats, and Dobu\'s aunt. The rest went ahead. We are the slow ones.','mika|The path to Moonwatch goes right past Gull Rock. If you hear a gull that sounds like a man pretending to be a gull, that is a man.']},
 {k:'escort',from:[58,6,-10],to:['Moonwatch',10,28],what:'walkers',amb:[['raider','archer','raider'],['lancer','brute','raider']],t:'Bring the travellers to Moonwatch'},
 {k:'talk',who:'dobu',t:'Speak to Dobu in Moonwatch',l:['dobu|You made it. My aunt says you walk too fast.','dobu|From up here you can see the Shogun\'s gate. I have been looking at it all day. I do not recommend it.']}]},
{id:'s18',ch:4,n:'A night on the wall',by:'ren',d:'The Thunder Tortoise will not come up the hill. Its friends will.',rw:R(170,60,16,8,3,2),steps:[
 {k:'survive',at:['Moonwatch',0,24],time:75,tod:.74,pool:['raider','lancer','raider','archer','brute'],t:'Hold the road until moonset'},
 {k:'talk',who:'ren',t:'Speak to Toru',l:['ren|You fought all night and your heels were down. I noticed.','ren|The Tortoise was a shelter. Twenty people could sleep under it in a storm. They bolted cannons where the lanterns hung.','ren|Stay close beneath it. It still will not step on anyone who is underneath. I built that in, and nobody found it to take it out.']},
 {k:'boss',n:7}]},
{id:'s19',ch:4,n:'Boats without lamps',by:'mika',d:'Boats are coming in the dark to carry people off the island. Something in the water is waiting for them.',rw:R(220,66,22,8,5,2),steps:[
 {k:'race',from:['Moonwatch',26,14],to:['Crane Water',4,27],n:7,what:'lamp',pace:4.2,tod:.76,t:'Light the shore lamps for the boats'},
 {k:'find',at:['Crane Water',5,0],r:8,what:'heart',water:1,label:'Lift out the lamp',t:'Search Crane Water for the great lamp',l:['The water is a little warm here','Light moves between your fingers']},
 {k:'talk',who:'banzo',at:['River Serpent',-24,-14],t:'Bring the lamp to Banzo',l:['banzo|The river guide. Toru\'s lamp. The Serpent used to swim in front of the boats with this in its mouth, did you know that?','banzo|Without it the thing is blind and frightened and eleven metres long. I would be in a mood too.','banzo|I will set it on the bank. When it comes for you it will come toward the light, and you will see it first.']},
 {k:'boss',n:8}]},
// ---- 6
{id:'s20',ch:5,n:'Everyone who owes you a meal',by:'ren',d:'You cannot take the last gate alone. You have been making friends by accident all along.',rw:R(130,34,14,6,3,1),steps:[
 {k:'talk',who:'dobu',t:'Speak to Dobu',l:['dobu|The guard of Saltwind Cove is ready. All nine of us. We have practised the drum.',{c:[['Watch the south road.','dobuRoad',['dobu|Nobody will pass. Or if they do, we will drum very loudly.']],['Bring the drum to the gate.','dobuGate',['dobu|To the gate? With you? I need to sit down. Then yes.']]]}]},
 {k:'talk',who:'isamu',t:'Speak to Isamu',l:['isamu|I know that gate. I stood on it. Three forges behind it feed the armour. While they burn, it mends itself.',{c:[['Can you get us in?','isamuIn',['isamu|There is a drain. I will not describe it. I will say that I burned the boots.']],['Stay with the village.','isamuStay',['isamu|You trust me with their backs. I will not say anything clever about that.']]]}]},
 {k:'talk',who:'saya',t:'Speak to Saya',l:['saya|My brother built two of the three forges. He says they hate cold water and he says to say sorry.','saya|Go when the moon is low. I will be on the ridge. If you hear something whistle past, it was meant for the man behind you.']}]},
{id:'s21',ch:5,n:'Put out the forges',by:'isamu',d:'Three forges keep the Hollow Shogun mended. They would look better cold.',rw:R(240,56,20,8,5,3),steps:[
 {k:'use',pts:[['Last Gate Camp',-24,14],['Last Gate Camp',4,26],['Last Gate Camp',26,8]],what:'forge',hold:2.4,label:'Drown the forge',each:['raider','lancer'],tod:.8,t:'Put out the three forges'},
 {k:'defeat',at:['Last Gate Camp',2,24],foes:['brute','lancer','archer','brute'],rush:1,t:'Break the gate guard'},
 {k:'scene',at:['Last Gate Camp',2,24],l:['|One by one the chimneys stop. In the quiet you can hear the armour up on the hill, turning its head.']}]},
{id:'s22',ch:5,n:'The Hollow Shogun',by:'ren',d:'The tenth machine. It has never lost, because it has never let anything touch it.',rw:R(200,40,10,0,4,2),steps:[
 {k:'talk',who:'ren',at:['Hollow Shogun',-4,30],t:'Meet Toru below the last ring',l:['ren|He is up there. What is left. It answers when you call, but nobody is speaking.','ren|I came to do this myself. I got this far, and my knees explained the situation to me.',{c:[['I will finish it, teacher.','teacher',['ren|Teacher. Hm. You save that word for today.']],['Any last advice?','advice',['ren|Heels down. Come back. The second one matters more.']]]}]},
 {k:'boss',n:9}]},
{id:'s23',ch:5,n:'The walk home',by:'ren',d:'It is over. Somebody should say so out loud.',rw:R(300,60,10,10,6,4),steps:[
 {k:'talk',who:'ren',tod:.95,t:'Find Toru at the Last Blossoms',l:'ending'}]},
// ---- hidden pages
{id:'x1',ch:6,n:'The bell that rings itself',by:'moku',d:'A great bell answers from the western islet, and nobody is pulling the rope.',rw:R(150,30,10,0,4,2),steps:[
 {k:'talk',who:'moku',t:'Speak to Brother Moku',l:['moku|You heard it too? Good, I was worried it was only me. It often is.','moku|Pray at three wayside shrines. Then it will know you are coming, and it will be on its best behaviour. That is still not good behaviour.']},
 {k:'shrines',t:'Pray at three wayside shrines'},
 {k:'boss',n:10},
 {k:'scene',at:['Bell Monk',0,0],cam:1,l:['|This was the first thing Toru ever made. You can tell. The mark is crooked.','|Inside the bell somebody has scratched a line, in a young lord\'s tidy hand: please, somebody, wake me when it is over.']}]},
{id:'x2',ch:6,n:'Something black over the cape',by:'ren',d:'It was never on any plan. Toru turned pale when you described it.',rw:R(250,50,14,0,6,3),steps:[
 {k:'talk',who:'ren',t:'Ask Toru about the black shape',l:['ren|I did not make that one. That is the worst thing I can tell you about it.','ren|He made it. Alone, after he put on the armour. He built it out of everything he was still afraid of.','ren|If it falls, there is nothing left out there wearing his fear. Then he could rest.']},
 {k:'boss',n:11},
 {k:'scene',at:['Black Dragon',0,0],cam:1,l:['|There is no mark on it anywhere. There is a paper boat, folded small, where a heart would go.','|You unfold it. It is a drawing of a harbour with a lamp, done by a child, and signed with great pride.']}]},
{id:'s24',ch:6,n:'The last quiet',by:'ren',d:'Both hidden machines are still. There is a paper boat to deliver.',rw:R(300,60,0,0,8,6),steps:[
 {k:'talk',who:'ren',t:'Take the paper boat to Toru',l:'ending'}]}];

export const END={
 a:['ren|You are late. The soup has a skin on it.','|The red moon has gone the colour of old paper. Below, boats are leaving with their lamps lit, and for once nobody is in a hurry.','ren|I felt it stop. Forty years, and then one breath with nothing in it.','sachi|They want to know what to call you, down at the cove. I said to ask you. They said you would only shrug.',{c:[['Tell them I am his pupil.','pupil',['ren|Hm. Still. Yes. Still that.']],['Tell them I am hungry.','hungry',['sachi|I will tell them that first. It is the part they can help with.']]]},'ren|There is something left out there, all the same. A bell in the west that nobody rings. A black shape off the cape. While they move, he does not sleep.','ren|But not today. Today, sit down.'],
 b:['ren|You are late. The soup has a skin on it.','|You put the paper boat on the table between you. Toru looks at it for as long as it takes the tide to turn.','ren|He was seven when he first swept my yard. He told me he would live by the harbour and light the lamp. I said that sounded like a fine job for a lord.','|No bell in the west. Nothing black over the cape. The island is so quiet that you can hear the grass decide things.','ren|I mended the ox. No armour, no horns. It pulled a plough this morning, dead straight, and Dobu cried on it.','sachi|We are lighting the harbour lamp for the boy tonight. All of us. You should be the one to hold the match.',{c:[['Let Toru light it.','renLight',['ren|My hands shake.','sachi|Then it will flicker. Good lamps do.']],['We will light it together.','together',['ren|Yes. That would be, yes.']]]},'ren|I have nothing more to teach you, you know. So from tomorrow you teach. Heels down, master. Eat your soup.']};

// ---------- side missions
export const SIDE=[
{id:'a1',n:'Dobu\'s other boot',by:'dobu',req:'s2',d:'He escaped with his life and one boot. He misses the boot.',rw:R(45,8,2,0,1),steps:[
 {k:'talk',who:'dobu',t:'Speak to Dobu about his boot',l:['dobu|This is embarrassing. I kicked a raider, he moved, and my boot went into Mirror Pond. It was my grandfather\'s. So was the smell.','dobu|It is brown. The water is also brown. Good luck!']},
 {k:'find',at:['Mirror Pond',0,0],r:14,what:'boot',water:1,label:'Pull out the boot',t:'Search Mirror Pond for a boot',l:['A frog looks at you with pity','Something leathery floats near your knee']},
 {k:'talk',who:'dobu',t:'Return the boot',l:['dobu|You found it! And there is a fish in it! This is the best day I have had since the cage.']}]},
{id:'a2',n:'Soup for the night watch',by:'sachi',req:'s1',d:'It is hot, it is full to the brim, and the watch is a long way off.',rw:R(55,8,0,3,1),steps:[
 {k:'talk',who:'sachi',t:'Ask Sachi about the soup',l:['sachi|Tama watches the meadow road with no boat, no fire and no supper. This is for him.','sachi|It is full. If you roll, it rolls. If you ride, it flies.']},
 {k:'carry',from:['Saltwind Cove',5,9],to:['Lantern Meadow',15,13],what:'pot',fragile:1,amb:['raider','raider'],label:'Lift the soup',t:'Carry the soup to Tama without spilling it'},
 {k:'talk',who:'tama',t:'Give Tama his supper',l:['tama|Is that turnip? You crossed three hills and a robbery for turnip?','tama|I have waited all my life for somebody to do something that foolish for me.']}]},
{id:'a3',n:'The well that hums',by:'fumi',req:'s4',d:'One of the blue wells near the meadow has started to sing. Raiders love music.',rw:R(60,16,3),steps:[
 {k:'talk',who:'fumi',t:'Speak to Fumi at the Lantern Meadow',l:['fumi|Listen. No, past me. Hear that hum? It is the blue well, up the road. It does this when it is full of old embers and wants to be emptied.','fumi|It settles by itself in a minute or so. But the raiders hear it too, and they are not musical people.']},
 {k:'survive',at:[40,0,0],time:45,pool:['raider','raider','lancer'],t:'Guard the humming well until it settles'},
 {k:'scene',at:[40,0,0],l:['|The hum climbs, holds one clean note, and stops. For a moment every blade of grass points at the well.','|Then a frog says something and the evening goes on.']}]},
{id:'a4',n:'The deer with the red ribbon',by:'goro',req:'s4',d:'Old Hachi tied a ribbon on a fawn, years ago. The deer has grown. The ribbon has not.',rw:R(60,10,0,2,3),steps:[
 {k:'talk',who:'goro',at:['Dawn Blossoms',8,10],t:'Speak to Old Hachi at the Dawn Blossoms',l:['goro|I tied it so the hunters would let her be. Now it is too tight and she will not come near me. I am too slow and I smell of onions.','goro|Walk behind her. Do not chase. She will stop when she trusts you, or when she is hungry.']},
 {k:'follow',from:['Dawn Blossoms',14,-6],to:[54,8,-14],animal:'deer',t:'Follow the deer without hurrying her'},
 {k:'use',pts:[[54,8,-14]],animal:'deer',what:'none',hold:1.6,label:'Untie the ribbon',t:'Untie the ribbon'},
 {k:'talk',who:'goro',t:'Take the ribbon to Old Hachi',l:['goro|She let you? Did she look well? No, do not tell me. Yes, tell me.','goro|Keep the ribbon. It has been lucky for one of us.']}]},
{id:'a5',n:'Lamps for the market',by:'mika',req:'s9',d:'Mika wants the market road bright again. She has the paper. She lacks the everything else.',rw:R(90,16,6,0,0,1),steps:[
 {k:'talk',who:'mika',t:'Speak to Mika about the road lamps',l:['mika|Three lamps on the south road, all smashed. I can fold new ones in my sleep, but I need bamboo for the ribs and silk for the shades.']},
 {k:'give',at:['Lantern Market',-6,9],res:{bamboo:6,silk:1},what:'bundle',label:'Give the materials',t:'Bring bamboo and silk to Mika\'s bench'},
 {k:'use',pts:[['Lantern Market',-18,28],['Lantern Market',-30,44],['Lantern Market',-40,62]],what:'lamp',hold:1.2,label:'Hang and light the lamp',t:'Hang the three lamps'},
 {k:'talk',who:'mika',t:'Tell Mika the road is lit',l:['mika|I can see them from here. Somebody just walked under one, slowly, for no reason at all.','mika|That is what they are for.']}]},
{id:'a6',n:'Three small stones',by:'',req:'s5',d:'A wayside shrine near Mill Hollow has lost the stones from its lap. Somebody will be cold without them.',rw:R(60,14,2,0,2),steps:[
 {k:'collect',at:[55,0,0],ring:24,n:3,what:'stone',item:'shrine stone',t:'Find the three shrine stones'},
 {k:'use',pts:[[55,-3.4,2]],what:'stones',hold:2,label:'Stack the stones',t:'Stack the stones at the shrine'},
 {k:'scene',at:[55,0,0],l:['|You stack them the way children do, biggest at the bottom, tongue between your teeth.','|The wind drops. You could swear something small says thank you, and then giggles.']}]},
{id:'a7',n:'Quarry debts',by:'banzo',req:'s8',d:'Three bravos owe Banzo money. They have offered to pay in bruises.',rw:R(150,18,10,0,0,1),steps:[
 {k:'talk',who:'banzo',t:'Speak to Banzo about the debt',l:['banzo|Three fine swords I made them. Three! Paid in promises. They drink by the quarry and laugh about it.','banzo|They fight one at a time. They call it honour. I call it convenient.']},
 {k:'ladder',at:['Old Quarry Camp',-34,-4],list:[['raider','Loud Sadao',2.2],['lancer','Quiet Sadao',2.6],['brute','Mother of the Sadaos',2]],t:'Beat the three bravos'},
 {k:'talk',who:'banzo',t:'Bring Banzo his money',l:['banzo|All of it, and a jar of pickles? From the mother? She is a terrible woman and her pickles are superb.']}]},
{id:'a8',n:'A tower for Cedar Rest',by:'nao',req:'s13',d:'Nao wants to see trouble coming. Trouble would rather she did not.',rw:R(150,26,0,0,4,2),steps:[
 {k:'talk',who:'nao',t:'Speak to Nao the wall keeper',l:['nao|Give me ten bamboo and four iron and I will give you a watchtower. Give me a minute after that, because they will come and try to knock it over.']},
 {k:'give',at:['Cedar Rest',-22,-20],res:{bamboo:10,iron:4},what:'tower',label:'Raise the tower',t:'Bring bamboo and iron to the tower'},
 {k:'defend',at:['Cedar Rest',-22,-20],obj:'tower',hp:240,waves:[['raider','raider','lancer'],['raider','brute','archer']],t:'Protect the new tower'},
 {k:'talk',who:'nao',t:'Speak to Nao',l:['nao|It wobbles. It is meant to wobble. Do not tell anyone it wobbles.']}]},
{id:'a9',n:'Widow Oki\'s letter',by:'oki',req:'s10',d:'A letter to a husband lost at sea. Somebody has seen his kettle.',rw:R(110,18,0,0,3,1),steps:[
 {k:'talk',who:'oki',t:'Speak to Widow Oki in Mill Hollow',l:['oki|Every year I write to him and put it in the river. This year a trader told me he saw my kettle. My kettle! On a stove, at the Lantern Meadow!','oki|Take the letter there. If it is a ghost, be polite. If it is not, watch his face and remember all of it.']},
 {k:'carry',from:['Mill Hollow',-9,-4],to:['Lantern Meadow',-24,-14],what:'scroll',amb:['raider','lancer'],label:'Take the letter',t:'Take the letter to the Lantern Meadow'},
 {k:'talk',who:'husband',at:['Lantern Meadow',-24,-14],t:'Speak to the man with the kettle',l:['husband|Oki? She writes? I hit my head in the fog. For years I had only a boat, a hat and this kettle. I knew it belonged to somebody important.',{c:[['Go home. She is waiting.','home',['husband|Is she angry?','me|Very.','husband|Good. Then it is really her.']],['Write to her first.','write',['husband|Yes. Gently. How do you spell sorry when it is nine years long?']]]}]},
 {k:'talk',who:'oki',t:'Tell Oki what you saw',l:['oki|You are smiling. Nobody smiles at a widow like that unless.','oki|Alive. With my kettle. Sit down, I need to shout for a while, and then I need to cook.']}]},
{id:'a10',n:'The wolf in the cage',by:'saya',req:'s15',d:'Raiders have caught a wolf and are selling tickets.',rw:R(120,28,6,0,3,1),steps:[
 {k:'defeat',at:['High Blossoms',2,4],foes:['raider','lancer','raider','brute'],t:'Drive off the raiders at the High Blossoms'},
 {k:'use',pts:[['High Blossoms',6,-2]],what:'cage',animal:'wolf',hold:2,label:'Open the cage, slowly',t:'Free the wolf'},
 {k:'scene',at:['High Blossoms',4,0],l:['|The wolf stands in the open door for a long time. Then it leans its whole weight against your leg, once, like a shoulder in a crowd.','|After that there is only grass moving.']}]},
{id:'a11',n:'Banzo\'s bad nails',by:'banzo',req:'s12',d:'Banzo sold the raiders a crate of very bad nails. He would like it back before they notice.',rw:R(130,22,16,0,0,1),steps:[
 {k:'talk',who:'banzo',t:'Speak to Banzo',l:['banzo|I made them soft as cheese, on purpose. Their gates have been falling off for a month. But a customer is counting them now, with a good eye and a bad temper.','banzo|Bring me the ledger before he finishes adding.']},
 {k:'steal',at:['Lake of Reeds',46,10],guards:['raider','lancer','raider'],what:'scroll',label:'Take the ledger',t:'Take the ledger from the counting tent'},
 {k:'talk',who:'banzo',t:'Bring the ledger to Banzo',l:['banzo|He got as far as four hundred. Poor man. He was nearly right.']}]},
{id:'a12',n:'Lamps for the drowned',by:'yone',req:'s18',d:'Once a year the lake is lit for the boats that did not come back. The lamps have drifted.',rw:R(160,34,0,0,6,2),steps:[
 {k:'talk',who:'yone',tod:.72,t:'Speak to Yone at Cold Moon Lake',l:['yone|Six lamps, one for each boat. The wind took them before I could light them. I cannot swim any more. I can only remember.']},
 {k:'collect',at:['Cold Moon Lake',0,0],ring:19,n:6,what:'float',item:'drifting lamp',water:1,t:'Gather the six drifting lamps'},
 {k:'use',pts:[['Cold Moon Lake',29,10],['Cold Moon Lake',32,-3]],what:'lamp',hold:1.6,label:'Light the lamps',t:'Light them on the shore'},
 {k:'talk',who:'yone',t:'Stand with Yone',l:['yone|Hiro. Little Hiro. Aoi and her brother. The man who never told us his name. Old Ume, who hated boats.','yone|And one spare. There is always one spare. Do you have somebody?',{c:[['Yes.','lampYes',['yone|Then it is theirs.']],['It can be for the machines.','lampMachines',['yone|Hm. Yes. They did not ask for it either.']]]}]}]}];
PEOPLE.husband={name:'The man with the kettle',look:'farmer',home:['Lantern Meadow',-24,-14],moves:[['a9',['Mill Hollow',-13,-3]]],hide:'a9',chat:[['a9','She has let me carry the kettle. Only as far as the well, but still.']]};
// people who only stand somewhere while their step is running are hidden by the 'hide' mark until that mission is done

// ---------- short missions
export const NAMES=['Crooked Ido','Two Hats','The Ledger','Smiling Kaz','Mud Saburo','Aunt Thunder','Nine Fingers','The Heron Thief','Big Quiet','Salt Beard'];
export const WHO=['the potter in','the midwife of','a very tired cook in','the ferry office in','the drum maker of','three sisters in'];
export const PARCEL=['a box of sleeping medicine','a wedding hat','the only good soup ladle','forty letters and a cat\'s bell','a jar marked do not open','somebody\'s false teeth'];
export const RIDDLES={
 'Mirror Pond':'I show the moon her face near a cove that tastes of salt. Dig where my edge is softest.',
 'Heron Lake':'High water, long legs, and a monk who will not stop talking. I am buried where he cannot see.',
 'Willow Pool':'Between the scythe and the cedar I sit and drink my tea. My secret is under the grass.',
 'Lake of Reeds':'A thousand green spears guard me and not one can stab. Look beside the widest water.',
 'Cold Moon Lake':'I am cold in summer and I keep six names. Walk my shore and mind your feet.',
 'Crane Water':'The last sweet water before the last gate. Something shiny sleeps where cranes stand.',
 'Dawn Blossoms':'I blush first, before the rest of the island is awake. Count my trees and look between.',
 'Petal Hollow':'Pink snow that never melts, below the broken stone. My roots are richer than they look.',
 'Strait Blossoms':'Two sworn swords met here at dusk. What they dropped is still in my grass.',
 'High Blossoms':'I bloom beside the eastern sea and nobody comes to look. Lucky for you.',
 'Last Blossoms':'After me there is only the gate. Travellers left their purses here so they would not be robbed of them.'};
export const HUNTT=['Trouble with','A word with','Late rent for','No supper for'];
// kind: name, one line, weight, needs
export const TPL={
 camp:{n:'Clear a camp',ic:'Blades'},beast:{n:'Rare beast',ic:'Track'}, hunt:{n:'Hunt',ic:'Blades'},race:{n:'Lantern ride',ic:'Ride'},courier:{n:'Courier',ic:'Carry'},rescue:{n:'Rescue',ic:'Free'},waves:{n:'Hold the line',ic:'Defend'},treasure:{n:'Treasure',ic:'Riddle'},ladder:{n:'Duel ladder',ic:'Duel'},gather:{n:'Quick harvest',ic:'Gather'},escort:{n:'Cart guard',ic:'Escort'},steal:{n:'Quiet hands',ic:'Sneak'},vigil:{n:'Vigil',ic:'Survive'},archery:{n:'Archery challenge',ic:'Game',mini:'archery'},axe:{n:'Axe challenge',ic:'Game',mini:'axe'},echo:{n:'Machine echo',ic:'Boss'}};

// spoken by Toru on the wind when a chapter opens
export const OPEN=['Start with the people, hunter. The machines will still be there after breakfast.','The tide is lower than it should be. Something is standing in it.','Smoke over the market road. Follow it, but do not breathe it.','I am coming north to join you. There are things I should say while I still have my courage.','It gets cold up there. Wear the ugly scarf.','One gate left. Eat something first.','Two of them were never on the road at all. Keep your ears open.'];
