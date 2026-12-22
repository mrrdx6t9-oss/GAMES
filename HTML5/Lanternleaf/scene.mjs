import {COLORS,ROWS,WAVES} from './model.mjs';
const W=720,H=720,TAU=Math.PI*2;
const lanes=[137,360,583];
const rng=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
export function path(lane,p){return {x:lanes[lane]+23*Math.sin(p*TAU+(lane-1)*.8)+7*Math.sin(p*TAU*2+.7),y:73+576*p}}
export function point(slot){return path(Math.floor(slot/3),ROWS[slot%3])}
function circle(c,x,y,r,fill,stroke,line=1){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}}
function ellipse(c,x,y,rx,ry,fill,stroke=null,line=1,rotate=0){c.beginPath();c.ellipse(x,y,rx,ry,rotate,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}}
function line(c,x,y,u,v,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke()}
function glow(c,x,y,r,color,alpha='44'){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+alpha);g.addColorStop(.42,color+'19');g.addColorStop(1,color+'00');circle(c,x,y,r,g)}
function leaf(c,x,y,l,w,a,color,vein){
 c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w*.8,-l*.2,-w*.75,-l*.72,0,-l);c.bezierCurveTo(w*.75,-l*.72,w*.8,-l*.2,0,0);c.fillStyle=color;c.fill();
 line(c,0,-2,0,-l*.91,vein,1);
 for(let i=1;i<4;i++){const p=-l*i*.21;line(c,0,p,-w*.48,p-l*.12,vein,.6);line(c,0,p,w*.48,p-l*.12,vein,.6)}
 c.restore()
}
function rosette(c,x,y,size,rot,tints){for(let j=0;j<7;j++)leaf(c,x,y,size*(.8+(j%3)*.13),size*.37,rot+j*TAU/7,tints[j%tints.length],'#7da68a45')}
function pebble(c,x,y,r,rand){
 c.save();c.translate(x,y);c.rotate(rand()*TAU);ellipse(c,0,3,r*1.15,r*.61,'#091d26a3');
 const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#7a9382');g.addColorStop(.35,'#415d5c');g.addColorStop(1,'#21373f');
 c.beginPath();c.moveTo(-r,-r*.1);c.quadraticCurveTo(-r*.78,-r*.85,r*.3,-r*.63);c.quadraticCurveTo(r*1.1,-r*.45,r*.92,r*.22);c.quadraticCurveTo(r*.2,r*.75,-r*.75,r*.41);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#a5b29a33';c.stroke();c.restore()
}
function mushroom(c,x,y,s,tint){c.save();c.translate(x,y);c.scale(s,s);ellipse(c,0,2,18,6,'#07161e80');c.fillStyle='#9c9b80';c.beginPath();c.roundRect(-3,-13,6,15,3);c.fill();c.beginPath();c.moveTo(-15,-10);c.bezierCurveTo(-14,-27,13,-28,16,-10);c.quadraticCurveTo(0,-3,-15,-10);c.fillStyle=tint;c.fill();c.strokeStyle='#e3c5a64d';c.stroke();for(let i=0;i<3;i++)circle(c,-8+i*7,-15-(i%2)*5,1.7,'#f2d6ac99');c.restore()}
function nightGarden(c){
 const r=rng(73123);
 const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#193b43');g.addColorStop(.5,'#142f36');g.addColorStop(1,'#263948');c.fillStyle=g;c.fillRect(0,0,W,H);
 // Moonlight, shallow streams and shadowed plant beds: all original drawn geometry.
 glow(c,355,85,390,'#809fa7','51');glow(c,510,600,300,'#5367a2','37');
 for(let i=0;i<380;i++){let x=r()*W,y=r()*H;ellipse(c,x,y,1+r()*8,.8+r()*3,i%4===0?'#8ba99818':'#071c2344',null,1,r()*TAU)}
 for(let lane=0;lane<3;lane++){
  const trace=()=>{c.beginPath();for(let i=0;i<=128;i++){const p=i/128,q=path(lane,p);i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y)}};
  c.lineCap='round';c.lineJoin='round';trace();c.strokeStyle='#061c29';c.lineWidth=86;c.stroke();trace();c.strokeStyle='#527b6f';c.lineWidth=74;c.stroke();trace();c.strokeStyle='#244b50';c.lineWidth=64;c.stroke();
  trace();c.strokeStyle='#365d5e';c.lineWidth=45;c.stroke();trace();c.strokeStyle='#93c0a828';c.lineWidth=2;c.setLineDash([3,16]);c.stroke();c.setLineDash([]);
  for(let p=.02;p<1;p+=.045){const q=path(lane,p),z=path(lane,p+.015);line(c,q.x-30,q.y,z.x-30,z.y,'#a4c7a340',2);line(c,q.x+30,q.y,z.x+30,z.y,'#0a262b99',2)}
  for(let j=0;j<12;j++){let p=.07+j*.077,q=path(lane,p);let k=(j%2?1:-1);pebble(c,q.x+k*(37+r()*6),q.y,5+r()*5,r)}
 }
 // Garden beds with watercolor-like overlapping leaf silhouettes.
 const plantColors=['#315d58','#416d5c','#52836c','#254c48','#355b60','#796b73','#678b71'];
 for(let i=0;i<220;i++){
  let x=12+r()*696,y=40+r()*668,p=(y-73)/576;
  if(p>=0&&p<=1&&lanes.some((_,l)=>Math.abs(path(l,p).x-x)<54))continue;
  let size=10+r()*28;rosette(c,x,y,size,r()*TAU,[plantColors[Math.floor(r()*plantColors.length)],plantColors[Math.floor(r()*plantColors.length)],'#244849']);
  if(i%6===0)mushroom(c,x,y,r()*.45+.55,i%2?'#c28390':'#dda96d');
 }
 // Border silhouettes and little illuminated blossom clusters.
 for(let b=0;b<36;b++){
  const x=b%2?W+7:-7,y=14+b*20;rosette(c,x,y,48+r()*42,r()*TAU,['#17343b','#27494a','#305653']);
 }
 for(let i=0;i<80;i++){
  let x=r()*W,y=r()*H,p=(y-73)/576;if(p>=0&&p<=1&&lanes.some((_,l)=>Math.abs(path(l,p).x-x)<48))continue;
  if(i%5===0){glow(c,x,y,22,'#f6c589','55');for(let j=0;j<5;j++)ellipse(c,x+Math.cos(j*TAU/5)*4,y+Math.sin(j*TAU/5)*4,3,5,'#d3ac7d',null,1,j*TAU/5);circle(c,x,y,2,'#fff0a6')}
  else circle(c,x,y,1+r()*1.8,i%2?'#bfd8b658':'#d5ba9455');
 }
 for(let lane=0;lane<3;lane++){
  const p=path(lane,0),end=path(lane,1);
  ellipse(c,p.x,p.y-6,36,16,'#0a222d','#a8c09a75',1.6);
  for(let i=0;i<3;i++){let x=p.x +(i-1)*18;leaf(c,x,p.y-11,27,10,(i-1)*.5,'#689d83','#bbd6a560')}
  glow(c,p.x,p.y,38,'#cbe0a4','30');
  c.fillStyle='#d2e2c4';c.font='700 12px Manrope, sans-serif';c.textAlign='center';c.fillText(['WEST','HEART','EAST'][lane],p.x,30);
  // Pond exit: missed moths drift onward; not harm.
  ellipse(c,end.x,end.y+13,49,26,'#102e42','#6d9b9a',1.4);ellipse(c,end.x,end.y+13,36,18,'#325463','#9cb5b14c');
  for(let i=0;i<3;i++)ellipse(c,end.x,end.y+13,11+i*9,5+i*4,null,'#a3bcb34c',.8);
  leaf(c,end.x-23,end.y+21,27,17,-.6,'#608f70','#bcd59c9f');
 }
}
function motif(c,col,x,y,s,color){
 c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=1.7;c.strokeStyle=color;c.fillStyle=color;c.lineCap='round';
 if(col===0){circle(c,0,0,4.5,null,color,1.8);for(let j=0;j<8;j++)line(c,Math.cos(j*TAU/8)*7,Math.sin(j*TAU/8)*7,Math.cos(j*TAU/8)*10,Math.sin(j*TAU/8)*10,color,1.7)}
 if(col===1){c.beginPath();c.moveTo(-7,7);c.quadraticCurveTo(-9,-7,7,-9);c.quadraticCurveTo(10,6,-7,7);c.stroke();line(c,-8,8,6,-6,color,1.7)}
 if(col===2){c.beginPath();c.arc(0,0,9,.7,5.4);c.quadraticCurveTo(-3,0,7,5.8);c.closePath();c.fill()}
 c.restore()
}
function drawBloom(c,b,x,y,selected,focus,t){
 ellipse(c,x,y+5,33,19,'#091d25b0');
 if(!b){
  circle(c,x,y,27,'#173b3e','#76958a99',1.7);circle(c,x,y,20,'#132e35','#6e927c55');
  c.setLineDash([3,5]);circle(c,x,y,31,null,selected?'#f9e1ab':'#b0c5a96b',1.7);c.setLineDash([]);
  line(c,x-8,y,x+8,y,'#cad2af',2);line(c,x,y-8,x,y+8,'#cad2af',2);
 }else{
  const tint=COLORS[b.color];glow(c,x,y,b.pulse>0?72:51,tint.hex,b.pulse>0?'8a':'45');
  for(let j=0;j<6;j++)leaf(c,x,y,33,16,j*TAU/6+.15,'#326957','#698f71');
  // glowing flower petals with a stained-glass center; upgraded blooms have an extra brass halo.
  c.save();c.translate(x,y);c.rotate(.2*Math.sin(t*.6));for(let j=0;j<6;j++){
   c.save();c.rotate(j*TAU/6);const g=c.createLinearGradient(0,0,0,-31);g.addColorStop(0,'#53765f');g.addColorStop(.4,tint.hex);g.addColorStop(1,tint.light);
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-18,-13,-15,-27,0,-32);c.bezierCurveTo(15,-27,18,-13,0,0);c.fillStyle=g;c.fill();c.strokeStyle='#f5ebcb86';c.lineWidth=1.1;c.stroke();c.restore()
  }c.restore();
  circle(c,x,y,13,'#284745',tint.light,2);motif(c,b.color,x,y,.7,tint.light);
  if(b.level===2){circle(c,x,y,36,null,'#fce0a7a0',2.3);for(let j=0;j<6;j++)circle(c,x+Math.cos(j*TAU/6)*36,y+Math.sin(j*TAU/6)*36,2.7,'#fce0a7')}
  if(b.cool>0){c.beginPath();c.arc(x,y,42,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,b.cool/(b.level===2?.38:2.75)));c.strokeStyle='#f3eac6b0';c.lineWidth=2.5;c.stroke()}
 }
 if(selected||focus){circle(c,x,y,46,null,'#ffe0a6',2.7);for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])circle(c,x+Math.cos(a)*46,y+Math.sin(a)*46,3,'#ffe0a6')}
}
function moth(c,m,t){
 if(m.p<0)return;const pos=path(m.lane,m.p),x=pos.x+Math.sin(m.p*20+m.id)*3,y=pos.y;
 const col=COLORS[m.color];glow(c,x,y,31,col.hex,'60');
 for(let i=1;i<=3;i++){const p=path(m.lane,Math.max(0,m.p-i*.013));circle(c,p.x,p.y,2.9-i*.58,col.hex+Math.floor(90/i).toString(16).padStart(2,'0'))}
 c.save();c.translate(x,y);c.rotate(Math.PI+.16*Math.sin(t*5+m.id));const flap=.78+.22*Math.sin(t*15+m.id*1.9);
 for(let side of [-1,1]){
  c.save();c.scale(side*flap,1);
  const g=c.createLinearGradient(3,0,23,-9);g.addColorStop(0,'#665b66');g.addColorStop(.46,col.hex);g.addColorStop(1,col.light);
  c.beginPath();c.moveTo(0,-2);c.bezierCurveTo(14,-26,30,-23,24,-3);c.quadraticCurveTo(16,10,0,5);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#fff4ccad';c.lineWidth=1.4;c.stroke();
  c.beginPath();c.moveTo(2,5);c.bezierCurveTo(15,3,23,13,12,19);c.quadraticCurveTo(2,16,2,5);c.fillStyle=col.hex;c.fill();c.strokeStyle='#fff0d3a0';c.stroke();line(c,3,2,19,-10,'#66596f8c',1);ellipse(c,14,-10,3.6,5.4,'#30404d80',null,1,-.4);circle(c,14,-10,1.5,col.light);
  c.restore()
 }
 ellipse(c,0,3,3.8,12,'#3b4c50');circle(c,0,-9,4,col.light);
 line(c,0,-9,-6,-16,col.light,1.3);line(c,0,-9,6,-16,col.light,1.3);
 motif(c,m.color,0,5,.45,'#fdf3d2');c.restore();
}
export class GardenScene{
 constructor(canvas,slots){this.canvas=canvas;this.slots=slots;this.c=canvas.getContext('2d',{alpha:false});this.bg=document.createElement('canvas');this.bg.width=this.bg.height=1080;const c=this.bg.getContext('2d');c.scale(1.5,1.5);nightGarden(c);this.outer=document.createElement('canvas');this.particles=[];this.w=0;this.h=0;this.scale=1;this.ox=0;this.oy=0;this.t=0}
 resize(){
  const rect=this.canvas.getBoundingClientRect(),w=Math.max(1,rect.width),h=Math.max(1,rect.height);
  let d=Math.min(devicePixelRatio||1,1.75,Math.sqrt(2200000/(w*h)));
  if(this.w===w&&this.h===h&&this.d===d)return;this.w=w;this.h=h;this.d=d;this.canvas.width=Math.round(w*d);this.canvas.height=Math.round(h*d);
  this.scale=Math.min(w/W,h/H);this.ox=(w-W*this.scale)/2;this.oy=(h-H*this.scale)/2;
  // Cache an illustrated canopy around the playable square, not a stretched duplicate of its paths.
  this.outer.width=Math.round(w*d);this.outer.height=Math.round(h*d);const c=this.outer.getContext('2d');c.scale(d,d);
  let grad=c.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#173b3c');grad.addColorStop(1,'#101f32');c.fillStyle=grad;c.fillRect(0,0,w,h);
  const rand=rng(855);const scale=Math.max(.5,this.scale);
  for(let i=0;i<280;i++){const x=rand()*w,y=rand()*h;
   if(x>this.ox-20&&x<this.ox+W*this.scale+20&&y>this.oy-20&&y<this.oy+H*this.scale+20)continue;
   const size=(15+rand()*40)*scale;rosette(c,x,y,size,rand()*TAU,['#254b48','#345e52','#406b5c']);
   if(i%9===0)mushroom(c,x,y,.5*scale,'#af8b77');
   if(i%5===0)glow(c,x,y,13*scale,'#e8c48a','44');
  }
  for(let i=0;i<9;i++){const q=point(i),a=this.slots[i],size=Math.max(34,88*this.scale);a.style.width=a.style.height=size+'px';a.style.left=this.ox+q.x*this.scale-size/2+'px';a.style.top=this.oy+q.y*this.scale-size/2+'px'}
 }
 event(e){
  if(e.type!=='catch')return;let p=point(e.slot);for(let i=0;i<12;i++){const a=i*TAU/12;this.particles.push({x:p.x,y:p.y,vx:Math.cos(a)*(35+i*3),vy:Math.sin(a)*(35+i*3),life:.75,color:COLORS[e.color].light})}
  if(this.particles.length>180)this.particles.splice(0,this.particles.length-180)
 }
 draw(s,selected,focus,dt){
  this.resize();const c=this.c,d=this.d;this.t+=dt;
  c.setTransform(d,0,0,d,0,0);let bg=c.createRadialGradient(this.w/2,this.h/2,20,this.w/2,this.h/2,Math.max(this.w,this.h)*.7);bg.addColorStop(0,'#2c4a4a');bg.addColorStop(1,'#10232c');c.fillStyle=bg;c.fillRect(0,0,this.w,this.h);
  // Extend surrounding garden edge behind the square playfield, avoiding letterbox bars.
  c.drawImage(this.outer,0,0,this.w,this.h);
  c.translate(this.ox,this.oy);c.scale(this.scale,this.scale);c.drawImage(this.bg,0,0,W,H);
  for(let i=0;i<9;i++){const {x,y}=point(i);drawBloom(c,s.blooms[i],x,y,selected===i,focus===i,this.t)}
  for(const m of s.moths)moth(c,m,this.t);
  for(let i=0;i<22;i++){let x=24+(i*131.7)%672+Math.sin(this.t*.4+i)*8,y=26+(i*71.3)%670+Math.cos(this.t*.6+i)*6;circle(c,x,y,1.2+Math.sin(this.t*1.6+i)*.5,'#e9e0b878')}
  const keep=[];for(const p of this.particles){p.life-=dt;if(p.life>0){p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=p.life/.75;circle(c,p.x,p.y,2.6,p.color);keep.push(p)}}c.globalAlpha=1;this.particles=keep;
  if(s.phase==='ready'||(s.wave===0&&!s.blooms[3]&&s.elapsed<12&&s.phase==='playing')){
   // In-world tutorial points to available socket. No blocking tutorial overlay.
   const i=s.wave===0?3:Math.max(0,s.blooms.findIndex(b=>!b)),p=point(i);
   c.beginPath();c.arc(p.x,p.y,45+Math.sin(this.t*3)*4,0,TAU);c.strokeStyle='#f8d38fa0';c.lineWidth=2.5;c.setLineDash([7,8]);c.stroke();c.setLineDash([]);
  }
 }
}
