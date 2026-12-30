import {PORTS,FLEET} from './model.mjs';
const TAU=Math.PI*2;
export class HarborScene {
 constructor(canvas){this.canvas=canvas;this.c=canvas.getContext('2d');this.rect={w:0,h:0};this.bg=document.createElement('canvas');this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(canvas);this.resize()}
 resize(){let b=this.canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(b.width<1||b.height<1)return;this.canvas.width=Math.round(b.width*d);this.canvas.height=Math.round(b.height*d);this.rect={w:this.canvas.width,h:this.canvas.height};this.bg.width=this.rect.w;this.bg.height=this.rect.h;this.paintBack()}
 get scale(){return Math.min(this.rect.w/520,this.rect.h/210)}
 transform(c){let {w,h}=this.rect;let q=Math.min(w/520,h/210);c.setTransform(q,0,0,q,(w-520*q)/2,(h-210*q)/2)}
 path(c,pts,fill,stroke){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}}
 paintBack(){let c=this.bg.getContext('2d');c.setTransform(1,0,0,1,0,0);let {w,h}=this.rect;let sea=c.createLinearGradient(0,0,w,h);sea.addColorStop(0,'#245765');sea.addColorStop(1,'#347f87');c.fillStyle=sea;c.fillRect(0,0,w,h);c.strokeStyle='#b4dfce20';c.lineWidth=1;for(let y=10;y<h;y+=28){for(let x=(y%56)*.7;x<w;x+=65){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+14,y-4,x+28,y);c.stroke()}}this.transform(c);let g=c.createLinearGradient(0,0,520,210);g.addColorStop(0,'#245765');g.addColorStop(.66,'#347f87');g.addColorStop(1,'#23515e');c.fillStyle=g;c.fillRect(0,0,520,210);
 let seed=896;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 // Engraved, gently irregular current lines.
 for(let i=0;i<180;i++){let x=rnd()*520,y=rnd()*210,w=4+rnd()*15;c.strokeStyle=i%3===0?'#91c8c344':'#c1dfc31c';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.5,y-2,x+w,y);c.stroke()}
 this.path(c,[[0,0],[170,0],[178,24],[151,48],[119,59],[71,58],[45,78],[0,70]],'#37655e','#95a984');
 this.path(c,[[0,0],[156,0],[157,22],[140,40],[111,48],[67,48],[41,69],[0,62]],'#9fae87','#c2c49e');
 this.path(c,[[0,144],[39,129],[84,139],[105,164],[95,210],[0,210]],'#9aaa83','#d1c797');
 for(let x=4;x<95;x+=14){c.fillStyle='#596d56';c.beginPath();c.ellipse(x,18+(x*3)%22,4,8,-.4,0,TAU);c.fill()}
 this.dock(c,86,60,72,18);this.dock(c,65,134,65,15);this.building(c,40,30,40,24,'#e9c894','#a66250');this.building(c,89,17,42,25,'#dfbb86','#637c71');this.building(c,17,166,40,20,'#d9b57b','#a05e4b');
 this.island(c,305,51,45,23,0);this.island(c,434,102,50,26,1);this.island(c,340,172,49,24,2);
 // compass rose and chart border.
 c.strokeStyle='#e5ecd36b';c.setLineDash([2,4]);c.strokeRect(7,7,506,196);c.setLineDash([]);
 c.save();c.translate(475,31);c.strokeStyle='#e0ead8ad';c.beginPath();c.arc(0,0,14,0,TAU);c.stroke();this.path(c,[[0,-18],[4,0],[0,4],[-4,0]],'#f4c988');this.path(c,[[0,15],[4,0],[0,-4],[-4,0]],'#d1eee1');c.fillStyle='#e0ead8';c.font='bold 9px system-ui';c.textAlign='center';c.fillText('N',0,-21);c.restore();
 c.font='600 10px system-ui';c.fillStyle='#193b3d';c.fillText('TERN QUAY',11,94);c.fillStyle='#b8ddd0';c.font='10px system-ui';c.fillText('SOUND OF THE TERNS',188,204);
 }
 dock(c,x,y,w,h){this.path(c,[[x,y],[x+w,y-7],[x+w+4,y+h-4],[x+4,y+h]],'#9f7955','#e4cd94');for(let i=5;i<w;i+=8){c.strokeStyle='#544c3e77';c.beginPath();c.moveTo(x+i,y-i*.08);c.lineTo(x+i+4,y+h-i*.08);c.stroke()}c.fillStyle='#6f5d42';for(let i=5;i<w;i+=25)c.fillRect(x+i,y-2-i*.08,4,8)}
 building(c,x,y,w,h,wall,roof){this.path(c,[[x,y+8],[x+w,y+8],[x+w,y+h],[x,y+h]],wall,'#596759');this.path(c,[[x-3,y+9],[x+w/2,y-6],[x+w+3,y+9],[x+w+3,y+13],[x-3,y+13]],roof,'#536052');c.fillStyle='#516b67';for(let i=8;i<w-6;i+=12)c.fillRect(x+i,y+h-9,5,7)}
 island(c,x,y,rx,ry,i){c.save();c.translate(x,y);this.path(c,[[-rx,-4],[-rx*.7,-ry*.8],[rx*.15,-ry],[rx*.85,-ry*.55],[rx,3],[rx*.55,ry*.74],[-rx*.2,ry],[-rx*.9,ry*.6]],'#6b927c','#b7c8a0');this.path(c,[[-rx+7,-4],[-rx*.62,-ry*.55],[rx*.1,-ry+5],[rx*.76,-ry*.45],[rx-6,3],[rx*.46,ry*.56],[-rx*.2,ry-5],[-rx*.8,ry*.45]],'#b7b88e','#d8d0a4');this.dock(c,-rx+4,ry-4,34,11);this.building(c,-17,-9,27,16,PORTS[i].color,i===2?'#9a5f4c':'#566c61');if(i===2){c.fillStyle='#f3d2aa';c.fillRect(14,-18,9,25);c.fillStyle='#b45647';c.fillRect(13,-19,11,5);this.path(c,[[11,-19],[18,-25],[25,-19]],'#934e41');c.fillStyle='#fff1ac';c.fillRect(16,-16,5,5)}else for(let j=0;j<3;j++){c.fillStyle='#58795f';c.beginPath();c.ellipse(16+j*6,-2-j*2,3,7,.4,0,TAU);c.fill()}c.fillStyle='#e8f2d7';c.font='bold 11px system-ui';c.textAlign='center';c.fillText(PORTS[i].name,0,ry+15);c.restore()}
 boat(c,x,y,color,scale=1,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);this.path(c,[[-14,-6],[9,-6],[18,0],[9,6],[-14,6],[-18,0]],'#163e42');this.path(c,[[-13,-5],[8,-5],[15,0],[8,4],[-13,4],[-15,0]],color,'#f0e0b0');c.fillStyle='#ece5c7';c.fillRect(-8,-4,7,8);c.fillStyle='#39565a';c.fillRect(-7,-3,4,6);c.fillStyle='#a06e46';for(let i=1;i<8;i+=4)c.fillRect(i,-3,3,3);c.restore()}
 draw(s,selected,boatChoice,now,anim){if(!this.rect.w)return;let c=this.c;c.setTransform(1,0,0,1,0,0);c.drawImage(this.bg,0,0);this.transform(c);
 // Indexed departures, selected destination and a cargo wake.
 const dest=[[305,51],[434,102],[340,172]];
 const o=s.active.find(v=>v.id===selected);if(o){let [x,y]=dest[o.port];c.strokeStyle='#f1cc81';c.lineWidth=2;c.setLineDash([5,6]);c.beginPath();c.moveTo(148,101);c.quadraticCurveTo(232,95,x,y);c.stroke();c.setLineDash([]);c.beginPath();c.arc(x,y,52,0,TAU);c.strokeStyle='#f5df9d99';c.lineWidth=1.2;c.stroke()}
 for(let b=0;b<3;b++){let x=135+b*25,y=111+b*14;let available=s.fleet[b]<=s.turn;c.globalAlpha=available?1:.46;if(b===boatChoice){c.strokeStyle='#f4c988';c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,21,11,0,0,TAU);c.stroke()}this.boat(c,x,y,FLEET[b].color,.75+.10*b,-.16);c.globalAlpha=1}
 if(anim&&s.last){let f=Math.min(1,(now-anim)/1000),[ex,ey]=dest[s.last.port],x=150+(ex-150)*f,y=101+(ey-101)*f-16*Math.sin(Math.PI*f);if(f<1){c.strokeStyle='#e0f0dcb8';c.lineWidth=2;c.beginPath();c.moveTo(x-27,y+3);c.lineTo(x-12,y);c.stroke();this.boat(c,x,y,FLEET[s.last.boat].color,.9,Math.atan2(ey-101,ex-150))}}
 }
}
