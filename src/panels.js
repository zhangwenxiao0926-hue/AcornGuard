'use strict';
function box(title,w,h,close=true){
 const x=640-w/2,y=360-h/2;
 frame(x,y,w,h,30,wood);
 rect(x+13,y+13,w-26,h-26,22,grad(y,h,'#2b4a3f','#152e2d'),'#361c12',4);
 rect(x+16,y+16,w-32,h-32,20,null,'#b1be703f',1.8);
 for(let a of [x+23,x+w-23])for(let b of [y+23,y+h-23])rivet(a,b);
 frame(495,y-16,290,65,23,teal);
 label(title,640,y+16,28,light,'#153a31',4);
 star(524,y+15,13);star(756,y+15,13);
 if(close)medal(x+w-16,y+13,24,'×',back)
}
function stagePanel(){
 box('战役地图',992,498);
 for(let i=0;i<2;i++)button(565+i*150,202,139,46,i?'精英模式':'普通模式',()=>pendingMode=i,pendingMode===i?green:wood,18);
 STAGES.forEach((s,i)=>{
  const x=335+i*305,y=371,record=records[i+'_'+pendingMode];
  const hot=zone(x-144,252,288,244,()=>{if(game.status==='play'&&game.wave>0){overlay='confirm';popup=i}else reset(i,pendingMode)},s.name);
  local(x,y-(hot?4:0),()=>{
   frame(-143,-119,286,242,17,wood,hot);
   c.save();rect(-136,-112,272,153,11);c.clip();c.drawImage(art[s.img],-136,-112,272,153);c.restore();
   rect(-136,-112,272,153,11,null,ink,2);
   sprite('castle',101,-26,74);
   frame(-127,-101,69,33,10,teal);label(s.waves+' 波',-92,-84,15);
   label('0'+(i+1)+'    '+s.name,0,65,21);
   for(let k=0;k<3;k++)star(-35+k*35,98,k===1?16:14,k<(record?.stars||0))
  })
 });
 const h=STAGES.findIndex(s=>s.name===findButton(mouse)?.id),rc=records[h+'_'+pendingMode];
 label(h>=0?STAGES[h].detail+(rc?.max?'    最佳 '+rc.max+' 波':''):pendingMode?'敌军生命、速度和攻击力提升':'点击一张地图开始挑战，满血通关可得三颗星',640,553,18,light,null)
}
function guidePanel(){
 box('守林手册',990,592);
 if(!popup)popup=0;
 button(563,149,142,44,'战斗操作',()=>popup=0,popup===0?green:wood,18);
 button(717,149,142,44,'敌军图鉴',()=>popup=1,popup===1?green:wood,18);
 if(popup===1){
  Object.keys(BESTIARY).forEach((k,i)=>{
   let x=i<4?218:666,y=231+(i%4)*105;
   const d=BESTIARY[k];
   sprite(k,x,y,60);label(d.name,x+52,y-14,18,gold,null,0,'left');
   label(d.desc,x+52,y+16,15,light,null,0,'left',600)
  });
  label('守住最后一波，解锁无尽挑战',850,549,17,mint,null)
 }else{
  TYPES.forEach((k,i)=>{
   const t=TOWERS[k],x=297+i*229;
   sprite(k+3,x,236,94);label(t.name,x,300,19,gold,null);
   label(t.role,x,327,16,light,null)
  });
  line([[203,350],[1077,350]],'#ffda7f47');
  const rows=[
   ['守住树堡','点击 ＋ 建塔，再次点击可升级、出售或切换选敌策略。每座塔最多升到三级。'],
   ['调兵遣将','点击狐狸头像或按 H，再点地面移动英雄。选中兵营可以调整卫兵驻点。'],
   ['主动技能','按 Q 召唤火雨，W 冻结敌军，E 派出援军。选中后点击目标，右键取消。'],
   ['战术选择','第 3、6 波结束时各选一次强化。空格键开战，提前呼叫下一波可多得金币。'],
   ['战斗节奏','按 P 暂停，按 F 切换倍速，Esc 返回。点击上方的关卡名可以切换地图。']
  ];
  rows.forEach(([key,txt],i)=>{
   label(key,255,386+i*49,18,gold,null);
   label(txt,324,386+i*49,17,light,null,0,'left',600)
  })
 }
}
function pausePanel(){
 box('战斗暂停',468,452);
 label(game.stage.name+'    ·    '+(game.mode?'精英':'普通')+'    ·    第 '+game.wave+' 波',640,222,18,gold,null);
 button(640,290,294,59,'继续游戏',back);
 button(640,366,294,54,'重新挑战',()=>{overlay='restart'},wood);
 button(640,437,294,54,'战役地图',()=>openPanel('map'),wood);
 button(640,508,294,54,'守林手册',()=>openPanel('guide'),wood)
}
function confirmPanel(){
 const restart=overlay==='restart';
 box(restart?'重新挑战':'切换关卡',520,264);
 label('当前战斗进度将会清空，确定继续吗？',640,350,19,light,null);
 button(555,421,140,52,'返回',back,wood);
 button(725,421,140,52,'确定',()=>restart?reset(game.level,game.mode):reset(popup,pendingMode))
}
function boonPic(i,x,y,h){
 let id=BOONS[i][2];if(id==='arrow')id+='2';
 if(id==='coin')coin(x,y,h*.4);else sprite(id,x,y,h)
}
function boonPanel(){
 box('森林的馈赠',864,411,false);
 label('第 '+game.wave+' 波防守成功   ·   选择一项强化，持续到本局结束',640,249,18,light,null);
 game.choices.forEach((id,i)=>{
  let x=380+i*260,y=393;
  const hot=zone(x-121,y-105,242,224,()=>{game.choose(id);say('获得强化  ·  '+BOONS[id][0],gold)},'boon'+i);
  local(x,y-(hot?5:0),()=>{
   frame(-120,-105,240,224,22,hot?teal:wood,hot);
   glow(0,-35,66,'#ffbd3966');boonPic(id,0,-42,91);
   label(BOONS[id][0],0,28,24,gold);label(BOONS[id][1],0,75,16,light,null)
  })
 })
}
function resultPanel(){
 const won=game.status==='won';
 box(won?'树堡守住了！':game.endless?'无尽挑战结束':'防线失守',600,474,false);
 if(won){
  for(let j=0;j<3;j++)star(640+(j-1)*89,246+(j===1?-12:5),j===1?51:39,game.stars>j);
  label('剩余生命  '+game.life+' / 20      击败  '+game.dead+' 名敌军',640,331,19,light,null)
 }else{
  sprite(game.endless?'hero':'king',640,235,103);
  label('守住 '+(game.wave-1)+' 波   ·   击败 '+game.dead+' 名敌军',640,311,20,gold,null);
  label(game.endless?'每一波敌军都会变得更强。':'试试用兵营截住敌人，配合炮台和法塔集中攻击。',640,350,16,light,null)
 }
 if(won){
  button(640,403,306,58,game.level===2?'挑战精英难度':'前往下一关',()=>reset((game.level+1)%3,game.level===2?1:game.mode));
  button(513,489,229,56,'无尽挑战',()=>game.survive(),amber);
  button(765,489,229,56,'战役地图',()=>openPanel('map'),wood)
 }else{
  button(640,414,305,55,'再试一次',()=>reset(game.level,game.mode));
  button(640,492,305,55,'战役地图',()=>openPanel('map'),wood)
 }
}
function renderPanel(){
 const type=overlay||game.status;
 if(type==='play'||type==='ready')return;
 buttons=[];rect(0,0,W,H,0,'#0d1919a8');
 if(type==='map')stagePanel();
 else if(type==='guide')guidePanel();
 else if(type==='pause')pausePanel();
 else if(type==='confirm'||type==='restart')confirmPanel();
 else if(type==='boon')boonPanel();
 else resultPanel()
}

