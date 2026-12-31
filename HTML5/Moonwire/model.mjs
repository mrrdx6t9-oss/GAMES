export const VERSION='1.0.0';
export const CHANNELS=[{name:'LOW',key:'1',shape:'triangle',color:'#ffb86b'},{name:'MID',key:'2',shape:'square',color:'#84e8db'},{name:'HIGH',key:'3',shape:'diamond',color:'#d8a8ff'}];
export const STATIONS=[
 {name:'Harbor light',region:'Coastal array',period:6.65,width:.126,points:15,dir:1,pattern:'Beacon'},
 {name:'Mistral ridge',region:'Mountain array',period:6.35,width:.102,points:15,dir:1,pattern:'Kite'},
 {name:'Saffron belt',region:'Desert array',period:6.05,width:.089,points:15,dir:-1,pattern:'Crown'},
 {name:'Polar arc',region:'Winter array',period:5.8,width:.081,points:15,dir:1,pattern:'Comet'},
 {name:'Silver basin',region:'Highland array',period:5.5,width:.073,points:15,dir:-1,pattern:'Lantern'},
 {name:'Moonwire center',region:'Orbital array',period:5.2,width:.062,points:15,dir:1,pattern:'Moon'}
];
export const mod=x=>((x%1)+1)%1;
export const delta=(a,b)=>Math.abs(mod(a-b+.5)-.5);
function random(seed){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
export function makeStation(index){if(!STATIONS[index])throw Error('Invalid station');let def=STATIONS[index],r=random(671117+index*1951),packets=Array.from({length:def.points},(_,i)=>{let dir=index===5&&i%4===3?-1:def.dir;return{channel:i===0&&index===0?1:Math.floor(r()*3),gap:i===0?.035:.52+r()*.19,dir}});let s={index,def,packets,phase:0,target:0,count:0,score:0,combo:0,bestCombo:0,misses:0,attemptMiss:0,perfect:0,elapsed:0,done:false,started:false,feedback:'Select the lit channel when the needle enters the band.'};setTarget(s);return s}
function setTarget(s){let p=s.packets[s.count];s.target=mod(s.phase+p.dir*p.gap);s.attemptMiss=0}
export const packet=s=>s.packets[Math.min(s.count,s.packets.length-1)];
export function width(s){return Math.min(.18,s.def.width+(s.attemptMiss*.027)+(s.count===0&&s.index===0?.04:0))}
export function tick(s,ms){if(s.done||!Number.isFinite(ms)||ms<0)return; s.phase=mod(s.phase+packet(s).dir*ms/(s.def.period*1000));if(s.started)s.elapsed+=ms}
export function lock(s,channel){if(s.done||!Number.isInteger(channel)||channel<0||channel>2)return null;s.started=true;const p=packet(s),distance=delta(s.phase,s.target),margin=width(s);
 if(channel!==p.channel||distance>margin){s.misses++;s.attemptMiss++;s.combo=0;s.feedback=channel!==p.channel?'Wrong channel — follow the packet symbol.':'Outside the band — try the next pass.';return{kind:'miss',reason:channel!==p.channel?'channel':'timing'}}
 const perfect=distance<=margin*.30;const base=perfect?140:90;s.combo++;s.bestCombo=Math.max(s.combo,s.bestCombo);s.score+=base+Math.min(s.combo-1,9)*4;if(perfect)s.perfect++;s.count++;s.feedback=perfect?'PRECISION LOCK — signal woven.':'LOCKED — signal woven.';if(s.count===s.def.points){s.done=true;return{kind:'complete',perfect}}setTarget(s);return{kind:'hit',perfect}}
export function cleanProgress(raw){try{if(typeof raw==='string')raw=JSON.parse(raw)}catch{raw=null}return{next:Number.isInteger(raw?.next)?Math.max(0,Math.min(6,raw.next)):0,bests:STATIONS.map((_,i)=>Number.isFinite(raw?.bests?.[i])&&raw.bests[i]>=0?Math.min(9999,Math.round(raw.bests[i])):null)}}
export function record(progress,s){let p=cleanProgress(progress);if(!s.done)return p;p.next=Math.max(p.next,s.index+1);p.bests[s.index]=Math.max(p.bests[s.index]??0,s.score);return p}
