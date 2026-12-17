/* 橡果卫队 — 独立的战斗模拟，世界单位为 1280 × 720 */
'use strict';
const W=1280,H=720,TAU=2*Math.PI;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
const TYPES=['arrow','barracks','magic','cannon'];
const TOWERS={
 arrow:{name:'巡林箭楼',role:'快射 · 对空',color:'#72b544',cost:[70,95,155],range:[166,185,207],damage:[13,23,32],delay:[.70,.61,.55],desc:['优先射击飞行目标','射程提升，射速加快','双弦连射，同时瞄准两名敌人']},
 barracks:{name:'松鼠兵营',role:'拦截 · 驻防',color:'#5296da',cost:[85,110,145],range:[167,190,216],damage:[8,14,22],delay:[1,.9,.78],desc:['派出两名卫兵阻挡地面敌人','增派一名卫兵，强化全队','近卫装备坚盾，脱战快速恢复']},
 magic:{name:'星辉法塔',role:'破甲 · 对空',color:'#b37afb',cost:[100,125,180],range:[158,178,198],damage:[41,74,112],delay:[1.45,1.35,1.15],desc:['法术无视护甲，优先攻击重甲','星光诅咒使目标减速','连锁闪电会弹射至邻近目标']},
 cannon:{name:'松果炮台',role:'范围 · 对地',color:'#e56032',cost:[120,150,200],range:[154,169,192],damage:[38,65,105],delay:[2.12,1.93,1.7],desc:['炮弹对成群的地面敌人有效','爆炸半径提升至 73','燃烧弹在地面留下火圈']}
};
const BESTIARY={
 shroom:{name:'红帽菇',hp:72,v:47,pay:7,hit:9,leak:1,h:44,desc:'成群出没的小菇兵，适合用炮台清理。'},
 runner:{name:'疾风野猪',hp:70,v:93,pay:9,hit:13,leak:1,h:39,desc:'脚步飞快，用冰霜或驻军截住它。'},
 shell:{name:'铁壳栗',hp:185,v:36,pay:15,hit:19,leak:2,h:53,armor:.65,desc:'厚甲抵挡 65% 物理伤害，怕法术。'},
 moth:{name:'夜光飞蛾',hp:99,v:69,pay:11,hit:0,leak:1,h:42,air:true,desc:'能飞越卫兵和炮火。箭楼、法塔可对空。'},
 mage:{name:'幽光巫菇',hp:180,v:40,pay:19,hit:17,leak:2,h:56,resist:.48,desc:'每隔数秒治疗附近盟友，抗魔但怕箭。'},
 brute:{name:'苔岩巨像',hp:520,v:30,pay:30,hit:41,leak:3,h:71,armor:.21,desc:'重拳伤害极高，用援军分担伤害。'},
 king:{name:'赤冠菇王',hp:2360,v:26,pay:100,hit:64,leak:20,h:96,armor:.22,desc:'挥锤震伤近战部队。闯入城堡会直接战败。'}
};
const SKILLS=[
 {name:'流星火雨',key:'Q',cd:26,r:117,desc:'范围轰炸，留下燃烧区'},
 {name:'极寒冰晶',key:'W',cd:19,r:143,desc:'冻结敌人 4 秒，菇王 2 秒'},
 {name:'松鼠援军',key:'E',cd:21,r:83,desc:'召唤三名卫兵，持续 14 秒'}
];
const BOONS=[
 ['鹰眼','所有防御塔射程 +18%','arrow'],['橡木之心','守军与英雄生命 +55%','guard'],['炼金术','获得 145 金币，击杀多得 2 金','coin'],
 ['炽焰','塔的伤害 +22%','fire'],['寒泉','所有技能冷却缩短 30%','freeze'],['剑圣','英雄攻击翻倍，立即满血','hero']
];
const STAGES=[
 {name:'翠叶浅谷',img:'vale',waves:8,cash:250,hero:.456,pace:1,detail:'穿过林间小径，守住第一座树堡。',
 route:[[-44,403],[45,403],[137,381],[209,327],[274,256],[340,224],[405,220],[481,252],[524,313],[541,398],[555,493],[596,572],[660,637],[742,668],[812,666],[888,626],[945,538],[987,437],[1041,341],[1104,284],[1160,262],[1237,263],[1302,300],[1342,353],[1385,421],[1436,477],[1523,512]],
 pads:[[345,388,0],[167,515],[420,562],[622,240],[729,449,1],[893,303],[1009,676],[1205,440],[1340,612],[1456,338]]},
 {name:'琥珀溪桥',img:'maple',waves:9,cash:290,hero:.53,pace:1.19,detail:'守住横跨枫溪的木桥，提防飞蛾突袭。',
 route:[[-44,317],[56,322],[137,358],[180,426],[203,500],[238,573],[301,627],[388,654],[468,643],[530,608],[582,533],[624,439],[677,365],[747,320],[830,310],[913,326],[984,382],[1021,442],[1063,538],[1106,599],[1186,642],[1264,660],[1354,639],[1416,579],[1453,488],[1496,399],[1553,351]],
 pads:[[131,603],[327,273],[380,475,0],[549,335],[660,663],[629,209],[989,641],[1092,260],[1206,481,1],[1379,345],[1537,587]]},
 {name:'月铃幽境',img:'moon',waves:10,cash:315,hero:.54,pace:1.42,detail:'夜幕降临，击退从古树洞口涌出的菇王大军。',
 route:[[98,560],[151,565],[213,543],[241,493],[230,411],[232,348],[266,288],[320,241],[386,209],[465,184],[549,177],[638,192],[718,225],[772,277],[792,339],[781,397],[757,459],[758,506],[785,568],[851,616],[928,662],[1016,693],[1129,709],[1240,696],[1339,662],[1406,608],[1434,545],[1429,453],[1440,405],[1485,350],[1545,322]],
 pads:[[293,687],[375,433,0],[507,317],[627,491],[896,250],[942,484,1],[867,748],[1155,566],[1257,395],[1515,625]]}
];
function routeFor(coords){
 const pts=[],scale=W/1672;
 const get=i=>coords[clamp(i,0,coords.length-1)];
 let length=0;
 for(let i=0;i<coords.length-1;i++){
  const a=get(i-1),b=get(i),c=get(i+1),d=get(i+2);
  for(let t=0;t<=(i===coords.length-2?16:15);t++){
   const z=t/16;
   const v=k=>.5*scale*(2*b[k]+(c[k]-a[k])*z+(2*a[k]-5*b[k]+4*c[k]-d[k])*z*z+(3*b[k]-a[k]-3*c[k]+d[k])*z*z*z);
   const p={x:v(0),y:v(1)};
   if(pts.length)length+=dist(pts[pts.length-1],p);
   p.s=length;pts.push(p)
  }
 }
 const at=(s,lane=0)=>{
  let a=0,b=pts.length-1;s=clamp(s,0,length);
  while(b-a>1){const m=(a+b)>>1;if(pts[m].s<=s)a=m;else b=m}
  const p=pts[a],q=pts[b],len=q.s-p.s||1,x=(q.x-p.x)/len,y=(q.y-p.y)/len;
  return {x:p.x+(s-p.s)*x-lane*y,y:p.y+(s-p.s)*y+lane*x,dir:x<0?-1:1,s}
 };
 const near=(p)=>{let min=Infinity,res;for(const q of pts){const d=(p.x-q.x)**2+(p.y-q.y)**2;if(d<min){min=d;res=q}}return {...res}};
 return {pts,length,at,near};
}
// Packs: unit short code and number. Easier openings, distinct middle and final pushes.
const CODE={s:'shroom',r:'runner',t:'shell',f:'moth',m:'mage',b:'brute',k:'king'};
const PACKS=[
 ['s9','s6 r5','t3 s9 r3','s6 f7 r5','t4 s6 m2 t3','b2 r8 f6','m2 t5 s6 b2 r6','s7 t3 k1 m2 r6'],
 ['r4 s7','t3 r5 s5','f7 r4 s6','s8 m2 b1 r6','t6 m3 f6','r10 b2 s8','f10 m3 t6 r6','b3 r9 t5 f6','m2 b2 k1 t5 f6 s8'],
 ['s5 r6','t4 s5 f4','r8 m2 s8','b1 t4 f8','s9 m3 b2 r7','f9 t6 m2 f6','b3 s8 m3 r8','r12 f9 t7','m4 b4 r8 s10','t5 b2 k1 m3 s8 f9 r6']
];
function waveFor(level,index){
 const main=PACKS[level];
 const packs=(main[index]||(['r12 t7 r8 f8','f12 b4 m4 s12','m3 s10 k1 b3 f10'][index%3])).split(' ');
 const list=[];let t=0;
 packs.forEach(p=>{
  const kind=CODE[p[0]],cnt=+p.slice(1);
  for(let j=0;j<cnt;j++){
   list.push({kind,t});
   t+=({shroom:.69,runner:.55,shell:1.1,brute:1.65,mage:1.17,moth:.73,king:1.6}[kind])*(index===0?1.28:Math.max(.64,1-.015*index-.03*level));
  }
  t+=.85;
 });
 return list;
}
const towards=(p,q,len)=>{
 const d=dist(p,q)||.001;
 if(Math.abs(q.x-p.x)>1)p.dir=q.x>p.x?1:-1;
 p.x+=(q.x-p.x)*Math.min(1,len/d);p.y+=(q.y-p.y)*Math.min(1,len/d);p.moving=d>1;
 return d<=len+1;
};
class Battle{
 constructor(level=0,emit=()=>{},mode=0){
  this.level=level;this.emit=emit;this.mode=mode;this.stage=STAGES[level];this.path=routeFor(this.stage.route);
  this.cash=this.stage.cash;this.life=20;this.wave=0;this.total=this.stage.waves;this.t=0;this.clock=0;
  this.units=[];this.creeps=[];this.shots=[];this.areas=[];this.pads=[];this.queue=[];this.next=null;
  this.dead=0;this.id=0;this.cd=[0,0,0];this.perks=new Set();this.rewarded=new Set();this.status='ready';this.endless=false;
  this.hero=this.ally(null,0,this.path.at(this.stage.hero*this.path.length),'hero');
  for(const [x,y,a] of this.stage.pads){
   let pad={x:x*W/1672,y:y*W/1672,kind:null,lv:0,delay:0,kick:0,spent:0,aim:-2,priority:0};
   this.pads.push(pad);if(a!==undefined)this.build(pad,TYPES[a],true);
  }
 }
 effect(type,at,o={}){this.emit(type,{x:at?.x||0,y:at?.y||0,...o})}
 ally(pad,slot,home,kind='guard',life=0){
  let a={id:++this.id,pad,slot,home,kind,life,dir:-1,target:null,delay:0,respawn:0,hit:0,swing:0,moving:false,level:1,
    x:(pad||home).x,y:(pad||home).y};
  this.stats(a,true);this.units.push(a);return a;
 }
 stats(a,heal=false){
  let k=a.kind==='hero',lv=a.pad?a.pad.lv:1;
  let hp=(k?300+a.level*38:a.life?124:[101,158,220][lv-1])*(this.perks.has(1)?1.55:1);
  a.atk=k?(26+a.level*5)*(this.perks.has(5)?2:1):a.life?15:TOWERS.barracks.damage[lv-1];
  a.cool=k?.68:a.life?.83:TOWERS.barracks.delay[lv-1];
  a.hp=heal?hp:Math.min(hp,(a.hp||0)+Math.max(0,hp-(a.max||0)));a.max=hp;
 }
 range(p){return TOWERS[p.kind].range[p.lv-1]*(this.perks.has(0)?1.18:1)}
 build(p,kind,free=false){
  if(p.kind||!TOWERS[kind])return false;
  let cost=TOWERS[kind].cost[0];
  if(!free&&this.cash<cost)return false;
  if(!free)this.cash-=cost;
  Object.assign(p,{kind,lv:1,spent:cost,delay:0,kick:0,rally:this.path.near(p),born:free?-1:this.t});
  if(kind==='barracks'){this.maintain(p);if(free)for(let a of this.units.filter(x=>x.pad===p)){a.x=a.home.x;a.y=a.home.y}}
  if(!free)this.effect('build',p);return true;
 }
 upgrade(p){
  if(!p.kind||p.lv>=3)return false;
  let c=TOWERS[p.kind].cost[p.lv];if(this.cash<c)return false;
  this.cash-=c;p.lv++;p.spent+=c;p.born=this.t;
  if(p.kind==='barracks')this.maintain(p);
  this.effect('upgrade',p);return true;
 }
 refund(p){return Math.floor(.7*p.spent)}
 sell(p){
  if(!p.kind)return;
  this.cash+=this.refund(p);for(let a of this.units)if(a.pad===p)this.release(a);
  this.units=this.units.filter(a=>a.pad!==p);Object.assign(p,{kind:null,lv:0,spent:0,priority:0});
  this.effect('sell',p);
 }
 maintain(p){
  const a=this.units.filter(u=>u.pad===p);
  for(let i=0;i<(p.lv===1?2:3);i++){
   const home=this.path.at(p.rally.s+(i===2?29:i===1?5:-12),i===2?0:i?13:-12);
   if(a[i]){this.release(a[i]);a[i].home=home;this.stats(a[i])}
   else this.ally(p,i,home)
  }
 }
 rally(p,q){
  const home=this.path.near(q);if(dist(p,home)>this.range(p)+3||dist(home,q)>68)return false;
  p.rally=home;this.maintain(p);this.effect('flag',home);return true;
 }
 moveHero(q){
  const a=this.hero;if(a.respawn>0)return false;
  this.release(a);a.home={x:clamp(q.x,34,1246),y:clamp(q.y,88,612)};a.relocate=true;
  this.effect('flag',a.home);return true
 }
 release(a){if(a.target?.block===a)a.target.block=null;a.target=null}
 get early(){return this.next!==null?Math.ceil(this.next*1.7):0}
 get canStart(){return this.status==='ready'||this.status==='play'&&this.next!==null}
 start(){
  if(!this.canStart)return false;
  if(this.early){this.cash+=this.early;this.effect('extra',null,{value:this.early})}
  this.queue=waveFor(this.level,this.wave);this.waveSize=this.queue.length;this.wave++;this.clock=0;this.next=null;this.status='play';
  this.effect('wave',null,{n:this.wave});return true
 }
 spawn(kind){
  const base=BESTIARY[kind],scale=this.stage.pace*(1+.079*(this.wave-1))*Math.pow(1.21,Math.max(0,this.wave-this.total))*(this.mode?1.36:1);
  const hp=Math.round(base.hp*scale);
  const id=++this.id,lane=kind==='king'?0:Math.sin(id*42)*12;
  this.creeps.push({...this.path.at(0,lane),lane,kind,base,hp,max:hp,id,s:0,block:null,hit:0,swing:0,frozen:0,slow:0,delay:.3,spell:2.6,moving:true});
  if(kind==='king')this.effect('boss',this.path.at(0));
 }
 cooldown(i){return SKILLS[i].cd*(this.perks.has(4)?.7:1)}
 cast(i,q){
  if(this.status!=='play'||this.cd[i]>0)return false;
  const r=SKILLS[i].r;this.cd[i]=this.cooldown(i);
  if(i===0){
   this.areas.push({...q,r,duration:3.55,life:3.55,wait:.45,pulse:0,skill:true});
   this.effect('fire',q,{r})
  }else if(i===1){
   for(let e of this.creeps)if(dist(q,e)<r){e.frozen=e.kind==='king'?2:4;e.slow=6;this.harm(e,28+8*this.wave,'true')}
   this.effect('freeze',q,{r});
  }else{
   const a=this.path.near(q);
   for(let j=0;j<3;j++)this.ally(null,j,this.path.at(a.s+25*(j-1),j===1?-12:8),'guard',14);
   this.effect('rally',a);
  }return true;
 }
 choose(i){
  if(this.status!=='boon'||!this.choices.includes(i))return false;
  this.perks.add(i);if(i===2)this.cash+=145;
  if(i===4)this.cd=this.cd.map(v=>v*.7);
  if(i===5)this.hero.respawn=0;
  for(let a of this.units)this.stats(a,i===5&&a.kind==='hero');
  this.status='play';this.next=10;this.effect('star',this.hero);return true;
 }
 harm(e,dmg,school='physical'){
  if(e.hp<=0)return;
  if(school==='physical')dmg*=1-(e.base.armor||0);
  if(school==='magic')dmg*=1-(e.base.resist||0);
  e.hp-=dmg;e.hit=.12;
  if(e.hp<=0){
   if(e.block)this.release(e.block);
   let gold=e.base.pay+(this.perks.has(2)?2:0);this.cash+=gold;this.dead++;
   this.effect('enemy',e,{gold,kind:e.kind});
   if(this.dead%18===0&&this.hero.level<6){this.hero.level++;this.stats(this.hero,true);this.effect('level',this.hero)}
  }
 }
 guard(a,dt){
  a.moving=false;a.hit=Math.max(0,a.hit-dt);a.swing=Math.max(0,a.swing-dt*3.5);a.delay-=dt;
  const hero=a.kind==='hero';
  if(a.expired)return;
  if(a.life>0){a.life-=dt;if(a.life<=0){this.release(a);a.expired=true;return}}
  if(a.respawn>0){
   a.respawn=Math.max(0,a.respawn-dt);
   if(a.respawn===0){a.hp=a.max;const p=a.pad||a.home;a.x=p.x;a.y=p.y;this.effect('revive',p)}
   return;
  }
  if(a.target&&(a.target.hp<=0||dist(a.target,a.home)>(hero?140:99)))this.release(a);
  if(!a.relocate&&!a.target){
   let best=null,bestD=1e9;
   for(const e of this.creeps)if(!e.block&&e.hp>0&&!e.base.air&&dist(e,a.home)<(hero?104:73)){
    let d=dist(a,e);if(d<bestD&&d<(hero?140:111)){bestD=d;best=e}
   }
   if(best){a.target=best;best.block=a}
  }
  const e=a.target;
  if(e){
   if(dist(a,e)>28){towards(a,e,(hero?188:113)*dt);return}
   a.dir=e.x>=a.x?1:-1;
   if(a.delay<=0){
    a.swing=1;a.delay=a.cool;this.harm(e,a.atk*(a.pad&&this.perks.has(3)?1.22:1));
    if(hero){for(let n of this.creeps)if(n!==e&&n.hp>0&&!n.base.air&&dist(e,n)<52)this.harm(n,a.atk*.42)}
    this.effect('slash',e,{hero})
   }
  }else{
   a.hp=Math.min(a.max,a.hp+dt*a.max*(a.pad?.lv===3?.14:.06));
   if(towards(a,a.home,(hero?202:106)*dt)){a.relocate=false;a.moving=false;a.dir=-1}
  }
 }
 creep(e,dt){
  if(e.hp<=0)return;
  e.hit=Math.max(0,e.hit-dt);e.swing=Math.max(0,e.swing-3*dt);e.frozen=Math.max(0,e.frozen-dt);e.slow=Math.max(0,e.slow-dt);
  e.moving=false;if(e.frozen>0)return;
  e.delay-=dt;e.spell-=dt;
  if(e.kind==='mage'&&e.spell<=0){
   e.spell=4;for(let n of this.creeps)if(n.hp>0&&n.hp<n.max&&dist(e,n)<112){n.hp=Math.min(n.max,n.hp+Math.min(56,n.max*.21));this.effect('heal',n)}
  }
  const a=e.block;
  if(a&&dist(a,e)<=32){
   e.dir=a.x>=e.x?1:-1;
   if(e.delay<=0){
    e.delay=e.kind==='king'?1.46:1.13;e.swing=1;
    for(const u of this.units)if(u===a||e.kind==='king'&&dist(e,u)<78&&u.hp>0){
     u.hp-=e.base.hit*(u.pad?.lv===3?.72:1)*(this.mode?1.14:1);u.hit=.13;
     if(u.hp<=0){this.release(u);u.hp=0;if(u.life)u.expired=true;else u.respawn=u===this.hero?9:6;this.effect('fall',u)}
    }
    if(e.kind==='king')this.effect('smash',e)
   }
  }else{
   e.s+=dt*e.base.v*(e.slow>0?.56:1)*(this.mode?1.08:1);
   Object.assign(e,this.path.at(e.s,e.lane));e.moving=true;
   if(e.s>=this.path.length){
    e.hp=0;if(e.block)this.release(e.block);this.life=Math.max(0,this.life-e.base.leak);
    this.effect('leak',e,{n:e.base.leak});
   }
  }
 }
 tower(p,dt){
  if(!p.kind||p.kind==='barracks')return;
  p.kick=Math.max(0,p.kick-dt*4);p.delay-=dt;if(p.delay>0)return;
  const d=TOWERS[p.kind],range=this.range(p);
  const targets=this.creeps.filter(e=>e.hp>0&&(!e.base.air||p.kind!=='cannon')&&dist(p,e)<range);
  if(!targets.length){p.delay=.075;return}
  const score=e=>p.priority===1?e.hp:p.priority===2?-dist(p,e):e.s+(p.kind==='arrow'&&e.base.air?3000:p.kind==='magic'&&e.base.armor>.4?245:0);
  targets.sort((a,b)=>score(b)-score(a));
  p.kick=1;p.delay=d.delay[p.lv-1];
  const s={x:p.x,y:p.y-(p.kind==='magic'?67:p.kind==='arrow'?52:44)};
  for(const e of targets.slice(0,p.lv===3&&p.kind==='arrow'?2:1)){
   const duration=Math.max(.14,dist(p,e)/(p.kind==='cannon'?365:p.kind==='magic'?470:620));
   p.aim=Math.atan2(e.y-s.y,e.x-s.x);
   this.shots.push({...s,kind:p.kind,lv:p.lv,e,duration,t:0,power:d.damage[p.lv-1]*(this.perks.has(3)?1.22:1)});
  }
  this.effect(p.kind,s)
 }
 impact(b){
  const {e,lv,power,kind}=b;
  if(kind==='cannon'){
   let r=lv===1?58:73;
   for(let n of this.creeps)if(!n.base.air&&dist(n,e)<r)this.harm(n,power*(n===e?1:.81));
   if(lv===3)this.areas.push({x:e.x,y:e.y,r:r-5,duration:1.8,life:1.8,wait:0,pulse:0});
   this.effect('blast',e,{r})
  }else if(kind==='magic'){
   this.harm(e,power,'magic');if(lv>=2)e.slow=1.05;
   if(lv===3){let n=this.creeps.find(n=>n!==e&&n.hp>0&&dist(n,e)<119);
    if(n){this.harm(n,power*.72,'magic');this.effect('chain',e,{end:{x:n.x,y:n.y}})}
   }
   this.effect('spark',e)
  }else{this.harm(e,power);this.effect('hit',e)}
 }
 step(dt){
  if(!['ready','play'].includes(this.status))return;
  this.t+=dt;
  if(this.status==='ready'){for(let a of this.units)this.guard(a,dt);return}
  this.clock+=dt;
  for(let i=0;i<3;i++)this.cd[i]=Math.max(0,this.cd[i]-dt);
  while(this.queue.length&&this.queue[0].t<=this.clock)this.spawn(this.queue.shift().kind);
  for(let a of this.units)this.guard(a,dt);
  for(let e of this.creeps)this.creep(e,dt);
  for(let p of this.pads)this.tower(p,dt);
  for(let b of this.shots){b.t+=dt;if(b.t>=b.duration)this.impact(b)}
  this.shots=this.shots.filter(b=>b.t<b.duration);
  for(let a of this.areas){
   if(a.wait>0){a.wait-=dt;continue}
   a.pulse-=dt;if(a.pulse<=0){
    const first=a.life===a.duration;a.pulse=.36;
    for(let e of this.creeps)if(dist(e,a)<a.r&&(a.skill||!e.base.air))this.harm(e,a.skill?(first?190+this.wave*14:17):14,'true');
    if(a.skill&&first)this.effect('blast',a,{r:a.r,big:true});
   }
   a.life-=dt
  }
  this.areas=this.areas.filter(a=>a.life>0);this.units=this.units.filter(a=>!a.expired);this.creeps=this.creeps.filter(e=>e.hp>0);
  if(this.life<=0){this.status='lost';this.effect('lose');return}
  if(!this.queue.length){
   if(!this.creeps.length){
    if(!this.rewarded.has(this.wave)){
     this.rewarded.add(this.wave);this.cash+=22;
     if(this.wave===this.total&&!this.endless){this.status='won';this.effect('win');return}
     if(this.wave===3||this.wave===6){
      this.status='boon';this.choices=this.wave===3?[0,1,2]:[3,4,5];this.effect('star',this.hero);return;
     }
     this.effect('clear',null,{value:22})
    }
    if(this.next===null)this.next=10;
    this.next-=dt;if(this.next<=0){this.next=0;this.start()}
   }
  }
 }
 get stars(){return this.life===20?3:this.life>=12?2:1}
 survive(){if(this.status==='won'){this.endless=true;this.status='play';this.next=10;this.cash+=120;this.start()}}
}

