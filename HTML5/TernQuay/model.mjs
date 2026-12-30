export const VERSION='1.0.0';
export const PORTS=[{name:'Lark Reach',zone:'North',distance:1,color:'#e1b97a'},{name:'Fern Isles',zone:'East',distance:2,color:'#8ec6a3'},{name:'Beacon Point',zone:'Outer',distance:3,color:'#ef967a'}];
export const CARGO=[{name:'Timber',kind:'timber',color:'#d9a164'},{name:'Provisions',kind:'food',color:'#8ec6a3'},{name:'Lantern oil',kind:'oil',color:'#d8a8ec'}];
export const FLEET=[{name:'Pip',type:'Fast launch',cap:2,speed:3,cost:2,color:'#e8a371'},{name:'Marlow',type:'Coastal sloop',cap:4,speed:2,cost:3,color:'#b8dbc6'},{name:'Orison',type:'Heavy barge',cap:6,speed:1,cost:4,color:'#eacb7b'}];
export const SHIFTS=[
 {name:'Morning mail',n:6,max:3,window:10,fuel:25,target:5},
 {name:'Market run',n:7,max:4,window:10,fuel:29,target:6},
 {name:'Outer islands',n:8,max:5,window:9,fuel:35,target:7},
 {name:'Spring tide',n:9,max:6,window:9,fuel:39,target:8},
 {name:'Evening stores',n:10,max:6,window:8,fuel:42,target:9},
 {name:'Festival fleet',n:11,max:6,window:7,fuel:47,target:10}
];
function rand(seed){let n=seed;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
export function makeShift(i){let def=SHIFTS[i],r=rand(601+i*613);let queue=Array.from({length:def.n},(_,k)=>({id:k,port:k===0?0:Math.floor(r()*(i<1?2:3)),cargo:(k+i)%3,total:k===0?2:1+Math.floor(r()*def.max)}));return {i,def,queue,active:[],fleet:FLEET.map(()=>0),turn:1,fuel:def.fuel,complete:0,missed:0,dispatches:0,score:0,done:false,log:'',last:null,next:0}}
export function startShift(i){let s=makeShift(i);reveal(s);return s}
function reveal(s){while(s.active.length<3&&s.next<s.queue.length){let o=s.queue[s.next++];s.active.push({...o,left:o.total,due:s.turn+s.def.window+(o.port===2?1:0)})}}
export function eta(o,b){return Math.ceil(PORTS[o.port].distance*2/FLEET[b].speed)}
export function cost(o,b){return FLEET[b].cost+(o.port===2?1:0)}
export function options(s,o,b){if(!o||!FLEET[b])return null;let e=eta(o,b),c=cost(o,b),load=Math.min(o.left,FLEET[b].cap);return {eta:e,cost:c,load,ready:s.fleet[b]<=s.turn,ontime:s.turn+e<=o.due,afford:s.fuel>=c,valid:!s.done&&s.fleet[b]<=s.turn&&s.turn+e<=o.due&&s.fuel>=c&&o.left>0}}
export function recommend(s,o){let choices=FLEET.map((_,b)=>({b,p:options(s,o,b)})).filter(x=>x.p?.valid);choices.sort((a,b)=>(a.p.cost/a.p.load-b.p.cost/b.p.load)||a.p.eta-b.p.eta);return choices[0]?.b??-1}
export function settle(s){const gone=s.active.filter(o=>s.turn+Math.min(...FLEET.map((_,b)=>eta(o,b)))>o.due);if(gone.length){s.missed+=gone.length;s.active=s.active.filter(o=>!gone.includes(o));s.log=gone.length+' contract'+(gone.length>1?'s':'')+' missed the tide window.'}reveal(s);if(!s.active.length&&s.next===s.queue.length||s.fuel<2){if(s.fuel<2){s.missed+=s.active.length+s.queue.length-s.next;s.active=[];s.next=s.queue.length}s.done=true;s.score=s.complete*100+s.fuel*3-s.missed*15}}
export function dispatch(s,id,b){let o=s.active.find(x=>x.id===id),p=options(s,o,b);if(!p?.valid)return false;s.fuel-=p.cost;s.dispatches++;s.fleet[b]=s.turn+p.eta+1;o.left-=p.load;s.last={port:o.port,boat:b,cargo:o.cargo,load:p.load};let finished=o.left===0;s.log=FLEET[b].name+' sent '+p.load+' '+CARGO[o.cargo].name.toLowerCase()+' to '+PORTS[o.port].name+(finished?' — contract secured.':'. More cargo needed.');if(finished){s.complete++;s.active=s.active.filter(x=>x!==o)}s.turn++;settle(s);return true}
export function advance(s){if(s.done)return false;s.turn++;s.log='Tide advanced one turn. Fleet returns update.';settle(s);return true}
export const success=s=>s.done&&s.complete>=s.def.target;
export function cleanProgress(raw){try{if(typeof raw==='string')raw=JSON.parse(raw)}catch{raw=null}let next=Number.isInteger(raw?.next)?Math.max(0,Math.min(6,raw.next)):0;return {next,best:SHIFTS.map((_,i)=>Number.isFinite(raw?.best?.[i])&&raw.best[i]>=0?Math.min(3000,Math.round(raw.best[i])):null)}}
export function record(p,s){if(!success(s))return p;let q=cleanProgress(p);q.next=Math.max(q.next,s.i+1);q.best[s.i]=Math.max(q.best[s.i]??0,s.score);return q}
export function greedy(s){let cand=[];for(const o of s.active)for(let b=0;b<3;b++){let p=options(s,o,b);if(p.valid)cand.push({id:o.id,b,c:p.cost/p.load,urgent:o.due-s.turn,full:p.load===o.left,eta:p.eta})}cand.sort((a,b)=>Number(b.full)-Number(a.full)||a.urgent-b.urgent||a.c-b.c||a.eta-b.eta);return cand[0]??null}
