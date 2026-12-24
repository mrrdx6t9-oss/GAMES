// Original flight rules. All flight coordinates are normalized to the field.
export const VERSION='0.9.1';
export const ROUTES=[
 {name:'Amber Reach',sub:'Learn the lift',palette:['#f2cd91','#e58478','#5d9b91','#345966','#183843'],wind:0.018,ap:.123,goal:8,count:15,gap:3.64,pattern:0},
 {name:'Saffron Shoals',sub:'Choose the golden lanes',palette:['#ffcb81','#f5a568','#a18073','#676a6d','#384e58'],wind:.035,ap:.112,goal:9,count:15,gap:3.65,pattern:1},
 {name:'Glasswater Pass',sub:'Find a path between lifts',palette:['#d2e6db','#8dc4c7','#7198a6','#44778a','#30546a'],wind:.048,ap:.103,goal:9,count:15,gap:3.66,pattern:2},
 {name:'Mulberry Drift',sub:'Counter the crosswind',palette:['#ecc9d7','#d99cb0','#8c7fb2','#626299','#423d72'],wind:.061,ap:.094,goal:10,count:15,gap:3.67,pattern:3},
 {name:'Jade Updraft',sub:'Thread the moving rings',palette:['#d7ebc0','#7bbfa9','#63a5a1','#366c73','#224950'],wind:.075,ap:.085,goal:10,count:15,gap:3.68,pattern:4},
 {name:'Aurora Crown',sub:'Complete the relay',palette:['#d0d4ed','#ae96c8','#7288aa','#536b92','#2c3b62'],wind:.086,ap:.078,goal:11,count:15,gap:3.69,pattern:5}
];
export const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
function rng(seed){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
export function buildRoute(index){
 const r=ROUTES[index], rand=rng(11337+index*8633);let y=.5,time=2.20;
 const gates=Array.from({length:r.count},(_,i)=>{
  const delta=i===0?0:((rand()-.5)*.44+Math.sin(i*1.26+index)*.12);
  y=clamp(y+delta,.21,.79);
  if(i===0)y=.5;
  if(i===1&&index===0)y=.35;
  if(i===2&&index===0)y=.66;
  if(i>0)time+=r.gap+(i%4===0?.12:0);
  const fork=(index>0&&i%4===2)||(index===0&&i>6&&i%5===2);
  const options=[{y,ap:r.ap,value:1,gold:false,phase:rand()*6.28}];
  if(fork){let alt=y>.5?y-.29:y+.29;options.push({y:alt,ap:r.ap*.62,value:2,gold:true,phase:rand()*6.28})}
  return {id:i,time,options,osc:i>0&&index>=3?(index-2)*.011*(i%3===1?1.5:1):0};
 });
 return {...r,index,gates,duration:gates.at(-1).time+1.05};
}
export function center(g,opt,t){return clamp(opt.y+Math.sin(t*1.48+opt.phase)*g.osc,.13,.87)}
export function drift(r,t){return r.wind*(.65*Math.sin(t*.68+r.index)+.35*Math.sin(t*1.51+r.index*.3))}
export function createFlight(index){
 const route=buildRoute(index);
 return {route,t:0,y:.5,target:.5,vy:0,next:0,hits:0,points:0,combo:0,bestCombo:0,results:[],done:false};
}
export function step(f,dt){
 if(f.done)return [];
 dt=clamp(dt,0,.05); const prev=f.t;f.t+=dt;
 // Spring-guided movement with actual inertia and bounded physical wind.
 const accel=(f.target-f.y)*24-f.vy*8+drift(f.route,f.t)*13;
 f.vy=clamp(f.vy+accel*dt,-1.35,1.35);
 f.y=clamp(f.y+f.vy*dt,.10,.90);
 const events=[];
 while(f.next<f.route.gates.length&&f.route.gates[f.next].time<=f.t){
  const g=f.route.gates[f.next],hits=g.options.filter(o=>Math.abs(center(g,o,g.time)-f.y)<=o.ap);
  const hit=hits.sort((a,b)=>b.value-a.value)[0]||null;
  if(hit){f.hits++;f.combo++;f.bestCombo=Math.max(f.bestCombo,f.combo);f.points+=hit.value*100+Math.min(f.combo-1,5)*20;}
  else f.combo=0;
  const result={id:g.id,hit:!!hit,gold:!!hit?.gold,value:hit?.value??0};
  f.results.push(result);f.next++;events.push(result);
 }
 if(f.t>=f.route.duration){f.done=true;f.t=f.route.duration;}
 return events;
}
export function medals(f){return f.hits<f.route.goal?0:f.hits===f.route.count?3:f.hits>=f.route.goal+2?2:1}
export function cleanProgress(value){
 let p;try{p=typeof value==='string'?JSON.parse(value):value}catch{}
 const completed=Array.from({length:ROUTES.length},(_,i)=>{
  const entry=p?.completed?.[i];return entry&&Number.isInteger(entry.medals)&&entry.medals>=1&&entry.medals<=3&&Number.isInteger(entry.score)?{medals:entry.medals,score:clamp(entry.score,0,5000)}:null
 });
 let index=completed.findIndex(x=>!x);if(index<0)index=ROUTES.length;
 return {index,completed};
}
export function saveResult(p,f){
 if(!medals(f))return p;
 const next=cleanProgress(p),i=f.route.index,before=next.completed[i];
 next.completed[i]={medals:Math.max(before?.medals||0,medals(f)),score:Math.max(before?.score||0,f.points)};
 return cleanProgress(next);
}
