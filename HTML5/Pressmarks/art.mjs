// Original engraved-style illustrations, drawn directly onto the game canvas.
export function drawPlate(canvas,edition,progress,color){
 const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
 const d=Math.min(2,devicePixelRatio||1,Math.sqrt(1200000/(r.width*r.height)));
 canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);
 const ctx=canvas.getContext('2d');
 // Fit the engraving with bounded aspect correction rather than stretching its motifs.
 let sx=canvas.width/600,sy=canvas.height/320;
 if(sx>sy*1.45)sx=sy*1.45;
 if(sy>sx*1.2)sy=sx*1.2;
 ctx.fillStyle='#f1e6c9';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.save();
 ctx.translate((canvas.width-600*sx)/2,(canvas.height-320*sy)/2);ctx.scale(sx,sy);
 const W=600,H=320;let seed=19847+edition*131;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 ctx.fillStyle='#f1e6c9';ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='rgba(126,105,66,.14)';ctx.lineWidth=.6;
 for(let i=0;i<260;i++){let x=random()*W,y=random()*H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2+random()*8,y+random());ctx.stroke()}
 ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineCap='round';ctx.lineJoin='round';
 const path=(points,fill=false,w=2)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(fill){ctx.closePath();ctx.fill()}else{ctx.lineWidth=w;ctx.stroke()}};
 const arc=(x,y,rx,ry,rot=0,fill=false,w=2)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,Math.PI*2);if(fill)ctx.fill();else{ctx.lineWidth=w;ctx.stroke()}};
 const line=(x,y,x2,y2,w=2)=>path([[x,y],[x2,y2]],false,w);
 const hatch=(x,y,w,h,space=9)=>{ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();for(let k=-h;k<w+h;k+=space)line(x+k,y+h,x+k+h,y,.8);ctx.restore()};
 const hills=(y)=>{path([[0,y],[80,y-24],[158,y-56],[240,y-22],[310,y-49],[380,y-14],[470,y-51],[600,y-18]],false,1.5)};
 const star=(x,y,s)=>{line(x-s,y,x+s,y,1.2);line(x,y-s,x,y+s,1.2);line(x-s*.6,y-s*.6,x+s*.6,y+s*.6,.9);line(x-s*.6,y+s*.6,x+s*.6,y-s*.6,.9)};
 ctx.save();ctx.beginPath();ctx.rect(17,17,566,286);ctx.clip();
 if(edition===0){
  // Stall awning, basket, fruit and crate.
  path([[105,147],[154,60],[446,60],[495,147]],false,3);
  for(let i=0;i<8;i++){if(i%2===0)path([[154+i*36.5,60],[154+(i+1)*36.5,60],[105+(i+1)*48.75,147],[105+i*48.75,147]],true);else hatch(109+i*48,63,43,77,11)}
  line(124,147,124,278,6);line(476,147,476,278,6);line(80,278,520,278,4);
  path([[152,227],[288,227],[276,271],[165,271],[152,227]],false,4);hatch(164,230,112,40,8);
  for(let i=0;i<6;i++){arc(170+i*19,217-(i%2)*7,14,15,0,true);line(171+i*19,202-(i%2)*7,178+i*19,193-(i%2)*7,2)}
  path([[320,228],[445,228],[445,271],[320,271],[320,228]],false,4);
  for(let i=0;i<4;i++){arc(337+i*28,218,13,17,-.25,false,3);line(337+i*28,201,341+i*28,192)}
  hatch(321,230,123,38,9);line(321,249,445,249,3);
 }else if(edition===1){
  // Glasshouse with potted stems and climbing flowers.
  path([[82,275],[82,119],[300,42],[518,119],[518,275],[82,275]],false,4);line(82,119,518,119,3);line(300,42,300,275,2);
  for(let i=1;i<6;i++)line(82+i*72.66,119,82+i*72.66,275,1.8);
  for(let i=0;i<5;i++){let x=137+i*82;path([[x-22,246],[x+22,246],[x+15,274],[x-15,274],[x-22,246]],true);
   line(x,245,x+(i%2?14:-9),157+i%3*11,2.5);
   for(let j=0;j<4;j++){arc(x+(j%2?-14:14),232-j*16,17,6,j%2?.6:-.6,true)}
   for(let j=0;j<5;j++){let a=j*6.283/5;arc(x+Math.cos(a)*13,158+i%3*11+Math.sin(a)*13,9,5,a,true)}
  }
  hatch(86,125,47,115,15);
 }else if(edition===2){
  // Two sailboats, breakwater and lighthouse.
  hills(117);for(let y=168;y<290;y+=13){for(let x=22+(y%3)*7;x<580;x+=40){line(x,y,x+22,y,1)}}
  path([[65,225],[230,225],[205,249],[93,249]],true);line(145,222,145,76,4);path([[151,84],[215,213],[151,213]],true);path([[139,107],[89,213],[139,213],[139,107]],false,2);hatch(112,165,23,43,8);
  path([[292,235],[418,235],[399,253],[313,253]],true);line(357,232,357,125,3);path([[362,132],[406,226],[362,226]],true);
  path([[461,248],[577,248],[570,279],[445,279]],true);path([[483,248],[492,100],[519,100],[528,248]],false,4);hatch(493,143,29,45,6);path([[483,100],[505,67],[528,100]],true);rectLight();
  function rectLight(){ctx.strokeRect(491,101,29,20);line(505,102,505,120);line(520,108,562,91,1);line(520,113,570,112,1)}
 }else if(edition===3){
  // Layered peaks, pines and a switchback.
  path([[20,217],[151,48],[274,210],[355,90],[572,219]],false,4);path([[110,101],[151,48],[191,101],[168,90],[151,103],[135,90]],false,2);
  path([[20,238],[117,192],[198,221],[312,173],[404,237],[482,201],[584,247]],true);
  ctx.fillStyle='#f1e6c9';path([[252,300],[305,272],[373,257],[337,242],[401,226],[386,226],[316,243],[349,257],[291,271],[222,300]],true);ctx.fillStyle=color;
  for(let i=0;i<9;i++){let x=35+i*66,y=235+(i%3)*18;line(x,y,x,y-39,2);for(let j=0;j<3;j++)path([[x,y-55+j*11],[x-13-j*4,y-29+j*11],[x+13+j*4,y-29+j*11]],true)}
 }else if(edition===4){
  // Workbench, thread spool, plane, shears and mallet.
  line(36,259,564,259,5);line(54,273,550,273,2);hatch(62,276,477,18,9);
  path([[86,204],[217,204],[235,235],[224,255],[72,255],[65,234]],false,4);hatch(78,233,145,17,7);path([[114,205],[122,181],[159,181],[173,205]],true);
  arc(301,115,41,15,0,false,3);arc(301,221,41,15,0,false,3);line(260,115,260,221,3);line(342,115,342,221,3);
  hatch(264,125,74,93,5);path([[322,220],[375,242],[420,229],[433,207]],false,2);
  ctx.save();ctx.translate(458,145);ctx.rotate(-.55);ctx.fillRect(-10,-8,20,104);ctx.strokeRect(-64,-33,128,48);hatch(-60,-30,120,42,8);ctx.restore();
  arc(417,244,12,10,.2,false,3);arc(448,244,12,10,-.2,false,3);line(427,235,465,180,3);line(441,235,400,180,3)
 }else{
  // Crescent moon, star map, observatory and comet.
  ctx.save();ctx.translate(150,104);arc(0,0,56,56,0,true);ctx.fillStyle='#f1e6c9';arc(24,-13,53,53,0,true);ctx.restore();ctx.fillStyle=color;
  for(let i=0;i<18;i++)star(52+random()*494,27+random()*157,3+random()*6);
  path([[377,74],[542,36],[425,82],[542,53],[432,97]],false,1.8);arc(388,81,17,17,-.2,true);
  path([[52,271],[140,221],[227,271],[309,227],[404,274],[480,230],[560,274]],false,3);
  ctx.fillRect(267,213,102,68);ctx.beginPath();ctx.arc(318,213,51,Math.PI,0);ctx.fill();ctx.fillStyle='#f1e6c9';ctx.fillRect(307,231,22,50);ctx.fillStyle=color;line(319,162,359,111,5);line(349,115,371,132,5);
  hatch(24,280,552,18,7);
 }
 // Ink progressively reveals registered impressions, in six visible bands.
 if(progress<6){const covered=6-progress;for(let i=0;i<covered;i++){const x=17+(progress+i)*566/6;ctx.fillStyle='rgba(241,230,201,.72)';ctx.fillRect(x,17,566/6,286);ctx.strokeStyle='rgba(112,91,61,.22)';ctx.setLineDash([4,5]);line(x,20,x,300,.8);ctx.setLineDash([])}}
 ctx.restore();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.strokeRect(12,12,576,296);ctx.lineWidth=.8;ctx.strokeRect(17,17,566,286);ctx.restore();
}
