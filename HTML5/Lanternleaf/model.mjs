// Original game model: route matching, bloom timing, and wave checkpoints.
export const COLORS=[
 {name:'Amber',hex:'#ffc66d',light:'#fff0b4',shape:'sun'},
 {name:'Mint',hex:'#82e9b7',light:'#d8ffdc',shape:'leaf'},
 {name:'Lilac',hex:'#c9a6ff',light:'#f1d8ff',shape:'moon'}
];
export const ROWS=[.23,.49,.75], PLANT_COST=3, UPGRADE_COST=5, MAX_HEALTH=8;
const names=['First Flight','Clover Crossing','Moonpetal Drift','Twin Trails','Windrush','The Moon Festival'];
const counts=[14,18,22,28,34,42];
function schedule(w){
 const n=counts[w],arr=[];
 for(let i=0;i<n;i++){
   const lane=w===0?(i%2):w===1?i%3:(i*2+Math.floor(i/4))%3;
   const color=w===0?(i%2):w===1?(Math.floor(i/3)+lane)%2:(i+Math.floor(i/3))%3;
   const burst=w>=3&&i%5===4;
   const prev=arr.at(-1);
   const t=1+i*48/(n-1);
   arr.push({time:burst?Math.min(t,prev.time+.65):t,lane:burst?prev.lane:lane,color:burst?prev.color:color,speed:(8.9-w*.34)});
 }
 // Last arrival spans a fixed, finite and clearly visible wave; no idle padding.
 return arr;
}
export const WAVES=names.map((name,index)=>({name,index,arrivals:schedule(index)}));
const cloneBloom=b=>b?{color:b.color,level:b.level,cool:0,pulse:0}:null;
const blank=()=>Array.from({length:9},(_,i)=>i===0?{color:0,level:1,cool:0,pulse:0}:null);
export function createRun(){return {wave:0,phase:'ready',integrity:8,nectar:7,blooms:blank(),score:0,rescued:0,missed:0,combo:0,elapsed:0,next:0,moths:[],events:[],waveRescued:0,waveMissed:0,totalActive:0};}
export function beginWave(s){
 if(s.phase!=='ready')return false;
 s.phase='playing';s.elapsed=0;s.next=0;s.moths=[];s.events=[];s.waveRescued=0;s.waveMissed=0;
 for(const b of s.blooms)if(b)b.cool=b.pulse=0;
 return true;
}
function validSlot(i){return Number.isInteger(i)&&i>=0&&i<9;}
function validColor(i){return Number.isInteger(i)&&i>=0&&i<COLORS.length;}
export function setBloom(s,i,color){
 if(!['playing','ready'].includes(s.phase)||!validSlot(i)||!validColor(color))return false;
 const b=s.blooms[i];
 if(!b){if(s.nectar<PLANT_COST)return false;s.nectar-=PLANT_COST;s.blooms[i]={color,level:1,cool:.25,pulse:.3};s.events.push({type:'plant',slot:i,color});return true;}
 if(b.color===color)return false;
 b.color=color;b.cool=Math.max(b.cool,.8);b.pulse=.3;s.events.push({type:'retune',slot:i,color});return true;
}
export function upgradeBloom(s,i){
 if(!['playing','ready'].includes(s.phase)||!validSlot(i)||s.nectar<UPGRADE_COST||s.blooms[i]?.level!==1)return false;
 s.nectar-=UPGRADE_COST;s.blooms[i].level=2;s.blooms[i].cool=0;s.blooms[i].pulse=.6;s.events.push({type:'upgrade',slot:i,color:s.blooms[i].color});return true;
}
export function forecast(s,count=3){return WAVES[s.wave].arrivals.slice(s.next,s.next+count).map(a=>({...a}));}
export function advance(s,dt){
 if(s.phase!=='playing'||!Number.isFinite(dt)||dt<=0)return;
 // Fixed-size steps keep collision/cooldown ordering deterministic even on slow frames.
 const time=Math.min(dt,.25),steps=Math.max(1,Math.ceil(time/.05));
 for(let k=0;k<steps&&s.phase==='playing';k++)step(s,time/steps);
}
function step(s,dt){
 const start=s.elapsed;s.elapsed+=dt;s.totalActive+=dt;
 const arrivals=WAVES[s.wave].arrivals;
 for(const b of s.blooms)if(b){b.cool=Math.max(0,b.cool-dt);b.pulse=Math.max(0,b.pulse-dt);}
 while(s.next<arrivals.length&&arrivals[s.next].time<=s.elapsed){
  const a=arrivals[s.next++];s.moths.push({...a,p:-Math.max(0,a.time-start)/a.speed,id:s.next});
 }
 const survivors=[];
 for(const m of s.moths){
  const old=m.p;m.p+=dt/m.speed;let caught=false;
  for(let row=0;row<3;row++){
   const slot=m.lane*3+row, b=s.blooms[slot],cross=ROWS[row];
   if(old<cross&&m.p>=cross&&b&&b.color===m.color&&b.cool<=.001){
    caught=true;b.cool=b.level===2?.38:2.75;b.pulse=.6;
    s.rescued++;s.waveRescued++;s.combo++;s.nectar+=1+(s.combo%5===0?1:0);
    s.score+=100+Math.min(5,s.combo-1)*20;
    s.events.push({type:'catch',slot,color:m.color,combo:s.combo});break;
   }
  }
  if(caught)continue;
  if(m.p>=1){s.missed++;s.waveMissed++;s.combo=0;s.integrity=Math.max(0,s.integrity-1);s.events.push({type:'miss',lane:m.lane,color:m.color});}
  else survivors.push(m);
 }
 s.moths=survivors;
 if(s.integrity<=0){s.phase='failed';s.events.push({type:'failed'});return;}
 if(s.next===arrivals.length&&s.moths.length===0){
  s.phase=s.wave===WAVES.length-1?'won':'break';
  s.events.push({type:'complete',final:s.phase==='won'});
 }
}
export function nextWave(s){
 if(s.phase!=='break'||s.wave>=WAVES.length-1)return false;
 s.wave++;s.phase='ready';s.integrity=Math.min(8,s.integrity+1);s.nectar+=2;s.elapsed=0;s.moths=[];s.next=0;
 return true;
}
export function checkpoint(s){
 return {wave:s.wave,integrity:s.integrity,nectar:s.nectar,blooms:s.blooms.map(cloneBloom),score:s.score,rescued:s.rescued,missed:s.missed,combo:s.combo,totalActive:s.totalActive};
}
export function fromCheckpoint(raw){
 const s=createRun();
 if(!raw||!Number.isInteger(raw.wave)||raw.wave<0||raw.wave>=6||!Array.isArray(raw.blooms)||raw.blooms.length!==9||
    !Number.isInteger(raw.nectar)||raw.nectar<0||!Number.isInteger(raw.integrity)||raw.integrity<1||raw.integrity>8)return s;
 if(raw.blooms.some(b=>b!==null&&(!validColor(b?.color)||![1,2].includes(b?.level))))return s;
 s.wave=raw.wave;s.blooms=raw.blooms.map(cloneBloom);s.nectar=Math.min(999,raw.nectar);s.integrity=raw.integrity;
 for(const key of ['score','rescued','missed','combo','totalActive'])if(Number.isFinite(raw[key])&&raw[key]>=0)s[key]=Math.min(raw[key],1e7);
 return s;
}
