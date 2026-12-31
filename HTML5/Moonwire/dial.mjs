import {CHANNELS,packet,width,delta} from './model.mjs';
const TAU=2*Math.PI;const ang=t=>TAU*t-Math.PI/2;const pol=(r,t)=>[Math.cos(ang(t))*r,Math.sin(ang(t))*r];
function circle(c,r,fill,stroke,w=1){c.beginPath();c.arc(0,0,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function path(c,pts,color,w=1,fill=false){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));if(fill){c.closePath();c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.lineWidth=w;c.stroke()}}
function font(c,t,x,y,size,color,weight='400',align='center'){c.fillStyle=color;c.font=weight+' '+size+'px system-ui';c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y)}
const CONST=[
 [[-40,26],[-35,-22],[-5,-59],[22,-23],[50,24],[14,52],[-40,26],[22,-23],[-5,-59],[14,52],[-35,-22],[50,24],[-13,12],[29,6],[0,0]],
 [[-52,8],[-16,-50],[34,-45],[55,8],[9,45],[-52,8],[9,45],[34,-45],[-16,-50],[9,-4],[-31,15],[45,18],[8,22],[-5,-18],[0,0]],
 [[-58,26],[-49,-20],[-22,5],[0,-50],[22,5],[49,-20],[58,26],[-58,26],[-40,41],[40,41],[58,26],[0,-50],[-22,5],[22,5],[0,0]],
 [[-55,42],[-27,3],[8,-17],[44,-49],[57,-27],[15,13],[-9,31],[-55,42],[44,-49],[31,-34],[57,-27],[8,-17],[15,13],[-27,3],[0,0]],
 [[-30,48],[-42,11],[-27,-37],[0,-55],[27,-37],[42,11],[30,48],[-30,48],[-14,-23],[14,-23],[20,27],[-20,27],[-14,-23],[14,-23],[0,0]],
 [[-30,-49],[-51,-24],[-56,6],[-39,38],[-12,53],[27,39],[45,16],[13,20],[-7,1],[-7,-22],[10,-44],[-30,-49],[28,0],[42,-16],[0,0]]
];
export class TunerDial{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.bg=document.createElement('canvas');this.last='';this.resize()}
 resize(){const r=this.canvas.getBoundingClientRect();let d=Math.min(devicePixelRatio||1,2,Math.sqrt(1400000/Math.max(1,r.width*r.height)));let w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(w===this.canvas.width&&h===this.canvas.height&&this.bg.width===w)return;this.canvas.width=this.bg.width=w;this.canvas.height=this.bg.height=h;this.w=w;this.h=h;this.scale=Math.min(w,h)/610;this.paintBase()}
 tx(c){c.translate(this.w/2,this.h/2);c.scale(this.scale,this.scale)}
 paintBase(){let c=this.bg.getContext('2d');let g=c.createRadialGradient(this.w*.5,this.h*.45,0,this.w*.5,this.h*.5,Math.max(this.w,this.h)*.66);g.addColorStop(0,'#2c465a');g.addColorStop(.64,'#172b3b');g.addColorStop(1,'#0b1823');c.fillStyle=g;c.fillRect(0,0,this.w,this.h);
 c.save();this.tx(c);
 // Original art deco radio receiver: curved chassis, fine metal engravings and screws.
 c.strokeStyle='#557385';c.lineWidth=1;for(let k=0;k<4;k++){let y=-194+k*129;for(let side of [-1,1]){let x=side*270;path(c,[[x,y],[side*235,y],[side*223,y-11]],'#53738770',1.2);circleAt(c,x,y,3,'#9bb1b1')}}
 let brass=c.createLinearGradient(-255,-240,230,240);brass.addColorStop(0,'#c0a27b');brass.addColorStop(.18,'#715b4b');brass.addColorStop(.36,'#e3c392');brass.addColorStop(.5,'#514b46');brass.addColorStop(.72,'#c89e6a');brass.addColorStop(1,'#3a3940');circle(c,269,'#0a1620','#678394',1.2);circle(c,263,brass,'#b8a281',1.5);circle(c,253,'#12212b','#e1bf8a',1);circle(c,246,'#253d4a','#34454c',2);
 let glass=c.createRadialGradient(-45,-60,1,0,0,242);glass.addColorStop(0,'#2e4b58');glass.addColorStop(.55,'#142e3b');glass.addColorStop(1,'#0b232f');circle(c,238,glass,'#7a928d',1.5);
 for(let r of [224,195,149,119,86])circle(c,r,null,'#668a93'+(r===224?'bd':'42'),1);
 for(let i=0;i<72;i++){let t=i/72,major=i%6===0;path(c,[pol(major?210:218,t),pol(231,t)],major?'#d6c8a3':'#7c9fa5',major?2.4:1)}
 for(let i=0;i<12;i++){let p=pol(193,i/12);font(c,String(i*30).padStart(3,'0'),p[0],p[1],13,'#b3c1b3','600')}
 for(let i=0;i<6;i++){let p=pol(259,i/6+.0833);circleAt(c,...p,4,'#4c4439','#e8c58c');path(c,[[p[0]-2,p[1]-1.3],[p[0]+2,p[1]+1.3]],'#e0c191',.75)}
 circle(c,158,null,'#527983',1.4);circle(c,143,'#0d2735','#819a94',1);circle(c,138,null,'#344d59',1);for(let i=0;i<24;i++){let p=pol(130,i/24);circleAt(c,...p,1.5,'#647f85')}
 // Inner scope crosshair and thin orbital traces.
 path(c,[[-116,0],[116,0]],'#57727b45');path(c,[[0,-116],[0,116]],'#57727b45');for(let r of [35,70,105])circle(c,r,null,'#597a8233',.75)
 font(c,'M O O N W I R E',0,-100,11,'#9ebcb9','600');font(c,'R E C E I V E R',0,101,10,'#8ba5a6','600');
 c.restore()}
 draw(s,flight=''){let c=this.ctx;if(!this.w||!this.h)return;c.drawImage(this.bg,0,0);c.save();this.tx(c);let p=packet(s),color=CHANNELS[p.channel].color,band=width(s);
 // band on the outer radial meter, narrower bright perfect zone.
 let a=ang(s.target-band),b=ang(s.target+band);c.beginPath();c.arc(0,0,179,a,b);c.lineCap='round';c.strokeStyle=color+'38';c.lineWidth=37;c.stroke();c.strokeStyle=color;c.lineWidth=17;c.stroke();c.beginPath();c.arc(0,0,179,ang(s.target-band*.30),ang(s.target+band*.30));c.strokeStyle='#fff0cb';c.lineWidth=8;c.stroke();c.lineCap='butt';
 for(let t of [s.target-band,s.target+band])path(c,[pol(157,t),pol(203,t)],color,2.5);
 // needle with luminous tip and engraved counterbalance
 let tip=pol(211,s.phase),r1=pol(151,s.phase),r2=pol(140,s.phase),back=pol(155,s.phase+.5);path(c,[back,r1], '#a3c2c56b',1.2);path(c,[r2,tip], '#ecd7aa',3.5);circleAt(c,...tip,6,delta(s.phase,s.target)<=band?color:'#f6dbac','#ffedc4');path(c,[pol(214,s.phase),pol(225,s.phase+.008),pol(225,s.phase-.008)],'#ffedc4',1,true)
 // A unique constellation is woven by each successful packet.
 let shape=CONST[s.index],done=Math.min(s.count,shape.length);if(done>1){path(c,shape.slice(0,done).map(([x,y])=>[x*1.48,y*1.48]),'#7eead5',1.6)}
 shape.forEach(([x,y],i)=>{let on=i<done;circleAt(c,x*1.48,y*1.48,on?3.8:2.2,on?'#bdf9e8':'#50666e',on?'#ecffee':undefined);if(i===done){circleAt(c,x*1.48,y*1.48,6,null,color)}})
 if(done===0){font(c,'ACQUIRE',0,7,21,'#cfe2d5','700');font(c,'SIGNAL',0,30,12,'#92a7ad','600')}
 if(s.done){circle(c,129,null,'#b2f3cc',3);font(c,'LINKED',0,83,12,'#d4f5c9','700')}
 // diagonal glass reflection, not covering target.
 c.save();c.beginPath();c.arc(0,0,237,0,TAU);c.clip();let shine=c.createLinearGradient(-175,-180,185,155);shine.addColorStop(0,'#ffffff00');shine.addColorStop(.43,'#ffffff00');shine.addColorStop(.48,'#d1edff0d');shine.addColorStop(.55,'#ffffff03');shine.addColorStop(.58,'#ffffff00');c.fillStyle=shine;c.fillRect(-240,-240,480,480);c.restore();c.restore()}
}
function circleAt(c,x,y,r,fill,stroke){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}}
