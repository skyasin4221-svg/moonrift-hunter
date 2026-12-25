// Base building and bag: every item, recipe, piece, goal and number in one place.
// Old resources (coins, bamboo, iron, silk, jade, embers, kunai, rice) live directly on the save, the rest in save.bag.
export const CORE=['coins','bamboo','iron','silk','jade','embers','kunai','rice'];
export const CATS=['Materials','Seeds','Food','Supplies','Charms','Furniture'];

// id: [name, category, value in coins, icon, description, extra]
// extra.use: what "Use" does. food: one meal at a time. tonic: one tonic at a time. now: straight away.
const D={
 coins:['Coins','Materials',1,['coin'],'The island runs on these.'],
 bamboo:['Bamboo','Materials',3,['bamboo'],'Light, straight and strong. Strike the golden stands by the roads.'],
 wood:['Timber','Materials',2,['log','#a8643a'],'Strike any tree a few times to bring it down.'],
 stone:['Stone','Materials',2,['rock','#a49c8c'],'Strike the grey boulders in the fields.'],
 clay:['Clay','Materials',3,['rock','#c4693c'],'Red banks beside lakes and rivers.'],
 fibre:['Reed fibre','Materials',2,['sheaf','#b8c04a'],'Cut from tall reeds. Twist it into rope.'],
 herb:['Healing herb','Materials',4,['leaf','#4f9e3a'],'Grows in open grass. Bitter, and useful.'],
 flower:['Wild flower','Materials',3,['bloom','#f07a9c'],'Meadows are full of them.'],
 resin:['Pine resin','Materials',5,['drop','#e08a24'],'Sometimes runs from conifers and pines you fell.'],
 feather:['Feather','Materials',4,['feather','#e8e0cc'],'Shaken from trees, or left in the animal pen.'],
 iron:['Iron','Materials',7,['ingot','#8a94a4'],'Glows in the dark rocks on the slopes.'],
 silk:['Silk','Materials',16,['cloth','#f0e2d0'],'From forest cocoons and camp chests.'],
 jade:['Jade','Materials',60,['gem','#4cc08a'],'Rare. Camps and machines hold it.'],
 embers:['Embers','Materials',4,['flame','#4ad8ee'],'Spirit embers wake the machines.'],
 grain:['Rice grain','Materials',3,['sheaf','#e8c050'],'Harvest from your own paddies.'],
 greens:['Greens','Materials',3,['radish'],'White radish and leaves, fresh from the plot.'],
 honey:['Honey','Materials',9,['jar','#f0a828'],'Your hives fill slowly. Worth the wait.'],
 tealeaf:['Tea leaves','Materials',5,['leaf','#7fae3c'],'Pick them from your own bushes.'],
 egg:['Egg','Materials',6,['egg'],'Found in the straw of the animal pen.'],
 charcoal:['Charcoal','Materials',4,['rock','#4a4650'],'Timber burned slowly. The forge wants it.'],
 rope:['Rope','Materials',6,['rope'],'Holds half the island together.'],
 tile:['Roof tile','Materials',5,['tile'],'Fired clay with a blue-grey glaze.'],
 paper:['Paper','Materials',5,['scroll','#f6ecd4'],'Pressed from reeds. Lamps and screens need it.'],
 nails:['Iron nails','Materials',6,['nails'],'A handful, hand cut.'],
 s_grain:['Rice seed','Seeds',3,['seed','#e8c050'],'Plant in a plot. Ripe in about 6 minutes.'],
 s_greens:['Greens seed','Seeds',2,['seed','#6fae3c'],'Plant in a plot. Ripe in about 3 minutes.'],
 s_flower:['Flower seed','Seeds',3,['seed','#f07a9c'],'Plant in a plot. In bloom in about 4 minutes.'],
 rice:['Rice ball','Food',18,['onigiri'],'Heals when your spirit is empty. Press R in a fight.',{use:{heal:.4}}],
 broth:['Herb broth','Food',14,['bowl','#8fae4a','#dce89a'],'Heals a third of your health at once.',{use:{heal:.34}}],
 stew:['Garden stew','Food',26,['bowl','#c8642c','#f0c060'],'25 more health for 5 minutes.',{use:{food:{hp:25,t:300}}}],
 skewer:['Mountain skewers','Food',28,['skewer'],'Blows hit 8% harder for 5 minutes.',{use:{food:{pow:.08,t:300}}}],
 omelette:['Rolled omelette','Food',30,['omelette'],'You heal slowly for 4 minutes.',{use:{food:{regen:1.2,t:240}}}],
 honeycake:['Honey cake','Food',40,['cake'],'15 more health and 5% harder blows for 6 minutes.',{use:{food:{hp:15,pow:.05,t:360}}}],
 bento:['Traveller\'s box','Food',62,['bento'],'35 more health and 10% harder blows for 8 minutes.',{use:{food:{hp:35,pow:.10,t:480}}}],
 tea:['Green tea','Food',16,['cup','#9ac04a'],'Gives back one spirit flame.',{use:{spirit:1}}],
 petaltea:['Petal tea','Food',24,['cup','#f0a0b4'],'Spirit returns by itself for 4 minutes.',{use:{tonic:{spirit:.03,t:240}}}],
 arrow:['Arrow','Supplies',2,['arrow'],'For the bow. Made in bundles of ten.'],
 kunai:['Kunai','Supplies',4,['kunai'],'Thrown with F.'],
 salve:['Herb salve','Supplies',22,['jar','#6fae5a'],'Heals half of your health at once.',{use:{heal:.5}}],
 whet:['Whetstone','Supplies',20,['whet'],'Blows hit 12% harder for 3 minutes.',{use:{tonic:{pow:.12,t:180}}}],
 smoke:['Smoke ball','Supplies',18,['ball','#6a6478'],'Raiders near you stumble and lose their guard.',{use:{smoke:1}}],
 incense:['Spirit incense','Supplies',34,['incense'],'Fills your spirit to the brim.',{use:{spirit:9}}],
 kit:['Repair kit','Supplies',24,['kit'],'Mends everything damaged within 12 metres. Use it at your base.',{use:{kit:1}}],
 feed:['Animal feed','Supplies',8,['sack','#c89a50'],'Companions love it. Fills the trough in the pen.',{use:{feed:1}}],
 treat:['Honey treat','Supplies',20,['treat'],'A special reward for a companion.',{use:{feed:3}}],
 c_heron:['Heron charm','Charms',90,['charm','#e8e4d8','wing'],'20 more health.',{charm:{hp:20}}],
 c_ox:['Ox charm','Charms',90,['charm','#a8482c','horn'],'Heavy blows hit 12% harder.',{charm:{heavy:.12}}],
 c_wind:['Wind charm','Charms',110,['charm','#4a9ab8','swirl'],'After a perfect dodge, blows hit 20% harder for 4 seconds.',{charm:{dodge:.2}}],
 c_moon:['Moon charm','Charms',110,['charm','#3c4a80','moon'],'Blows hit 10% harder at night.',{charm:{night:.10}}],
 c_root:['Root charm','Charms',80,['charm','#4f8a3a','leaf'],'One more of everything you gather or harvest.',{charm:{gather:1}}],
 c_ember:['Ember charm','Charms',110,['charm','#e0642c','flame'],'Two more embers from every raider.',{charm:{ember:2}}],
 c_crane:['Crane charm','Charms',130,['charm','#d8405a','crane'],'Every foe that falls gives you back 6 health.',{charm:{leech:6}}],
 c_wall:['Wall charm','Charms',130,['charm','#7a7486','wall'],'A parry gives back 5 health and more guard.',{charm:{parry:5}}],
 f_bonsai:['Little pine','Furniture',45,['bonsai'],'A tree the size of a cat, a hundred years old.',{piece:'bonsai'}],
 f_screen:['Painted screen','Furniture',60,['screen'],'Cranes over a gold river.',{piece:'screen'}],
 f_chime:['Wind chimes','Furniture',35,['chime'],'They ring when the wind turns.',{piece:'chime'}],
 f_lamps:['Lantern string','Furniture',55,['lamps'],'Five warm lights between two poles.',{piece:'lamps'}],
 f_stream:['Wind streamers','Furniture',50,['stream'],'Three bright river fish that swim in the air.',{piece:'stream'}],
 f_seat:['Tea cushions','Furniture',30,['cushion'],'Two of them, so nobody sits alone.',{piece:'seat'}],
};
export const ITEMS={};for(const id in D){const q=D[id];ITEMS[id]={id,name:q[0],cat:q[1],val:q[2],icon:q[3],desc:q[4],...(q[5]||{})}}
// rarity 0 to 4 follows what a thing is worth. kg: how much one of it weighs
export const RARE=['Common','Good','Fine','Rare','Heirloom'];
const KG={coins:0,embers:0,wood:1,stone:1,clay:1,iron:1,bamboo:.5,tile:.8,arrow:.1,kunai:.2,jade:.3,silk:.2,charcoal:.4,nails:.2},CK={Materials:.2,Seeds:.05,Food:.3,Supplies:.4,Charms:.2,Furniture:4};
for(const id in ITEMS){const q=ITEMS[id],v=q.val;q.rar=id=='coins'?0:v>=125?4:v>=60?3:v>=22?2:v>=9?1:0;q.kg=KG[id]??CK[q.cat]??.2}

