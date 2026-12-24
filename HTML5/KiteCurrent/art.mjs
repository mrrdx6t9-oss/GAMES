import {center,drift,clamp} from './model.mjs';
const TAU=Math.PI*2;
const mix=(n,a,b)=>a+(b-a)*n;
export class SkyArt{
 constructor(canvas){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.w=0;this.h=0;this.dpr=1;this.trail=[];this.sparks=[];this.lastTrail=-1;this.paletteIndex=-1;this.cap=2;this.needsResize=true;this.background=document.createElement('canvas');this.backgroundKey='';
  this.paper=document.createElement('canvas');this.paper.width=this.paper.height=128;const ct=this.paper.getContext('2d'),img=ct.createImageData(128,128);let s=37194;
  for(let i=0;i<img.data.length;i+=4){s=(Math.imul(s,1664525)+1013904223)>>>0;const n=s>>>25;img.data[i]=n>64?255:32;img.data[i+1]=n>64?238:52;img.data[i+2]=n>64?195:40;img.data[i+3]=n%7===0?36:8;}
  ct.putImageData(img,0,0);
 }
 resize(){
  const rect=this.canvas.getBoundingClientRect(),w=Math.max(1,rect.width),h=Math.max(1,rect.height);
  // Keep backing store <= 2.8 MP even on huge or high-DPR displays.
  const dpr=Math.min(this.cap,window.devicePixelRatio||1,Math.sqrt(2800000/(w*h)));
  if(this.w!==w||this.h!==h||this.dpr!==dpr){
   this.w=w;this.h=h;this.dpr=dpr;this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);
   this.ctx.setTransform(dpr,0,0,dpr,0,0);this.pattern=this.ctx.createPattern(this.paper,'repeat');this.trail=[];this.backgroundKey='';
  }
  this.top=Math.min(124,Math.max(73,h*.206));this.bottom=h-Math.min(35,h*.09);
  if(this.bottom-this.top<70)this.top=Math.max(12,this.bottom-70);
  this.ph=this.bottom-this.top;this.kx=w*.21; this.speed=w*.183;this.needsResize=false;
 }
 lowerResolution(){if(this.dpr>1.05){this.cap=Math.max(1,this.dpr*.82);this.needsResize=true;}}
 y(n){return this.top+n*this.ph}
 normY(y){return clamp((y-this.top)/this.ph,.1,.9)}
 gateX(t,f){return this.kx+(t-f.t)*this.speed}
 path(points,fill,stroke,width=1){
  const c=this.ctx;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 reset(){this.trail=[];this.sparks=[];this.lastTrail=-1}
 burst(f,event){
  if(!event.hit)return;
  let y=this.y(f.y),x=this.kx; for(let i=0;i<16;i++){let a=i*TAU/16;this.sparks.push({x,y,vx:Math.cos(a)*(30+(i%4)*18),vy:Math.sin(a)*(35+(i%3)*14),life:.85,color:event.gold?'#ffda8b':'#f6f3d0'})}
 }
 cloud(x,y,s,soft=false){
  const c=this.ctx;c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle=soft?'#f9e6ce44':'#fff2d582';c.beginPath();c.moveTo(-104,16);c.bezierCurveTo(-100,-8,-80,-10,-62,-6);c.bezierCurveTo(-42,-44,-4,-40,17,-13);c.bezierCurveTo(35,-36,68,-24,74,-4);c.bezierCurveTo(101,-10,115,3,120,16);c.closePath();c.fill();
  c.strokeStyle='#ffecd66e';c.lineWidth=1.8;c.beginPath();c.moveTo(-94,17);c.bezierCurveTo(-62,2,-36,19,0,7);c.quadraticCurveTo(58,-8,104,16);c.stroke();c.restore();
 }
 backdrop(f){
  const c=this.ctx,w=this.w,h=this.h,p=f.route.palette,t=f.t,key=f.route.index+'|'+w+'|'+h+'|'+this.dpr;
  if(this.backgroundKey!==key){
   this.backgroundKey=key;this.background.width=this.canvas.width;this.background.height=this.canvas.height;
   const b=this.background.getContext('2d',{alpha:false});b.setTransform(this.dpr,0,0,this.dpr,0,0);
   const grad=b.createLinearGradient(0,0,0,h);grad.addColorStop(0,p[0]);grad.addColorStop(.46,p[1]);grad.addColorStop(1,p[2]);b.fillStyle=grad;b.fillRect(0,0,w,h);
   // Cache the expensive screenprint backdrop instead of regenerating
   // gradients, mountain contours, and grain every active frame.
   const sunx=w*.78,suny=h*.22,rad=Math.min(w,h)*.205;
   b.save();b.globalAlpha=.8;b.fillStyle='#fff0ba';b.beginPath();b.arc(sunx,suny,rad,0,TAU);b.fill();b.strokeStyle='#fff5d0';b.lineWidth=2;
   for(let i=1;i<=3;i++){b.beginPath();b.arc(sunx,suny,rad+i*7,0,TAU);b.stroke()}b.restore();
   for(let layer=0;layer<3;layer++){
    const base=h*(.78+layer*.088),amp=h*(.11+layer*.015);
    b.fillStyle=p[2+Math.min(layer,2)];b.beginPath();b.moveTo(0,h);
    for(let x=0;x<=w+14;x+=14){const z=x/Math.max(220,w*.6);const yy=base+amp*(.57*Math.sin(z*7+layer*1.7)+.22*Math.sin(z*17+layer));b.lineTo(x,yy)}
    b.lineTo(w,h);b.closePath();b.fill();b.strokeStyle='#f5d8af31';b.lineWidth=1;
    for(let stripe=0;stripe<2;stripe++){b.beginPath();for(let x=0;x<=w+14;x+=14){const z=x/Math.max(220,w*.6);const yy=base+amp*(.57*Math.sin(z*7+layer*1.7)+.22*Math.sin(z*17+layer))+9+stripe*7;x===0?b.moveTo(x,yy):b.lineTo(x,yy)}b.stroke()}
   }
   b.fillStyle=b.createPattern(this.paper,'repeat');b.globalAlpha=.46;b.fillRect(0,0,w,h);b.globalAlpha=1;
  }
  c.drawImage(this.background,0,0,w,h);
  const scale=Math.max(.45,Math.min(1.25,h/520));
  for(let i=0;i<7;i++){const n=(i*.206+.12-t*(.007+i%3*.003))%1.45;this.cloud(((n+1.45)%1.45-.16)*w,h*(.19+(i%4)*.143),scale*(.55+(i%4)*.18),i%2===0)}
  // Animated, directional wind flecks stay live even with cached terrain.
  const gust=drift(f.route,t),sign=gust>=0?1:-1;c.strokeStyle='#fff2d488';c.lineWidth=1.4;
  for(let i=0;i<24;i++){
   const u=((i*.0831-t*(.08+i%3*.022))%1.2+1.2)%1.2-.10,x=u*w,y=this.y(.08+(i*0.137%0.85)),l=mix((i%5)/4,12,40);
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-l*.55,y+sign*3,x-l,y+gust*120);c.stroke()
  }
 }
 ring(x,y,r,option,active,passed){
  const c=this.ctx;const rw=Math.min(37,Math.max(10,r*.49));c.save();c.translate(x,y);
  const shade=option.gold?'#96542d':'#24645f',light=option.gold?'#ffe0a2':'#e8f4c6',mid=option.gold?'#df9657':'#77ad96';c.globalAlpha=passed?.38:1;
  // A floating woven ring: deep shadow, front/back metal bands, pennants, knots.
  c.strokeStyle='#183e4655';c.lineWidth=10;c.beginPath();c.ellipse(3,3,rw,r,0,0,TAU);c.stroke();
  c.strokeStyle=shade;c.lineWidth=Math.max(3,Math.min(10,r*.17));c.beginPath();c.ellipse(0,0,rw,r,0,0,TAU);c.stroke();
  c.strokeStyle=light;c.lineWidth=Math.max(2,Math.min(5,r*.085));c.beginPath();c.ellipse(-1,-1,rw,r,0,Math.PI*.65,Math.PI*1.75);c.stroke();
  c.strokeStyle=mid;c.lineWidth=2;c.beginPath();c.ellipse(1,1,rw-2,r-2,0,-.8,2.2);c.stroke();
  for(let i=0;i<10;i++){let a=i*TAU/10;const xx=Math.cos(a)*rw,yy=Math.sin(a)*r;c.fillStyle=light;c.beginPath();c.arc(xx,yy,Math.max(1.6,Math.min(4,r*.06)),0,TAU);c.fill()}
  this.path([[-rw,-r*.4],[-rw-9,-r*.23],[-rw,-r*.06]],mid,shade,1);
  this.path([[rw,r*.16],[rw+11,r*.31],[rw,r*.46]],mid,shade,1);
  c.strokeStyle=light;c.setLineDash([4,5]);c.lineWidth=1.2;c.beginPath();c.moveTo(-rw*.65,0);c.lineTo(rw*.65,0);c.stroke();c.setLineDash([]);
  if(active){c.strokeStyle='#fff2cf';c.lineWidth=1.3;c.beginPath();c.ellipse(0,0,rw+5,r+5,0,0,TAU);c.stroke()}
  if(option.gold&&r>=12){c.font='bold '+Math.max(10,Math.min(15,r*.3))+'px Arial';c.fillStyle='#532e1c';c.textAlign='center';c.fillText('2×',0,4)}
  if(passed){c.fillStyle=light;c.font='bold 18px Arial';c.textAlign='center';c.fillText(passed.hit?'✓':'×',0,6)}
  c.restore();
 }
 kite(f){
  const c=this.ctx,x=this.kx,y=this.y(f.y),size=Math.max(12,Math.min(34,this.w*.055,this.ph*.083)),angle=clamp(f.vy*.7,-.50,.50);
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size/25,size/25);
  // Layered origami wing with rib stitching, luminous leading edge and fabric folds.
  this.path([[-30,1],[-10,-25],[16,-21],[29,0],[13,13],[-13,19]],'#143a44','#12313a',2);
  this.path([[-29,0],[-10,-24],[13,-20],[23,-2],[-8,4]],'#f5c479','#9d4c37',1);
  this.path([[-8,4],[13,-20],[29,0],[12,12]],'#f28460','#97503d',1);
  this.path([[-29,0],[-8,4],[12,12],[-13,19]],'#f4e0af','#8d6652',1);
  this.path([[-8,4],[13,-20],[8,7],[12,12]],'#fff0c6','#a2694d',1);
  c.strokeStyle='#6f493b';c.lineWidth=1.3;c.beginPath();c.moveTo(-10,-24);c.lineTo(-8,4);c.lineTo(-13,19);c.moveTo(-29,0);c.lineTo(29,0);c.stroke();
  c.fillStyle='#fff6d8';c.beginPath();c.arc(-8,4,2.5,0,TAU);c.fill();
  // Narrow trailing cloth and two tail ribbons.
  c.strokeStyle='#f9e5b6';c.lineWidth=3;c.beginPath();c.moveTo(-21,6);c.bezierCurveTo(-42,-2,-40,19,-58,10);c.stroke();c.strokeStyle='#d96349';c.lineWidth=2.5;c.beginPath();c.moveTo(-21,9);c.bezierCurveTo(-40,22,-51,-1,-63,16);c.stroke();
  c.restore();
 }
 draw(f,dt=0,started=false,refresh=false){
  if(refresh||this.needsResize||!this.w)this.resize();const c=this.ctx,w=this.w,h=this.h;this.backdrop(f);
  // Route line leads the player to safe passage. It's illustrative, not autopilot.
  c.strokeStyle='#fdf4d190';c.setLineDash([5,6]);c.lineWidth=1.7;c.beginPath();c.moveTo(this.kx,this.y(f.y));let px=this.kx,py=this.y(f.y);
  for(let i=f.next;i<Math.min(f.next+4,f.route.gates.length);i++){
   const g=f.route.gates[i],x=this.gateX(g.time,f),y=this.y(center(g,g.options[0],g.time));if(x>w+80)break;
   c.bezierCurveTo((x+px)/2,py,(x+px)/2,y,x,y);px=x;py=y
  }
  c.stroke();c.setLineDash([]);
  // Gate geometry is evaluated on exactly the time/collision model used by gameplay.
  for(let i=Math.max(0,f.next-2);i<Math.min(f.next+5,f.route.gates.length);i++){
   const g=f.route.gates[i],x=this.gateX(g.time,f);if(x< -60||x>w+70)continue;
   for(const o of g.options){const y=this.y(center(g,o,g.time)),r=Math.max(4,o.ap*this.ph);this.ring(x,y,r,o,i===f.next,f.results[i]);}
  }
  if(started&&f.t-this.lastTrail>.035){
   this.trail.push({t:f.t,y:f.y});if(this.trail.length>60)this.trail.shift();this.lastTrail=f.t;
  }
  this.trail=this.trail.filter(a=>f.t-a.t<1.65);
  for(let j=1;j<this.trail.length;j++){
   const p=this.trail[j-1],q=this.trail[j];c.strokeStyle='rgba(255,242,203,'+(1-(f.t-q.t)/1.65)*.9+')';c.lineWidth=2.6;
   c.beginPath();c.moveTo(this.kx-(f.t-p.t)*this.speed*.62,this.y(p.y));c.lineTo(this.kx-(f.t-q.t)*this.speed*.62,this.y(q.y));c.stroke()
  }
  this.kite(f);
  if(started&&!f.done){const y=this.y(f.target);c.strokeStyle='#173a4388';c.lineWidth=1.4;c.beginPath();c.moveTo(this.kx+18,y);c.lineTo(this.kx+36,y);c.stroke();c.beginPath();c.arc(this.kx+40,y,3,0,TAU);c.stroke()}
  this.sparks=this.sparks.filter(p=>p.life>0);
  for(const p of this.sparks){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=Math.max(0,p.life/.85);this.path([[p.x,p.y-4],[p.x+3,p.y],[p.x,p.y+4],[p.x-3,p.y]],p.color);c.globalAlpha=1}
  // Tactile frame marks along the horizon.
  c.strokeStyle='#fff0c65c';c.lineWidth=1;c.beginPath();c.moveTo(0,h-12);c.lineTo(w,h-12);c.stroke();
  for(let i=0;i<Math.ceil(w/38);i++){c.beginPath();c.moveTo(i*38,h-12);c.lineTo(i*38,h-7);c.stroke()}
 }
}
