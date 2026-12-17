const fs=require("fs"),vm=require("vm");
vm.runInThisContext(fs.readFileSync(__dirname+'/../src/world.js','utf8'));
function run(level,strat,mode=0){
  const game=new Battle(level,()=>{},mode);
  const plan=[['magic','cannon','arrow','magic','arrow','magic','barracks','cannon'],['magic','cannon','arrow','magic','barracks','magic','arrow','cannon','magic'],['magic','cannon','arrow','magic','cannon','magic','barracks','magic']][level];
  const order=[[4,2,3,7,1,5,6,9,8,0],[4,3,1,7,8,9,2,6,5,10,0],[2,3,6,7,1,8,4,0,9,5]][level];
  let time=0,log=[];
  function buy(){
   if(!strat)return;
   let next=0;
   for(let g of order){
    const p=game.pads[g];if(g===(level?level===1?2:1:0)||g===[4,8,5][level])continue;
    const kind=strat===1?'arrow':plan[next++%plan.length];
    if(!p.kind){if(!game.build(p,kind))return}
    if(strat>=3&&next<=3&&p.lv<2&&!game.upgrade(p))return;
   }
   for(let lv=2;lv<=3;lv++)for(const g of order){const p=game.pads[g];if(p.lv<lv&&!game.upgrade(p))return}
  }
  while(time<1600&&!['won','lost'].includes(game.status)){
   if(game.canStart){buy();log.push([game.wave+1,game.life,game.cash]);game.start()}
   if(game.status==='boon')game.choose(game.choices[0]);
   if(strat===4){
    const e=game.creeps.find(e=>e.kind==='king'||e.s>game.path.length*.55);
    if(e)for(let i=0;i<3;i++)if(game.cd[i]<=0)game.cast(i,e)
   }
   game.step(1/30);time+=1/30;
  }
  console.log('stage',level+1,mode?'hard':'norm','ai',strat,game.status,game.wave,'hp',game.life, 'secs',Math.round(time), 'log',log.map(x=>x.slice(1).join('/')).join(' '));
}
for(let i=0;i<3;i++)for(const v of [0,1,2,3,4])run(i,v);
for(let i=0;i<3;i++)run(i,4,1);