// what to make, how many, where (hand, kitchen, bench, forge), base level, ingredients
const R=(id,n,at,lv,c)=>({id,n,at,lv,c});
export const RECIPES=[
 R('rope',1,'hand',1,{fibre:3}),R('salve',1,'hand',1,{herb:4,flower:1}),R('arrow',10,'hand',1,{wood:2,feather:1,stone:1}),R('s_greens',2,'hand',1,{greens:1}),R('s_grain',2,'hand',1,{grain:1}),R('s_flower',2,'hand',1,{flower:1}),R('feed',2,'hand',1,{grain:2,herb:1}),
 R('rice',2,'kitchen',1,{grain:3}),R('broth',1,'kitchen',1,{herb:2,greens:1}),R('stew',1,'kitchen',1,{greens:3,herb:1}),R('tea',1,'kitchen',2,{tealeaf:2}),R('skewer',1,'kitchen',2,{greens:1,herb:1,resin:1,wood:1}),R('omelette',1,'kitchen',4,{egg:2,herb:1}),R('petaltea',1,'kitchen',4,{tealeaf:2,flower:2}),R('honeycake',1,'kitchen',5,{honey:1,grain:3,egg:1}),R('treat',2,'kitchen',5,{honey:1,feed:1}),R('bento',1,'kitchen',7,{rice:1,egg:1,greens:3,honey:1}),
 R('charcoal',2,'kitchen',2,{wood:3}),R('tile',3,'kitchen',3,{clay:3,wood:1}),
 R('paper',2,'bench',2,{fibre:4}),R('kit',1,'bench',2,{wood:4,rope:1,stone:2}),R('smoke',2,'bench',3,{charcoal:2,paper:1}),R('incense',1,'bench',5,{resin:2,flower:3,embers:3}),
 R('c_heron',1,'bench',3,{silk:2,feather:5,paper:1}),R('c_root',1,'bench',3,{silk:1,herb:8,rope:2}),R('c_ember',1,'bench',5,{silk:2,embers:12,paper:1}),R('c_moon',1,'bench',6,{silk:3,jade:1,paper:1}),R('c_crane',1,'bench',8,{silk:4,jade:2,feather:10}),
 R('f_seat',1,'bench',2,{fibre:6,silk:1}),R('f_chime',1,'bench',3,{bamboo:4,rope:1,iron:1}),R('f_lamps',1,'bench',3,{paper:3,rope:2,bamboo:2}),R('f_bonsai',1,'bench',4,{clay:3,wood:2,flower:2}),R('f_stream',1,'bench',5,{silk:2,bamboo:5,rope:1}),R('f_screen',1,'bench',6,{paper:4,wood:4,silk:1}),
 R('nails',4,'forge',4,{iron:2,charcoal:1}),R('kunai',3,'forge',4,{iron:2,charcoal:1}),R('whet',1,'forge',4,{stone:4,resin:1}),R('c_ox',1,'forge',5,{iron:6,silk:1,resin:2}),R('c_wind',1,'forge',6,{iron:3,jade:1,feather:6}),R('c_wall',1,'forge',8,{iron:8,jade:2,stone:10})];
