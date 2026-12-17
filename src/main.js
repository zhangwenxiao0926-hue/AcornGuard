'use strict';
let last=0,bank=0,started=false,lastPointer=null,lastPanel=null;
function locked(){return overlay||!['play','ready'].includes(game.status)}
function cancel(){aim=selected=null;notice=null}
function reset(level,mode){
 game=new Battle(level,effect,mode);pendingMode=mode;fx=[];shaking=0;
 overlay='';popup=null;hover=null;fromPause=false;cancel();bank=0;
 document.getElementById('back').src=art[game.stage.img].src
}
function openPanel(name){
 fromPause=overlay==='pause';cancel();overlay=name;pendingMode=game.mode;popup=0
}
function back(){
 if(overlay==='restart')overlay='pause';
 else if(overlay==='confirm')overlay='map';
 else if(overlay==='map'||overlay==='guide')overlay=fromPause?'pause':'';
 else if(overlay==='pause')overlay='';
 else if(aim||selected)cancel();
 else if(!locked())pause()
}
function pause(){
 if(overlay==='pause')back();
 else if(!locked()){cancel();overlay='pause'}
}
function cycleSpeed(){speed=speed%3+1;sound.play('click')}
function startWave(){if(game.canStart){cancel();game.start()}}
function selectHero(){
 if(game.hero.respawn>0){fail('英雄正在恢复');return}
 const stop=aim?.hero;cancel();if(!stop){aim={hero:true};sound.play('select')}
}
function selectSkill(i){
 if(aim?.i===i){cancel();return}
 if(game.status!=='play'){say('吹响号角后即可使用技能',gold);return}
 if(game.cd[i]>0){fail('技能冷却中，还需 '+Math.ceil(game.cd[i])+' 秒');return}
 cancel();aim={i};sound.play('select')
}
function paintBoard(){
 lastPointer=mouse;lastPanel=overlay||game.status;
 buttons=[];c.lineCap='round';c.lineJoin='round';c.imageSmoothingQuality='medium';
 drawScene();renderHUD();renderPanel();
 const z=findButton(mouse);hover=z?.id;
 canvas.style.cursor=z?'pointer':aim?'crosshair':'default'
}
function activate(m){
 const b=findButton(m);
 if(b){b.fn();if(!b.id?.kind)sound.play('click')}
 else if(!locked()){
  if(aim?.hero){if(game.moveHero(m))cancel();else{cancel();fail('英雄正在恢复')}}
  else if(aim?.pad){if(game.rally(aim.pad,m))cancel();else fail('请选择圈内的道路')}
  else if(aim){if(game.cast(aim.i,m))cancel()}
  else cancel()
 }
 paintBoard()
}
function coords(e){
 const r=canvas.getBoundingClientRect();
 return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}
}
canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')mouse=coords(e)});
canvas.addEventListener('pointerleave',()=>mouse={x:-100,y:-100});
canvas.addEventListener('contextmenu',e=>{e.preventDefault();if(started)cancel()});
canvas.addEventListener('pointerdown',e=>{
 if(!started||e.button!==0||!e.isPrimary)return;
 e.preventDefault();sound.unlock();
 const pos=coords(e);mouse=e.pointerType==='touch'?{x:-50,y:-50}:pos;activate(pos)
});
window.addEventListener('keydown',e=>{
 if(!started||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.code;
 if(!['KeyH','KeyQ','KeyW','KeyE','Space','KeyF','KeyP','Escape','KeyM'].includes(k))return;
 e.preventDefault();sound.unlock();
 if(k==='Escape')back();
 else if(k==='KeyM')sound.toggle();
 else if(k==='KeyP')pause();
 else if(!locked()){
  if(k==='KeyF')cycleSpeed();
  else if(k==='Space')startWave();
  else if(k==='KeyH')selectHero();
  else selectSkill(['KeyQ','KeyW','KeyE'].indexOf(k))
 }
 paintBoard()
});
document.addEventListener('visibilitychange',()=>{
 last=0;if(document.hidden&&game?.status==='play'&&!overlay)pause()
});
function update(dt){
 clock+=dt;
 if(!locked()){
  bank+=dt*speed;
  while(bank>=1/60){game.step(1/60);bank-=1/60;if(locked()){cancel();bank=0;break}}
 }
 sound.mood(overlay?'paused':game.status==='play'?(game.creeps.some(e=>e.kind==='king')?'boss':'battle'):game.status==='ready'||game.status==='boon'?'calm':'silent')
}
function loop(now){
 const dt=last?clamp((now-last)/1000,0,.12):0;last=now;
 update(dt);
 if(!locked()||lastPointer!==mouse||lastPanel!==(overlay||game.status))paintBoard();
 requestAnimationFrame(loop)
}
function fit(){
 const scale=clamp(canvas.clientWidth*devicePixelRatio/W,1,1.75);
 canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 if(started)paintBoard()
}
window.addEventListener('resize',fit);
async function launch(){
 try{
  await Promise.all(Object.entries(ASSETS).map(async([key,url])=>{
   const img=new Image();img.src=url;await img.decode();art[key]=img
  }));
  fit();reset(0,0);started=true;
  document.getElementById('loading').hidden=true;
  requestAnimationFrame(loop)
 }catch(e){document.getElementById('loading').textContent='画面加载失败，请尝试用新版 Chrome 或 Edge 打开';console.error(e)}
}
launch()

