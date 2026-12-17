'use strict';
const canvas=document.getElementById('game'), c=canvas.getContext('2d',{alpha:false});
const art={}, ink='#331d1b', light='#fff5cf', gold='#ffdc61',mint='#a9ff9a';
const PI=Math.PI, sin=Math.sin,cos=Math.cos;
let game,mouse={x:-50,y:-50},hover=null,selected=null,aim=null,overlay='',clock=0,speed=1,buttons=[],pendingMode=0,fromPause=false;
const alpha=(v,draw)=>{c.save();c.globalAlpha*=clamp(v,0,1);draw();c.restore()};
function local(x,y,draw,sx=1,sy=sx,angle=0){
 c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(sx,sy);draw();c.restore()
}
function grad(y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function paint(color,border,w=1){
 if(color){c.fillStyle=color;c.fill()}if(border){c.lineWidth=w;c.strokeStyle=border;c.stroke()}
}
function oval(x,y,rx,ry,color,border,w){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);paint(color,border,w)
}
function rect(x,y,w,h,r,color,border,s){
 c.beginPath();c.roundRect(x,y,w,h,r);paint(color,border,s)
}
function path(pts,color,border,w=1,closed=true){
 c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);if(closed)c.closePath();paint(color,border,w)
}
function line(pts,color,w=2){path(pts,null,color,w,false)}
function label(t,x,y,size=19,color=light,outline=ink,stroke=3,align='center',weight=900){
 c.font=weight+' '+size+'px "Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
 c.textBaseline='middle';c.textAlign=align;
 if(outline){c.strokeStyle=outline;c.lineWidth=stroke;c.strokeText(t,x,y+1)}
 c.fillStyle=color;c.fillText(t,x,y)
}
function shine(x,y,r,color=light){
 path([[x,y-r*1.35],[x+r*.23,y-r*.23],[x+r,y],[x+r*.23,y+r*.23],[x,y+r*1.35],[x-r*.23,y+r*.23],[x-r,y],[x-r*.23,y-r*.23]],color)
}
function glow(x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');oval(x,y,r,r,g)
}
function shadow(x,y,w,h){
 local(x,y,()=>{let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#180a03ae');g.addColorStop(.6,'#1c0d0677');g.addColorStop(1,'#1a110500');oval(0,0,1,1,g)},w,h)
}
function heart(x,y,r){
 local(x,y,()=>{
 c.beginPath();c.moveTo(0,14);c.bezierCurveTo(-28,-3,-10,-20,0,-9);c.bezierCurveTo(10,-20,28,-3,0,14);
 paint(grad(-12,25,'#ff8b77','#fa3436','#bc1224'),'#370e12',3);
 line([[-11,-5],[-9,-8],[-6,-9]],'#ffe4be',3)
 },r/15)
}
function coin(x,y,r){
 local(x,y,()=>{oval(0,1,14,14,'#c0710d','#481e0d',3);
 oval(0,-1,14,14,grad(-15,28,'#fffd9d','#ffca1f','#f18b0b'),'#613411',1.6);
 oval(0,-1,10.3,10.3,grad(-10,20,'#d98611','#ffe548'),'#ad5d0a',1.6);
 path([[0,-9],[5,-1],[0,7],[-5,-1]],'#fff389','#d88200',1);shine(-8,-10,3.4,'white')},r/15)
}
function star(x,y,r,on=true){
 const pts=[];for(let i=0;i<10;i++){let a=i*PI/5-PI/2,b=r*(i%2?.52:1);pts.push([x+b*cos(a),y+b*sin(a)])}
 path(pts,on?grad(y-r,2*r,'#ffffc1','#ffdc34','#f17a0b'):'#624639',ink,r*.21);
 path(pts,null,on?'#ffd14f':'#977555',r*.06);
 if(on)shine(x-r*.17,y-r*.21,r*.24)
}
function swords(x,y,r){
 for(const s of [-1,1])local(x,y,()=>{
  path([[-2,2],[-3,-14],[0,-20],[4,-14],[3,3]],'#fdfcd5',ink,2.4);
  path([[0,-16],[3,-13],[2,2],[0,2]],'#85a5b2');
  rect(-2,3,5,12,1,'#b44623',ink,2);
  rect(-7,2,15,4.8,2,'#ffcb48',ink,1.6);oval(0,15,3,3,'#ffcb48',ink,1.6)
 },r/18,r/18,s*.78)
}
const crops={
 castle:['icons',0,0,615,618],horn:['icons',635,72,614,517],fire:['icons',10,640,610,562],freeze:['icons',639,635,609,592],
 hero:['units',4,8,405,375],guard:['units',425,10,395,372],shroom:['units',850,66,402,300],
 runner:['units',8,440,405,338],shell:['units',426,421,402,357],moth:['units',843,430,406,335],
 mage:['units',3,811,401,395],brute:['units',402,802,402,398],king:['units',795,792,459,411]
};
for(let i=0;i<4;i++)for(let j=0;j<3;j++)crops[TYPES[i]+(j+1)]=['forts',i*362,[0,340,685][j],362,[338,343,388][j]];
function sprite(id,x,y,h,w=0){
 const [name,l,t,a,b]=crops[id];w=w||a*h/b;
 c.drawImage(art[name],l,t,a,b,x-w/2,y-h/2,w,h)
}
function bar(x,y,w,h,value,fill='#73e84b'){
 rect(x-w/2,y-h/2,w,h,h/2,'#361921','#241611',1.7);
 const a=(w-2)*clamp(value,0,1);if(a>0)rect(x-w/2+1,y-h/2+1,a,h-2,h/2,grad(y-h/2,h,'#ffffc8',fill,fill,'#315526'))
}
const wood=['#9d5931','#63321e','#49251b'],amber=['#fff28c','#ffb326','#ed6c0f'],green=['#a7f44b','#60b42a','#317126'],teal=['#50b6a3','#257871','#163f41'],red=['#ff8556','#c43b25','#932123'];
function frame(x,y,w,h,r,cols=wood,hot=false){
 rect(x,y+4,w,h,r,'#291610','#221810db',5);
 rect(x,y,w,h,r,grad(y,h,...(hot?['#fffee1','#ffea58','#f8b32c']:['#ffdd83','#dd913c','#a9662c'])),ink,3.5);
 rect(x+3,y+3,w-6,h-6,r-2,grad(y+3,h-6,...cols),'#63320d',2);
 c.save();c.clip();
 rect(x+4.5,y+5,w-9,h-9,r-4,null,'#fff6b54d',2);
 if(cols===wood){
  for(let j=12;j<h;j+=10)for(let k=0;k<w;k+=80)line([[x+k+j%33,y+j],[x+k+24,y+j+1],[x+k+52,y+j-1]],'#40150530',1.5)
 }
 if(hot)rect(x+4,y+4,w-8,h-8,r-3,'#ffef6b24');
 c.restore()
}
function rivet(x,y){
 oval(x,y,3.9,3.9,grad(y-4,8,'#fff1a4','#ce781c'),'#542409',1.4);oval(x-.7,y-1,1.5,1.2,'#fffacc')
}
function round(x,y,r,cols=wood,hot=false){
 oval(x,y+3,r,r,'#291710','#271912',4);
 oval(x,y,r,r,grad(y-r,2*r,hot?'#fffee2':'#ffe88e',hot?'#ffd651':'#c37623','#e29843'),ink,3.3);
 oval(x,y,r-3.6,r-3.6,grad(y-r,2*r,...cols),'#603212',2);
 oval(x,y,r-5.2,r-5.2,hot?'#fff88420':null,'#ffe7a93e',1.6)
}
function rangeView(q,r,color){
 const {x,y}=q;
 oval(x,y,r,r,color+'23',color+'cb',2);
 c.save();c.setLineDash([7,7]);c.lineDashOffset=-clock*24;oval(x,y,r-4,r-4,null,'#fffad4d9',1.6);c.restore()
}
function plusPad(p,hot){
 local(p.x,p.y,()=>{
  shadow(0,8,47,22);
  oval(0,4,34,19,'#774220','#53351b',2.4);
  oval(0,0,34,18,grad(-18,36,'#ffe68d','#bb7130'),hot?'#fffd86':'#75441f',hot?4:2);
  oval(0,0,28,14,grad(-14,28,'#794221','#b57032'),'#f0b957',1.8);
  for(let i=0;i<8;i++){
   let t=i*PI/4,x=33*cos(t),y=16*sin(t)+1;
   if(i===2||i===6)continue;
   path([[x-5,y+3],[x-5,y-1],[x-1,y-4],[x+3,y-3],[x+5,y+2],[x+1,y+4]],i%2?'#c38b4d':'#d5994e','#663919',1.3);
   line([[x-3,y-1],[x,y-3],[x+2,y-2]],'#ffe590',1.5)
  }
  for(let s of [-1,1])local(32*s,10,()=>{path([[-4,3],[-8,-6],[0,-1],[5,-9],[5,-2],[12,-4],[6,3]],'#83bb23','#4a6a17',1.4)},s,1);
  if(hot)glow(0,0,45,'#fff878af');
  local(0,-2+1.3*sin(game.t*3+p.x),()=>{
   const pl=[[-4,-13],[4,-13],[4,-4],[13,-4],[13,4],[4,4],[4,13],[-4,13],[-4,4],[-13,4],[-13,-4],[-4,-4]];
   path(pl,hot?'#ffffff':grad(-13,26,'#ffffff','#fff19a'),'#6d380f',3)
  })
 },hot?1.1:1)
}
function fort(p,hot){
 const t=game.t-p.born,build=t<.35?1+.17*sin(t*14)*Math.max(0,1-t/.35):1;
 let h=[0,105,114,131][p.lv],w=[0,112,122,133][p.lv],kick=p.kick;
 shadow(p.x,p.y+7,w*.57,w*.18);
 if(hot||p===selected)oval(p.x,p.y,w*.43,17,'#fff76f55','#fff493',3);
 local(p.x-kick*cos(p.aim)*4,p.y+12,()=>{
  sprite(p.kind+p.lv,0,-h/2,h,w);
  if(p.kind==='magic')glow(0,-h*.83,21+sin(game.t*3)*3,'#ff88ff99');
 },build,build*(1-.045*kick),kick*.027);
 if(p.lv>1)for(let i=0;i<p.lv;i++)star(p.x+(i-(p.lv-1)/2)*14,p.y+10,8)
}
function actor(a){
 const hero=a===game.hero,enemy=!!a.base,air=a.base?.air,h=hero?69:enemy?a.base.h:48;
 const t=game.t,s=a.id*9.3+t*(a.kind==='runner'?17:10.3);
 const move=a.moving?1:0,f=a.frozen>0,jump=move*Math.abs(sin(s))*(hero?5:3.4);
 const lift=air?26+4*sin(s*.7):jump,hit=a.hit*24,slash=sin(a.swing*PI);
 const x=a.x+a.dir*(8*slash-hit),y=a.y-lift;
 if(hero){
  oval(a.x,a.y,28,10,'#3eebbc48','#e0ff91',2.6);
  oval(a.x,a.y,31,12,null,'#16805f',1.7)
 }
 shadow(a.x,a.y+1,h*.49,h*.145);
 local(x,y,()=>{
  if(a.slow>0)glow(0,-h*.46,h*.76,'#40faffba');
  sprite(a.kind,0,-h*.49,h);
  if(a.hit>.065)glow(3,-h*.48,h*.57,'#fff9c3ee');
  if(slash>.05)alpha(slash,()=>{c.beginPath();c.arc(4,-h*.53,h*.48,-1.36,1.07);paint(null,enemy?'#ffad51':'#fffbd9',4.5)});
  if(f){
   path([[-h*.42,0],[-h*.51,-h*.6],[-h*.18,-h*1.11],[h*.28,-h*.91],[h*.48,-h*.49],[h*.37,0]],'#7adfff83','#d6fffd',2);
   shine(-h*.28,-h*.71,6)
  }
 },a.dir*(air?1+sin(t*23+a.id)*.14:1),1+(f?0:sin(s*.37)*.016)+move*.045*cos(2*s),a.dir*(slash*.26+(move?.092:.016)*sin(s)));
 if(hero||a.hp<a.max||a.kind==='king')bar(x,y-h-7,hero?48:a.kind==='king'?72:32,hero?6:5,a.hp/a.max,enemy?'#ff4635':'#74ee42')
}
function shot(b){
 const f=b.t/b.duration,k=b.kind,e=b.e,arc=k==='cannon'?80:k==='magic'?20:10;
 const dx=e.x-b.x,dy=e.y-b.y-e.base.h*.46-(e.base.air?26:0);
 const x=b.x+dx*f,y=b.y+dy*f-arc*4*f*(1-f);
 const a=Math.atan2(dy-arc*4*(1-2*f),dx);
 local(x,y,()=>{
  if(k==='arrow'){
   line([[-18,0],[4,0]],'#523619',3);line([[-15,-.6],[2,-.6]],'#ffe5a0',1);
   path([[8,0],[0,-3],[0,3]],'#fff5c5',ink,1.5);line([[-17,-2],[-13,0],[-17,2]],'#348c59',3)
  }else if(k==='magic'){
   glow(0,0,21,'#c013ff');line([[-24,0],[0,0]],'#c242f8ad',6);line([[-11,0],[0,0]],'#fff3ff',3);
   oval(0,0,6,6,'#fff5ff','#df65ff',2.5)
  }else{
   line([[-23,0],[-4,0]],'#ff7525af',8);oval(0,0,7.5,7.5,grad(-7,14,'#85828b','#1b1726'),ink,2.4);shine(-4,-4,3)
  }
 },1,1,a)
}