export const AT={hand:'By hand',kitchen:'Kitchen',bench:'Workbench',forge:'Forge'};

// snap: cell (2 m square), edge (between two squares), free (half metre steps), roof (covers the floors under it)
// hp 0 = cannot be damaged. box: solid boxes [x,z,half width,half depth,height]. lv: base level. xp: first time each one stands.
const P=(id,name,cat,snap,lv,c,hp,xp,desc,o={})=>({id,name,cat,snap,lv,c,hp,xp,desc,...o});
export const PCATS=['House','Yard','Inside','Work','Farm','Defence'];
export const PIECES=[
 P('floor','Floor','House','cell',1,{wood:3,stone:2},220,4,'Boards on a stone footing. It evens out rough ground.'),
 P('wall','Wall','House','edge',1,{wood:4,clay:1},180,4,'Plaster between dark posts.',{box:[[0,0,1,.1,2.7]]}),
 P('window','Window wall','House','edge',1,{wood:5,bamboo:2},150,5,'Paper panes that glow after dark.',{box:[[0,0,1,.1,2.7]]}),
 P('door','Sliding door','House','edge',1,{wood:6,bamboo:1},160,6,'Opens for you and your friend. Raiders must break it.',{box:[[-.76,0,.24,.1,2.7],[.95,0,.06,.1,2.7]],leaf:[.18,.70]}),
 P('post','Post','House','corner',1,{wood:2},140,2,'Holds up an open veranda or an upper floor.',{box:[[0,0,.12,.12,2.7]]}),
 P('steps','Front steps','House','cell',1,{stone:4},200,3,'Stone steps from the garden up to a floor.'),
 P('thatch','Thatched roof','House','roof',1,{fibre:2,wood:1},200,3,'Covers the whole floor under it, up to 5 by 5. Price is for each square.'),
 P('roof','Tiled roof','House','roof',3,{tile:2,wood:1},300,4,'Covers the whole floor under it, up to 5 by 5. Price is for each square.'),
 P('stairs','Stairs','House','cell',4,{wood:10,nails:2},180,8,'Climb to an upper floor. Two squares long.',{long:1}),
 P('fence','Bamboo fence','Yard','edge',1,{bamboo:2,wood:1},90,2,'Marks your land. It follows the slope.',{box:[[0,0,1,.08,1.1]]}),
 P('gate','Garden gate','Yard','edge',2,{wood:8,tile:2},180,8,'A small roofed gate for the fence.',{box:[[-.87,0,.13,.14,2.6],[.87,0,.13,.14,2.6]],leaf:[0,.74]}),
 P('path','Path stones','Yard','cell',1,{stone:1},0,1,'Flat stones to walk on.'),
 P('toro','Stone lantern','Yard','free',2,{stone:6},200,5,'Lit all night.',{box:[[0,0,.32,.32,1.6]],lamp:1.2,r:.4}),
 P('lamp','Paper lantern','Yard','free',1,{bamboo:1,fibre:2},60,3,'A warm light on a bent pole.',{box:[[0,0,.1,.1,2]],lamp:1.6,r:.3}),
 P('stream','Wind streamers','Yard','free',1,{f_stream:1},90,8,'Three bright river fish on a tall pole.',{box:[[0,0,.1,.1,3]],r:.4}),
 P('lamps','Lantern string','Yard','edge',1,{f_lamps:1},80,8,'Five warm lights between two poles.',{lamp:2}),
 P('chime','Wind chimes','Yard','free',1,{f_chime:1},60,6,'They ring when the wind turns.',{r:.3}),
 P('bed','Bed','Inside','free',2,{wood:4,fibre:6,feather:2},100,10,'Sleep until morning and wake up well rested.',{r:.9}),
 P('table','Low table','Inside','free',1,{wood:4},100,4,'Somewhere to put the tea.',{box:[[0,0,.6,.4,.45]],r:.6}),
 P('chest','Storage chest','Inside','free',2,{wood:6,iron:1},160,8,'Raiders who win take only half as much for each chest.',{box:[[0,0,.55,.35,.7]],r:.6}),
 P('tatami','Straw mat','Inside','cell',1,{fibre:3},0,2,'Soft underfoot. Lay it on a floor.',{on:1}),
 P('screen','Painted screen','Inside','free',1,{f_screen:1},60,8,'Cranes over a gold river.',{box:[[0,0,.9,.12,1.6]],r:.7}),
 P('seat','Tea cushions','Inside','free',1,{f_seat:1},40,5,'Sit down for a while.',{r:.5}),
 P('bonsai','Little pine','Inside','free',1,{f_bonsai:1},50,8,'A very small tree, very well loved.',{r:.35}),
 P('kitchen','Kitchen hearth','Work','free',1,{stone:8,wood:4},200,12,'Cook food, burn charcoal, fire tiles.',{box:[[0,0,.7,.55,.9]],lamp:.9,r:.8,st:'kitchen'}),
 P('bench','Workbench','Work','free',2,{wood:10,stone:2,rope:1},200,14,'Paper, tools, charms and furniture.',{box:[[0,0,.95,.42,.9]],r:.9,st:'bench'}),
 P('forge','Forge','Work','free',4,{stone:16,clay:8,iron:4},300,20,'Nails, kunai and iron charms.',{box:[[0,-.1,1,.75,1.5]],lamp:1.1,r:1.1,st:'forge'}),
 P('plot','Farm plot','Farm','cell',1,{wood:2,clay:1},80,5,'Rice, greens or flowers. Water makes them grow faster.'),
 P('well','Well','Farm','free',2,{stone:12,rope:1,wood:2},300,12,'Waters every plot at once.',{box:[[0,0,.85,.85,.9]],r:1}),
 P('hive','Beehive','Farm','free',3,{wood:6,flower:4},80,12,'Honey about every 5 minutes. Faster near flowers.',{box:[[0,0,.35,.35,1]],r:.5,make:['honey',300]}),
 P('teabush','Tea bushes','Farm','cell',2,{s_flower:1,herb:3},80,6,'A row of tea. Pick it about every 3 minutes.',{make:['tealeaf',180],n:3}),
 P('pen','Animal pen','Farm','free',3,{wood:10,bamboo:6,rope:2},200,16,'A home for companions, with straw and a trough. Leaves eggs and feathers.',{box:[[-1.9,0,.08,1.9,1],[1.9,0,.08,1.9,1],[0,-1.9,1.9,.08,1],[-1.35,1.9,.6,.08,1],[1.35,1.9,.6,.08,1]],r:2.1,make:['egg',240],n:2}),
 P('palisade','Palisade','Defence','edge',2,{wood:5},320,5,'Sharpened logs. Raiders have to chop through.',{box:[[0,0,1,.18,2.2]]}),
 P('wargate','War gate','Defence','edge',3,{wood:10,nails:2},480,12,'A heavy gate in the palisade. Opens for friends only.',{box:[[-.9,0,.12,.2,2.8],[.9,0,.12,.2,2.8]],leaf:[0,.8]}),
 P('spikes','Spike barrier','Defence','edge',2,{wood:3,bamboo:2},160,5,'Slows and hurts raiders who push through.'),
 P('tower','Watchtower','Defence','free',4,{wood:16,rope:2,nails:4},420,24,'An archer keeps watch and shoots raiders within 24 metres.',{box:[[0,0,1.05,1.05,4]],r:1.3}),
 P('drum','War drum','Defence','free',5,{wood:8,rope:2,silk:1},200,18,'Its beat slows raiders within 10 metres. Strike it to call a raid yourself.',{box:[[0,0,.6,.5,1.6]],r:.8}),
 P('ward','Ember ward','Defence','free',6,{stone:14,embers:15,jade:1},360,22,'A stone lantern with a blue flame that burns raiders within 5 metres.',{box:[[0,0,.45,.45,2.2]],lamp:1.9,r:.6}),
];
export const PIX={};PIECES.forEach((p,i)=>{p.i=i;PIX[p.id]=p});
export const STONE={id:'stone',name:'Founding Stone',hp:600,box:[[0,0,.62,.42,2]]};

