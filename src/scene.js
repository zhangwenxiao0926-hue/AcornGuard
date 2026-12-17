'use strict';
let fx=[],notice=null,shaking=0,records={};
const sound=window.ForestSound;
try{records=JSON.parse(localStorage.getItem('acorn.guard.v1'))||{}}catch{}
function remember(){
 const k=game.level+'_'+game.mode,prev=records[k]||{};
 records[k]={stars:Math.max(prev.stars||0,game.endless?0:game.stars),max:Math.max(prev.max||0,game.wave-(game.life===0?1:0))};
 try{localStorage.setItem('acorn.guard.v1',JSON.stringify(records))}catch{}
}
function say(text,color=light,sec=1.6){notice={text,color,end:clock+sec}}
function fail(text){sound.play('error');say(text,'#ffbd9c',1.45)}
function effect(type,p){
 sound.play(type);
 const fxn=(kind,dur,more={})=>fx.push({...p,...more,kind,dur,born:game.t});
 const burst=(color,n=9,r=30)=>{for(let i=0;i<n;i++){
  let a=Math.random()*TAU,l=(.5+Math.random()*.7)*r;
  fxn('dust',.25+Math.random()*.3,{dx:cos(a)*l,dy:sin(a)*l-18,y:p.y-16,color,size:2+Math.random()*3})
 }};
 switch(type){
 case 'wave':say('第 '+p.n+' 波  ·  '+(p.n===game.total?'菇王来袭':game.endless?'无尽挑战':'敌军来袭'),gold);break;
 case 'boss':say('赤冠菇王现身！','#ffb967',2);break;
 case 'clear':say('守住了！   +22 金币',gold);break;
 case 'extra':fxn('word',.95,{x:160,y:110,txt:'+'+p.value,color:gold});break;
 case 'enemy':fxn('word',.83,{txt:'+'+p.gold,color:gold,y:p.y-38});burst('#ffebb4',6,26);break;
 case 'heal':fxn('word',.6,{txt:'✚',color:mint,y:p.y-42});burst('#adff77',4);break;
 case 'spark':burst('#e8adff',11);break;
 case 'slash':case 'hit':burst('#fff8cc',type==='hit'?3:6,18);break;
 case 'flag':fxn('flag',1.1);break;
 case 'chain':fxn('chain',.24);break;
 case 'level':fxn('word',1.2,{txt:'英雄升级！',color:gold,y:p.y-81});burst('#fff89f',18,68);break;
 case 'revive':case 'build':case 'upgrade':case 'sell':case 'rally':
  burst(type==='rally'?'#92ecfc':'#ffec63',20,60);fxn('ring',.47,{r:60,color:'#ffef89'});break;
 case 'freeze':burst('#cdfeff',38,p.r);fxn('ring',.6,{color:'#96efff'});break;
 case 'blast':case 'smash':
  if(type==='smash'||p.big)shaking=.22;
  if(type==='blast')sound.play('hit');
  burst('#ffbf26',18,p.r||75);fxn('blast',.45,{r:p.r||76});break;
 case 'leak':
  shaking=.18;fxn('word',1.05,{txt:'−'+p.n,color:'#ff5751',y:p.y-95});break;
 case 'fall':burst('#f4ded1');break;
 case 'win':case 'lose':
  if(type==='win'||game.endless)remember();
  selected=aim=null;break;
 }
}
function drawEffects(){
 for(const e of fx){
  const t=(game.t-e.born)/e.dur,k=1-t,{x,y}=e;
  if(t>=1)continue;
  alpha(Math.min(1,k*2),()=>{
   switch(e.kind){
    case 'word':label(e.txt,x,y-33*t,19,e.color,ink,4);break;
    case 'dust':shine(x+e.dx*t,y+e.dy*t+t*t*26,e.size*(1-.39*t),e.color);break;
    case 'flag':{
     const y1=y-40-5*sin(PI*t);
     line([[x,y1],[x,y]],ink,5);line([[x,y1],[x,y]],'#ffe08b',2);
     path([[x,y1],[x+24,y1+6],[x,y1+16]],'#47e6b9',ink,2);break
    }
    case 'chain':{
     const pts=[];for(let i=0;i<=8;i++)pts.push([x+(e.end.x-x)*i/8,y+(e.end.y-y)*i/8-20+(i%2?.4-Math.random():0)*24]);
     line(pts,'#9235ec',7);line(pts,'#fffaff',3);break
    }
    case 'ring':oval(x,y,e.r*Math.sqrt(t),e.r*Math.sqrt(t),'#ffffcc22',e.color,7*k+1);break;
    case 'blast':
     oval(x,y,e.r*Math.sqrt(t),e.r*Math.sqrt(t)*.8,'#ff790e40','#ffd954',5*k);
     for(let i=0;i<7;i++){
      const a=i*TAU/7;glow(x+cos(a)*e.r*t*.68,y-12+sin(a)*t*e.r*.5,e.r*.52,t<.45?'#fffe9e':'#ff7615')
     }break;
   }
  })
 }
 fx=fx.filter(e=>game.t-e.born<e.dur)
}
function area(a){
 let {x,y,r}=a;
 if(a.wait>0){
  rangeView(a,r,'#ff7736');sprite('fire',x+a.wait*435,y-a.wait*680,92);return
 }
 alpha(Math.min(a.life*1.8,1),()=>{
  let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ff7022ab');g.addColorStop(.83,'#fd562b77');g.addColorStop(1,'#fc311400');
  oval(x,y,r,r,g,null);
  for(let i=0;i<24;i++){
   let n=sin(i*245.7)*r*.89,xx=x+n*cos(i*2),yy=y+n*sin(i*2),h=9+8*sin(i*13+game.t*12);
   path([[xx-6,yy],[xx+1,yy-h-5],[xx+6,yy]],'#ff7c14d4');
   path([[xx-4,yy],[xx-1,yy-h],[xx+3,yy]],'#ffec49')
  }
 })
}
function ambient(){
 const t=game.t,l=game.level;
 for(let i=1;i<44;i++){
  let x=(i*87.23+t*(5+i%9)+16*sin(i+t*.7))%1320-20,y=(i*i*91.23+t*(3+i%6)+sin(t*.6+i)*13+40)%770-25;
  const a=.5+.5*sin(i*88+t*2.1);
  if(i%6||l===2){
   if(l===2)glow(x,y,9+3*a,'#65fbd390');
   alpha(a*.95,()=>shine(x,y,1.5+2.7*a,l===2?'#cdffff':'#fffeae'))
  }else local(x,y,()=>{oval(0,0,6,2.3,l?'#e35315':'#d6e639','#82622675',1)},1,.3+.7*Math.abs(cos(t+i)),t*1.3+i)
 }
}
function roadMarks(){
 const t=game.t,L=game.path.length;
 if(game.canStart)for(let i=0;i<=9;i++){
  const s=(i*173+t*52)%L,a=game.path.at(s),b=game.path.at(s+4);
  local(a.x,a.y,()=>alpha(.42,()=>line([[-4,-6],[3,0],[-4,6]],'#fffef0',4)),1,1,Math.atan2(b.y-a.y,b.x-a.x))
 }
 const q=game.path.at(game.level===2?4:64);
 if(game.canStart||game.clock<6){
  local(q.x,q.y-42+4*sin(t*3),()=>{
   path([[0,33],[-12,18],[12,18]],'#c43a26',ink,3);
   round(0,0,23,red);swords(0,-1,15)
  })
 }
}
function drawScene(){
 const {stage,path:route,pads,creeps,units,hero}=game;
 c.save();
 if(shaking>0&&!overlay){
  const d=shaking*12;c.translate(sin(112*clock)*d,cos(178*clock)*d);shaking=Math.max(0,shaking-.016)
 }
 c.drawImage(art[stage.img],-2,-1,W+4,H+2);
 roadMarks();
 const castle=route.at(route.length);
 shadow(castle.x,castle.y+9,81,27);
 sprite('castle',castle.x,castle.y-57,157);
 glow(castle.x,castle.y-64,29+3*sin(game.t*2),'#ffbd31a8');
 for(const p of pads)if(!p.kind)plusPad(p,!overlay&&!aim&&(p===selected||hover===p));
 for(const a of game.areas)area(a);
 if(selected?.kind||aim?.pad){
  let p=aim?.pad||selected;rangeView(p,game.range(p),'#8affcc');
  if(p.kind==='barracks'){
   c.save();c.setLineDash([5,6]);line([[p.x,p.y],[p.rally.x,p.rally.y]],'#d3fbff',3);c.restore();
   oval(p.rally.x,p.rally.y,19,10,'#2ef3ff47','#e9ffc6',2.6)
  }
 }else if(selected&&hover?.towerKind)rangeView(selected,TOWERS[hover.towerKind].range[0]*(game.perks.has(0)?1.18:1),'#8affcc');
 const actors=[...creeps,...units].filter(a=>a.hp>0&&!a.respawn);
 for(const p of pads)if(p.kind)actors.push(p);
 actors.sort((a,b)=>a.y-b.y);
 for(const p of actors){
  if(!p.lv){actor(p);continue}
  const hot=hover===p&&!aim&&!overlay;
  const blocked=!hot&&p!==selected&&actors.some(a=>!a.lv&&a.y<p.y&&a.y>p.y-63-12*p.lv&&Math.abs(a.x-p.x)<39);
  if(blocked)alpha(.5,()=>fort(p,false));else fort(p,hot)
 }
 for(let b of game.shots)shot(b);
 drawEffects();ambient();
 if(aim&&mouse.y>66&&mouse.y<636&&mouse.x>=0&&mouse.x<=W){
  let q=mouse;
  if(aim.i===2||aim.pad)q=route.near(mouse);
  const col=aim.pad&&(dist(q,aim.pad)>game.range(aim.pad)+3||dist(q,mouse)>68)?'#ff6342':['#ff7f31','#72efff','#71fb8c'][aim.i]||'#fff995';
  rangeView(q,SKILLS[aim.i]?.r||32,col);
  line([[q.x-11,q.y],[q.x+11,q.y]],col,3);
  line([[q.x,q.y-11],[q.x,q.y+11]],col,3)
 }
 c.restore()
}

