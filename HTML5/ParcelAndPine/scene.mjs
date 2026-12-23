import{COLORS,ROOMS,label,rng}from'./model.mjs';
const ink='#382f39',cream='#f6e4b8',brass='#bc925a',dark='#244450';
function path(c,pts,fill,stroke=ink,lw=1.6){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}}
function line(c,pts,color=ink,lw=2){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=lw;c.stroke()}
function box(c,x,y,w,h,r,f,s=ink,lw=1.7){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw;c.stroke()}}
function el(c,x,y,rx,ry,f,s=ink,lw=1.7){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw;c.stroke()}}
function arc(c,x,y,r,a,b,color=ink,lw=2){c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=color;c.lineWidth=lw;c.stroke()}
function grad(c,col,light){const g=c.createLinearGradient(-28,-28,28,30);g.addColorStop(0,light);g.addColorStop(.44,col);g.addColorStop(1,col);return g}
function stitches(c,x,y,w,h){c.save();c.setLineDash([2,3]);box(c,x,y,w,h,3,null,cream,1);c.restore()}
export function drawItem(c,o,x,y,size,angle=0,shadow=true){
 const {hex:col,light}=COLORS[o.color],g=grad(c,col,light);c.save();c.translate(x,y);c.rotate(angle);c.scale(size/64,size/64);c.lineJoin='round';c.lineCap='round';
 if(shadow){el(c,2,26,26,5,'#38283132',null);c.shadowColor='#261a2555';c.shadowOffsetY=2;c.shadowBlur=1.8}
 switch(o.type){
 case'key':el(c,-15,-12,13,12,g);el(c,-15,-12,6,6,cream);path(c,[[-7,-8],[24,17],[24,22],[14,22],[11,17],[5,17],[-10,-1]],g);line(c,[[-4,-4],[17,15]],light,2);break;
 case'watch':box(c,-9,-31,18,63,5,g);for(let i=15;i<28;i+=5)el(c,0,i,1.4,1.4,ink,null);el(c,0,-1,19,19,brass);el(c,0,-1,15,15,cream);for(let i=0;i<12;i++){let a=i*Math.PI/6;line(c,[[12*Math.sin(a),-1+12*Math.cos(a)],[10*Math.sin(a),-1+10*Math.cos(a)]],ink,1)}line(c,[[0,-9],[0,-1],[7,4]],dark,2);break;
 case'camera':box(c,-29,-20,58,42,5,g);box(c,-18,-27,23,9,3,col);box(c,15,-14,10,8,2,cream);el(c,0,1,18,18,ink);el(c,0,1,14,14,'#7eaaa9');el(c,0,1,9,9,dark);el(c,-4,-3,4,3,'#d1ece6',null);line(c,[[-23,14],[-16,14]],light,2);break;
 case'scarf':path(c,[[-28,-20],[-14,-26],[4,-4],[25,3],[18,27],[1,20],[-3,2],[-12,-5],[-9,24],[-27,22]],g);for(let i=0;i<4;i++){line(c,[[-26+i*4,17],[-26+i*4,27]],col,1.7);line(c,[[6+i*4,22],[6+i*4,30]],col,1.7)}line(c,[[-22,-14],[-9,5],[5,10],[20,13]],light,3);break;
 case'glove':path(c,[[-19,26],[-25,8],[-24,-9],[-20,-13],[-13,-5],[-13,-24],[-8,-29],[-3,-24],[-1,-14],[0,-29],[5,-31],[10,-26],[11,-14],[14,-27],[19,-27],[23,-20],[23,-5],[27,-16],[31,-12],[29,3],[20,24]],g);box(c,-18,17,37,13,3,col);stitches(c,-16,20,33,8);break;
 case'teapot':arc(c,17,-4,14,-1.6,1.7,ink,7);arc(c,17,-4,14,-1.6,1.7,light,3);path(c,[[-18,-4],[-30,-19],[-31,-5],[-19,10]],g);el(c,0,3,23,20,g);el(c,0,-16,19,5,col);el(c,0,-23,5,4,brass);arc(c,0,1,15,.15,2.9,light,2);break;
 case'umbrella':line(c,[[0,-26],[0,24],[5,29],[13,25]],ink,5);path(c,[[-30,0],[-27,-13],[-17,-23],[0,-28],[17,-23],[27,-13],[30,0],[17,-5],[7,1],[0,-3],[-8,1],[-17,-5]],g);line(c,[[0,-26],[-13,-8],[-17,-5]],light,2);line(c,[[0,-26],[13,-8],[17,-5]],light,2);break;
 case'book':box(c,-23,-29,45,59,3,g);box(c,-16,-25,36,51,2,cream);box(c,-19,-28,38,52,2,col);line(c,[[-13,-22],[-13,19]],light,2);box(c,-7,-15,21,21,2,cream);line(c,[[-4,-9],[11,-9]],col,2);line(c,[[-4,-3],[8,-3]],col,1);path(c,[[10,19],[15,19],[15,32],[12,29],[10,32]],light);break;
 case'compass':el(c,0,-20,8,9,brass);el(c,0,2,25,25,g);el(c,0,2,21,21,cream);for(let i=0;i<8;i++){let a=i*Math.PI/4;line(c,[[18*Math.cos(a),2+18*Math.sin(a)],[15*Math.cos(a),2+15*Math.sin(a)]],ink,1.3)}path(c,[[-7,9],[3,-14],[8,-5],[0,18]],col);path(c,[[-7,9],[0,18],[1,0]],dark);el(c,0,2,3,3,brass);break;
 case'letter':box(c,-30,-19,60,39,3,cream);path(c,[[-30,-19],[0,4],[30,-19]],g);line(c,[[-28,17],[-6,-3]],col,1);line(c,[[28,17],[6,-3]],col,1);el(c,0,3,6,6,col);el(c,0,3,2,2,light,null);break;
 case'boot':path(c,[[-17,-29],[14,-29],[13,-5],[24,5],[29,13],[26,24],[-22,24],[-26,18],[-16,5]],g);box(c,-24,21,53,7,3,ink);box(c,-19,-28,35,9,2,col);for(let i=0;i<4;i++){el(c,-10,-13+i*5,2,2,brass);el(c,6,-13+i*5,2,2,brass);line(c,[[-10,-13+i*5],[6,-10+i*5]],cream,1.4)}break;
 case'binoculars':box(c,-27,-18,19,44,6,g);box(c,8,-18,19,44,6,g);box(c,-11,-6,22,16,3,col);el(c,-17,23,13,6,ink);el(c,17,23,13,6,ink);el(c,-17,23,8,4,dark);el(c,17,23,8,4,dark);box(c,-23,-26,12,11,2,ink);box(c,11,-26,12,11,2,ink);break;
 case'hat':el(c,0,17,31,11,g);box(c,-19,-25,38,42,9,g);box(c,-19,1,38,11,2,ink);box(c,7,2,8,7,1,brass);line(c,[[-13,-18],[12,-18]],light,2);break;
 case'lantern':arc(c,0,-18,12,Math.PI,Math.PI*2,ink,3);path(c,[[-19,-16],[19,-16],[24,22],[-24,22]],g);box(c,-15,-10,30,28,3,'#f8c979');path(c,[[-3,15],[-8,7],[-3,-4],[5,3],[9,10],[5,15]],'#e97b43');box(c,-25,21,50,7,3,col);box(c,-20,-22,40,7,3,col);line(c,[[-10,-10],[-14,18]],light,2);line(c,[[10,-10],[14,18]],light,2);break;
 case'violin':path(c,[[-3,-30],[6,-30],[3,-9],[10,-5],[15,6],[10,13],[17,24],[11,31],[-11,31],[-17,23],[-10,12],[-15,6],[-10,-6],[-3,-9]],g);box(c,-3,-25,6,42,1,ink);line(c,[[0,-28],[0,24]],cream,1);line(c,[[-8,5],[-10,14]],ink,2);line(c,[[8,5],[10,14]],ink,2);line(c,[[15,-31],[26,31]],brass,2);break;
 case'thermos':box(c,-15,-28,30,57,7,g);box(c,-15,-30,30,13,4,col);box(c,-13,-7,26,20,2,cream);line(c,[[-6,-1],[6,-1]],dark,2);line(c,[[-6,4],[6,4]],col,2);line(c,[[-9,-17],[-9,20]],light,1.8);break;
 case'ticket':path(c,[[-28,-17],[24,-17],[24,-8],[29,-5],[27,5],[24,8],[24,17],[-28,17],[-28,8],[-24,5],[-24,-5],[-28,-8]],g);c.setLineDash([2,3]);line(c,[[13,-15],[13,15]],cream,1.5);c.setLineDash([]);box(c,-21,-10,27,20,1,cream);line(c,[[-16,-4],[2,-4]],ink,1.7);line(c,[[-16,1],[0,1]],ink,1);line(c,[[-16,6],[-4,6]],col,2);break;
 case'teddy':el(c,-15,-19,8,8,g);el(c,15,-19,8,8,g);el(c,0,11,17,20,g);el(c,-18,7,8,14,g);el(c,18,7,8,14,g);el(c,-11,25,10,7,g);el(c,11,25,10,7,g);el(c,0,-12,18,16,g);el(c,0,-7,10,7,light);el(c,-7,-15,2.2,2.2,ink,null);el(c,7,-15,2.2,2.2,ink,null);el(c,0,-9,3.5,2.8,ink,null);path(c,[[-12,1],[0,5],[12,1],[11,11],[0,7],[-11,11]],cream);break;
 case'bottle':box(c,-9,-29,18,16,4,col);box(c,-16,-17,32,46,9,g);box(c,-8,-32,16,6,2,brass);box(c,-14,-1,28,18,2,cream);path(c,[[0,2],[6,8],[0,14],[-6,8]],col,null);line(c,[[-10,-12],[-10,25]],light,2);break;
 case'suitcase':box(c,-13,-27,26,12,4,null,ink,4);box(c,-31,-19,62,45,7,g);box(c,-20,-19,8,45,2,brass);box(c,12,-19,8,45,2,brass);box(c,-8,-5,16,12,1,cream);line(c,[[-4,0],[4,0]],ink,1);stitches(c,-27,-15,54,37);break;
 case'bell':path(c,[[-22,17],[-17,10],[-15,-8],[-8,-20],[8,-20],[15,-8],[17,10],[22,17]],g);el(c,0,18,22,5,col);el(c,0,24,5,5,brass);el(c,0,-23,5,5,g);arc(c,-1,-2,10,3.4,5.1,light,2);break;
 case'brush':box(c,-8,0,16,31,5,g);box(c,-17,-28,34,32,5,col);for(let i=0;i<6;i++){line(c,[[-13+i*5,-25],[-13+i*5,-3]],cream,1.5);el(c,-13+i*5,-23,1.3,1.8,light,null)}break;
 case'apple':el(c,-10,3,17,22,g);el(c,10,3,17,22,g);el(c,0,11,20,16,g,null);line(c,[[0,-13],[2,-28]],ink,3);path(c,[[1,-24],[12,-30],[23,-26],[15,-16],[2,-18]],'#6a8b62');arc(c,-10,0,12,3.3,4.6,light,3);break;
 case'cup':arc(c,17,-3,15,-Math.PI/2,Math.PI/2,ink,7);arc(c,17,-3,15,-Math.PI/2,Math.PI/2,light,3);el(c,0,22,29,7,g);path(c,[[-22,-15],[22,-15],[18,9],[11,18],[-11,18],[-18,9]],g);el(c,0,-15,22,7,cream);el(c,0,-14,17,4,'#845437',null);line(c,[[-16,-2],[-11,9]],light,2);break;
 case'gift':box(c,-26,-17,52,43,3,g);box(c,-28,-24,56,12,2,col);box(c,-5,-24,10,50,1,cream,null);box(c,-26,-3,52,8,1,cream,null);el(c,-11,-25,12,6,light);el(c,11,-25,12,6,light);el(c,0,-25,4,5,col);break;
 case'reel':el(c,0,0,27,27,g);el(c,0,0,8,8,cream);for(let i=0;i<5;i++){let a=i*Math.PI*2/5;el(c,17*Math.cos(a),17*Math.sin(a),5,5,ink)}path(c,[[16,20],[29,23],[30,31],[9,26]],col);break;
 }
 c.restore();
}
function backdrop(c,w,h,room){const r=ROOMS[room],rand=rng(541+room*43);const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,r.palette[0]);bg.addColorStop(1,'#b99d78');c.fillStyle=bg;c.fillRect(0,0,w,h);
 // Hand-painted railway millwork: shelf runs, inlaid brass, shadowed grain and scattered paper.
 c.save();c.globalAlpha=.23;for(let i=0;i<12;i++){const x=i*w/12;line(c,[[x,0],[x,h]],'#9f795d',1);line(c,[[x+3,0],[x+3,h]],'#f8e8c8',1)}
 c.restore();
 // Each station has its own decorative backboard, drawn behind the playable items.
 c.save();c.globalAlpha=.23;
 if(room===1){for(let y=0;y<h;y+=36)for(let x=0;x<w;x+=36){c.strokeStyle='#9a7256';c.strokeRect(x,y,35,35);el(c,x+18,y+18,2.4,2.4,'#a9785d',null)}}
 else if(room===2){for(let y=10;y<h;y+=32)for(let x=10;x<w;x+=32)el(c,x,y,1.8,1.8,'#795841',null)}
 else if(room===3||room===6){for(let x=0;x<w;x+=w/5){box(c,x+6,7,w/5-12,h-14,5,'#edf2d9','#547d83',2);line(c,[[x+w/10,7],[x+w/10,h-7]],'#547d83',2);for(let k=0;k<8;k++){const dx=x+12+rand()*(w/5-24),dy=rand()*h;el(c,dx,dy,2,2,'#fff',null)}}}
 else if(room===4){for(let y=0;y<h;y+=h/r.rows){for(let x=0;x<w;x+=w/3){box(c,x+8,y+7,w/3-16,h/r.rows-12,3,null,'#806847',1.8);box(c,x+w/6-18,y+9,36,12,3,'#c89852','#806847',1)}}}
 else if(room===5){for(let x=0;x<w;x+=w/4){box(c,x+4,4,w/4-8,h-8,11,null,'#384b67',4);line(c,[[x+8,8],[x+w/4-8,8]],'#efcda1',3)}}
 else{for(let x=0;x<w;x+=w/6){box(c,x+9,7,w/6-18,h-14,3,null,'#95764d',2)}}
 c.restore();
 for(let i=0;i<r.rows;i++){const y=(i+1)*h/r.rows;const sh=Math.min(h/r.rows*.13,9);
 c.fillStyle='#5e43364b';c.fillRect(0,y-sh*1.5,w,sh*2.1);c.fillStyle=r.palette[1];c.fillRect(0,y-sh,w,sh);c.fillStyle='#f3d4a1';c.fillRect(0,y-sh,w,1.6);c.fillStyle='#5f503e';c.fillRect(0,y-2,w,2);
 // Shallow decorative label strips and shadowed shelf supports.
 for(let x=w*.08;x<w;x+=w*.32){box(c,x,y-sh-2,w*.055,sh+1,1,'#c39b63',null)}
 }
 for(let i=0;i<(room+2)*9;i++){let x=rand()*w,y=rand()*h;c.save();c.translate(x,y);c.rotate((rand()-.5)*1.2);c.globalAlpha=.18;box(c,-4,-6,8+rand()*9,10+rand()*6,1,i%2?'#eee3c2':r.palette[2],null);line(c,[[-2,0],[4,0]],'#815f50',1);c.restore()}
 // Soft directional light and aged print stipple.
 const glow=c.createRadialGradient(w*.18,h*.15,0,w*.25,h*.25,w*.9);glow.addColorStop(0,'#fffbea33');glow.addColorStop(1,'#4f342322');c.fillStyle=glow;c.fillRect(0,0,w,h);
 for(let i=0;i<Math.min(2400,w*h/90);i++){c.fillStyle=i%2?'#ffffff21':'#57504116';c.fillRect(rand()*w,rand()*h,.8,1)}
}
export class Scene{
 constructor(canvas,buttons,onFocus){this.c=canvas;this.buttons=buttons;this.ctx=canvas.getContext('2d',{alpha:false});this.scene=null;this.s=null;this.hint=-1;this.bad=-1;this.focus=-1;this.signature='';this.dirty=true;this.resize=new ResizeObserver(()=>{this.dirty=true});this.resize.observe(canvas)}
 update(s,scene,hint=-1,bad=-1,focus=-1){this.s=s;this.scene=scene;this.hint=hint;this.bad=bad;this.focus=focus;this.dirty=true}
 render(now){if(!this.s)return;const {width:w,height:h}=this.c.getBoundingClientRect();if(w<1||h<1)return;const r=ROOMS[this.s.room],dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(1900000/(w*h))),sig=w+':'+h+':'+dpr;const animate=this.hint>=0||this.bad>=0;if(sig!==this.signature){this.signature=sig;this.c.width=Math.round(w*dpr);this.c.height=Math.round(h*dpr);this.dirty=true;this.buttons.forEach((b,i)=>{const o=this.scene.objects[i];if(o){b.style.left=(o.x*100)+'%';b.style.top=(o.y*100)+'%';b.style.width=(100/r.cols*.95)+'%';b.style.height=(100/r.rows*.91)+'%'}})}
 if(!this.dirty&&!animate)return;this.dirty=false;let c=this.ctx;c.setTransform(this.c.width/w,0,0,this.c.height/h,0,0);backdrop(c,w,h,this.s.room);const size=Math.min(w/r.cols,h/r.rows)*.87;
 for(const o of this.scene.objects){const x=o.x*w,y=o.y*h,found=this.s.found.includes(o.id);if(found){c.save();c.globalAlpha=.45;el(c,x,y,size*.36,size*.25,'#fbf0c1',null);line(c,[[x-size*.16,y],[x-size*.02,y+size*.13],[x+size*.2,y-size*.16]],'#3c7060',Math.max(2,size*.06));c.restore();continue}
 if(o.id===this.hint||o.id===this.bad||o.id===this.focus){const color=o.id===this.bad?'#b33a32':o.id===this.focus?'#2a605d':'#fff7bd';c.save();c.globalAlpha=o.id===this.hint?.65+.27*Math.sin(now/140):.9;el(c,x,y,size*.49,size*.45,'#fff9d233',color,Math.max(2,size*.045));c.restore()}
 drawItem(c,o,x,y,size*o.scale,o.angle);
 }
 }
}
export function clueIcon(canvas,o){let c=canvas.getContext('2d');canvas.width=132;canvas.height=132;c.clearRect(0,0,132,132);drawItem(c,o,66,66,111,0,false)}
