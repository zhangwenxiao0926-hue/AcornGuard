'use strict';
let popup=null;
const inside=(m,x,y,w,h)=>m.x>=x&&m.x<=x+w&&m.y>=y&&m.y<=y+h;
function zone(x,y,w,h,fn,id,tip){
 const z={x,y,w,h,fn,id,tip};buttons.push(z);
 return inside(mouse,x,y,w,h)
}
function findButton(m){for(let i=buttons.length-1;i>=0;i--){let z=buttons[i];if(inside(m,z.x,z.y,z.w,z.h))return z}}
function button(x,y,w,h,txt,fn,style=green,size=20){
 const hot=zone(x-w/2,y-h/2,w,h,fn,txt);
 y-=hot?2:0;frame(x-w/2,y-h/2,w,h,15,style,hot);label(txt,x,y,size,light,style===green?'#254a16':ink,3.6)
}
function badge(x,y,txt){
 rect(x-12,y-11,24,22,6,'#362218','#e1b16c',1.9);label(txt,x,y,15,light,null)
}
function pill(txt,x,y,w,color=light,size=17){
 rect(x-w/2,y-19,w,38,18,'#241813eb','#2b1e15',3.8);rect(x-w/2+1,y-18,w-2,36,17,null,'#ffcc7eae',1.5);
 label(txt,x,y,size,color,null)
}
function medal(x,y,r,txt,fn,tip){
 let hot=zone(x-r,y-r,r*2,r*2,fn,txt,tip);
 local(x,y-(hot?2:0),()=>{
  round(0,0,r,wood,hot);
  if(txt==='pause'){for(let s of [-1,1])rect(s*6-3.5,-10,7,20,2,light,'#422415',1.7)}
  else if(txt==='audio'){
   path([[-12,-5],[-7,-5],[1,-12],[1,12],[-7,5],[-12,5]],light,ink,1.7);
   if(sound.enabled)for(let rad of [7,12]){c.beginPath();c.arc(-1,0,rad,-.87,.87);paint(null,light,2.6)}
   else{line([[5,-5],[13,4]],'#ffc389',3);line([[5,4],[13,-5]],'#ffc389',3)}
  }else if(txt==='book'){
   for(let s of [-1,1])local(0,0,()=>{
    path([[0,10],[6,7],[13,7],[13,-9],[5,-9],[0,-6]],light,ink,1.7);line([[3,-3],[7,-5],[10,-5]],'#b6793c',1.3);line([[3,1],[7,-1],[10,-1]],'#b6793c',1.3)
   },s,1)
  }else label(txt,0,-1,txt==='×'?29:21)
 })
}
function topHud(){
 frame(18,17,323,48,17);rivet(29,41);rivet(330,41);
 for(let x of [119,220]){line([[x,28],[x,54]],'#36180d',2);line([[x+2,29],[x+2,53]],'#d38b4a',1)}
 heart(53,41,17);label(game.life,89,41,23,'#fff5de');
 coin(143,41,16);label(game.cash,185,41,game.cash>999?19:22,gold);
 swords(245,41,18);label(game.wave+' / '+(game.endless?'∞':game.total),292,41,19);
 // A hanging carved sign doubles as the stage switcher.
 const hot=zone(531,6,218,56,()=>openPanel('map'),'map','选择关卡和难度');
 for(let s of [-1,1]){
  let x=640+78*s;
  line([[x,-2],[x,27]],ink,9);line([[x,-2],[x,27]],'#b77c3e',5);
  for(let y=2;y<13;y+=5)line([[x-2,y],[x+2,y+2]],'#ffe099',2)
 }
 frame(536,12,208,48,16,teal,hot);
 for(let s of [-1,1])local(640+99*s,37,()=>{
  for(let a of [-.6,.22])local(1,0,()=>{
   path([[0,0],[5,-8],[15,-10],[28,-7],[22,2],[10,6]],grad(-8,16,'#dafe49','#69ac1e','#317520'),ink,2);
   line([[4,0],[17,-4]],'#52862b',1.7)
  },1,1,a);
  rivet(-3,0)
 },s,1);
 label((game.mode?'精英 ':'')+game.stage.name,631,36,game.mode?19:22);
 path([[702,33],[716,33],[709,41]],gold,ink,2);
 medal(1052,41,25,'book',()=>openPanel('guide'),'打开守林手册');
 medal(1117,41,25,'audio',()=>sound.toggle(),sound.enabled?'关闭声音':'开启声音');
 medal(1182,41,25,speed+'×',cycleSpeed,'切换战斗速度');
 medal(1247,41,25,'pause',pause,'暂停游戏  P');
 let boss=game.creeps.find(e=>e.kind==='king');
 if(boss){bar(640,98,241,13,boss.hp/boss.max,'#fa4443');label('赤冠菇王',640,81,16)}
 for(let i of game.perks){
  const n=[...game.perks].indexOf(i),x=42+n*49;
  let over=zone(x-21,78,42,45,()=>say(BOONS[i][1]),'buff'+i,BOONS[i].slice(0,2).join(' · '));
  round(x,100,19,teal,over);boonPic(i,x,100,25)
 }
}
function abilityBar(){
 const hero=game.hero,ax=69,ay=650;
 const isHot=zone(13,593,107,112,selectHero,'heroIcon','赤尾骑士   H   ·   选中后点击地面移动');
 const active=aim?.hero||isHot;
 if(active)glow(ax,ay,72,'#fffb54');
 round(ax,ay,48,teal,active);
 c.save();oval(ax,ay,43,43);c.clip();
 sprite('hero',ax-5,ay+7,98);c.restore();
 if(hero.respawn>0){oval(ax,ay,43,43,'#190f17ac');label(Math.ceil(hero.respawn),ax,ay,28)}
 bar(ax,692,83,10,hero.hp/hero.max);badge(34,612,'H');
 round(103,680,15,green);label(hero.level,103,680,17);
 for(let i=0;i<3;i++){
  const skill=SKILLS[i],x=170+86*i,y=659,dt=game.cd[i],on=aim?.i===i;
  let hot=zone(x-37,y-37,74,74,()=>selectSkill(i),'skill'+i,skill.name+'  ·  '+skill.desc+'  /  '+Math.round(game.cooldown(i))+' 秒');
  local(x,y-(on||hot?5:0),()=>{
   if(on)glow(0,0,63,'#fffa85');
   frame(-35,-35,70,70,16,[['#bc2913','#552218','#310f09'],['#1469a7','#263871','#1c1745'],['#78ad32','#46762c','#1e451e']][i],on||hot);
   sprite(['fire','freeze','guard'][i],0,0,i===2?58:55);
   if(dt>.01){
    c.save();rect(-31,-31,62,62,12);c.clip();c.beginPath();c.moveTo(0,0);c.arc(0,0,50,-PI/2,-PI/2+TAU*dt/game.cooldown(i));c.closePath();paint('#100e1cd9');c.restore();
    label(Math.ceil(dt),0,0,26)
   }
   badge(-27,-28,skill.key)
  })
 }
}
function startButton(){
 const can=game.canStart,x=1141,y=653;
 if(can){
  let upcoming=waveFor(game.level,game.wave);
  let heads=[...new Set(upcoming.map(a=>a.kind))],d=heads.map(k=>BESTIARY[k].name+'×'+upcoming.filter(a=>a.kind===k).length);
  const hot=zone(1020,603,240,101,startWave,'start','下波   '+d.join('   '));
  let time=game.next!==null;
  local(x,y-(hot?3:0),()=>{
   frame(-90,-32,201,68,22,amber,hot);
   frame(-80,-28,186,57,18,['#ffc843','#fa9220','#e26412'],hot);
   label(time?'提前迎战':'开始迎战',27,time?-9:1,26,'#fffada','#8e340e',4.5);
   if(time)label(Math.ceil(game.next)+' 秒   +'+game.early+' 金',26,18,15,'#fff688','#833110',3);
   local(-80,0,()=>{round(0,0,43,red,hot);sprite('horn',0,-3,74)},1,1,.055*sin(clock*4));
   if(hot||sin(clock*3)>.45)shine(-49,-32,6+sin(clock*6)*2,'#fffdda')
  })
 }else{
  const remaining=game.queue.length+game.creeps.length;
  frame(1058,630,200,56,18);
  sprite('shroom',1083,650,38);
  label('剩余敌人   '+remaining,1174,648,17);
  bar(1158,672,163,9,1-remaining/game.waveSize,'#fdaa37')
 }
}
function padActions(){
 const p=selected;if(!p)return;
 const x=clamp(p.x,149,1131),y=clamp(p.y-(p.kind?32:0),186,503);
 // Place controls around the selected lot, with the lower corners kept clear of abilities.
 if(!p.kind){
  oval(x,y,106,96,'#211c17ba','#291914',6);
  oval(x,y,104,94,null,'#ffc164',2.8);
  for(let i=0;i<4;i++){
   const kind=TYPES[i],d=TOWERS[kind],cost=d.cost[0],available=game.cash>=cost;
   const xx=x+(i%2?67:-67),yy=y+(i>1?59:-59);
   const hot=zone(xx-54,yy-52,108,107,()=>{
    if(game.build(p,kind)){selected=null;notice=null}else fail('还差 '+(cost-game.cash)+' 金币')
   },{towerKind:kind},d.name+'   '+d.role+'   ·   '+d.desc[0]);
   local(xx,yy-(hot?2:0),()=>{
    frame(-51,-49,102,99,18,wood,hot);
    rect(-45,-43,90,59,12,grad(-43,58,'#42231b',d.color),ink,2);
    sprite(kind+1,0,-21,65);
    label(d.name,0,15,16);
    coin(-19,35,9.5);label(cost,9,35,17,available?gold:'#ff9183')
   })
  }
 }else{
  const d=TOWERS[p.kind],k=p.lv,cost=d.cost[k],available=cost<=game.cash;
  const hot=zone(x-89,y-121,178,63,()=>{
   if(p.lv===3){say('已满级  ·  '+d.desc[2]);return}
   if(!game.upgrade(p))fail('还差 '+(cost-game.cash)+' 金币')
   else{selected=null;notice=null}
  },'upgrade',k===3?d.desc[2]:'下一级   ·   '+d.desc[k]);
  frame(x-90,y-124,180,61,16,k<3&&available?green:wood,hot);
  label(d.name+'   Lv.'+k,x,y-106,17);
  if(k===3)label('已达满级',x,y-81,16,gold);
  else{label('升级',x-36,y-81,17);coin(x+1,y-81,10);label(cost,x+32,y-81,17,available?gold:'#ff9582')}
  button(x-63,y+66,114,48,'出售 +'+game.refund(p),()=>{
   let n=game.refund(p);game.sell(p);selected=null;say('回收了 '+n+' 金币',gold)
  },red,16);
  let barracks=p.kind==='barracks';
  button(x+63,y+66,114,48,barracks?'调整驻点':['智能选敌','血量优先','最近优先'][p.priority],()=>{
   if(barracks){aim={pad:p};selected=null}
   else{p.priority=(p.priority+1)%3;sound.play('select');say(['智能选择目标','优先攻击血量最高的敌人','优先攻击最近的敌人'][p.priority])}
  },teal,16)
 }
 if(!p.kind)medal(x,y,21,'×',cancel,'收起');
}
function towerInfo(p,b){
 const type=p.kind||b?.id?.towerKind;
 if(!type)return;
 const d=TOWERS[type],up=b?.id==='upgrade'&&p.lv<3;
 const index=up?p.lv:Math.max(0,p.lv-1),dmg=Math.round(d.damage[index]*(game.perks.has(3)?1.22:1));
 const radius=Math.round(d.range[index]*(game.perks.has(0)?1.18:1));
 const stats=type==='barracks'?((index?3:2)+' 名守军    攻击 '+dmg+'    驻防范围 '+radius):('攻击 '+dmg+'    间隔 '+d.delay[index]+' 秒    射程 '+radius);
 rect(418,625,534,68,18,'#241813f2','#2b1e15',3.8);rect(419,626,532,66,17,null,'#ffcc7eae',1.5);
 label((up?'升级后  ·  ':'')+d.name+'     '+stats,685,646,17,gold,null);
 label(d.role+'    '+d.desc[index],685,674,16,light,null)
}
function tips(){
 const btn=findButton(mouse);
 let info=selected&&(btn?.id==='upgrade'||btn?.id?.towerKind||!btn?.tip);
 if(info)towerInfo(selected,btn);
 else if(btn?.tip&&!aim){
  const top=btn.y<135,bot=btn.y>575;
  if(top||bot){
   let text=btn.tip,w=Math.max(128,text.length*16+30),x=clamp(btn.x+btn.w/2,w/2+13,W-w/2-13);
   pill(text,x,top?btn.y+btn.h+29:btn.y-31,w,light,15)
  }else if(selected)pill(btn.tip,680,662,Math.min(542,Math.max(310,btn.tip.length*16+38)),light,16)
 }
 if(aim){
  const str=aim.hero?'选择英雄的移动位置':aim.pad?'在圈内的道路上设置驻点':SKILLS[aim.i].name+'   ·   点击地图施放';
  pill(str,644,660,328,gold);medal(836,660,21,'×',cancel)
 }else if(!btn?.tip){
  if(!selected&&game.status==='ready'){
   pill('点击 ＋ 建塔，吹响号角迎敌',649,663,294,light,17)
  }else if(game.next!==null&&!selected){
   const ls=waveFor(game.level,game.wave),heads=[...new Set(ls.map(e=>e.kind))];
   const w=105+heads.length*64;
   pill('',644,658,w);label('下一波',644-w/2+46,658,16);
   heads.forEach((k,j)=>{let x=644-w/2+107+64*j;sprite(k,x,655,33);label('×'+ls.filter(e=>e.kind===k).length,x+28,658,14,gold)})
  }
 }
 if(notice&&notice.end>clock){
  const {text,color,end}=notice;
  alpha((end-clock)*4,()=>pill(text,640,game.creeps.some(e=>e.kind==='king')?137:96,Math.max(178,text.length*18+34),color,17))
 }
}
function renderHUD(){
 if(!aim){
  if(!selected)zone(game.hero.x-31,game.hero.y-67,62,72,selectHero,game.hero);
  for(let p of game.pads)zone(p.x-(p.kind?41:38),p.y-(p.kind?87:23),p.kind?82:76,p.kind?104:48,()=>{
   selected=p===selected?null:p;sound.play('select');notice=null
  },p)
 }
 topHud();abilityBar();startButton();
 if(selected)padActions();
 if(!locked())tips()
}