export const XP=[0,0,50,130,240,390,580,820,1120,1500,1950];
export const CAP=l=>70+l*15,REACH=l=>15+l;
export const CROPS={grain:{seed:'s_grain',T:360,n:4,name:'Rice'},greens:{seed:'s_greens',T:180,n:3,name:'Greens'},flower:{seed:'s_flower',T:240,n:5,name:'Flowers'}};

// one clear next step at a time. have(q) -> number, q has count(piece), made(item), s (the base), S (the save), equipped
export const GOALS=[
 ['Lay 4 floors','Press 6 to build',4,q=>q.count('floor'),{wood:6}],
 ['Put up 3 walls','Walls snap to the edges of a floor',3,q=>q.count('wall')+q.count('window'),{bamboo:4}],
 ['Add a sliding door','If the floor stands high, add front steps',1,q=>q.count('door'),{fibre:8}],
 ['Roof your house','One roof covers the whole floor',1,q=>q.count('roof')+q.count('thatch'),{coins:30}],
 ['Build a kitchen hearth','Food keeps you alive longer',1,q=>q.count('kitchen'),{grain:6,greens:3}],
 ['Cook something','Open your bag near the hearth',1,q=>q.did('cook'),{s_greens:4,s_grain:3}],
 ['Plant a farm plot','Build a plot, then use it',1,q=>q.did('plant'),{herb:4}],
 ['Harvest a crop','Water makes it faster',1,q=>q.did('harvest'),{coins:30,s_flower:3}],
 ['Build a workbench','Unlocks tools and charms',1,q=>q.count('bench'),{paper:2}],
 ['Craft 10 arrows','Timber, a feather and a stone',10,q=>q.made('arrow'),{feather:4}],
 ['Raise 4 palisades','Raiders come once they notice you',4,q=>q.count('palisade'),{wood:12}],
 ['Win a raid','They sound a horn before they come',1,q=>q.did('raid'),{iron:6,silk:1}],
 ['Craft a charm and wear it','Two can be worn at once',1,q=>q.worn(),{coins:60}],
 ['Build a forge','Nails, kunai and stronger charms',1,q=>q.count('forge'),{iron:8}],
 ['Build a watchtower','Your archer never sleeps',1,q=>q.count('tower'),{arrow:20}],
 ['Lay an upper floor','Floors can stand on walls and posts',2,q=>q.upper(),{jade:1}],
 ['Light an ember ward','Blue fire that hates raiders',1,q=>q.count('ward'),{embers:12}],
 ['Win 3 raids','Strike the war drum to call one',3,q=>q.did('raid'),{silk:3,jade:1}],
 ['Reach base level 10','Build, harvest and defend',10,q=>q.s.lv,{jade:4,coins:300}],
 ['Win a raid at the highest threat','The drum decides how many come',1,q=>q.did('raid3'),{jade:5,silk:6}]];

// goods a travelling merchant keeps: [id, buy price]. Everything in the bag can be sold for about 40% of its value.
export const GOODS=[['kunai',4],['arrow',2],['rice',22],['iron',13],['silk',40],['bamboo',6],['clay',6],['feather',8],['resin',10],['s_grain',5],['s_greens',4],['s_flower',5],['paper',9],['rope',10],['salve',38],['kit',40],['feed',14],['honey',18],['f_lamps',95],['f_seat',55],['c_heron',220]];
export const SELL=.4;
