export const ITEMS=['key','watch','camera','scarf','glove','teapot','umbrella','book','compass','letter','boot','binoculars','hat','lantern','violin','thermos','ticket','teddy','bottle','suitcase','bell','brush','apple','cup','gift','reel'];
export const COLORS=[{name:'Crimson',hex:'#b44d3d',light:'#f3aa88'},{name:'Teal',hex:'#387a76',light:'#9bd2bf'},{name:'Ochre',hex:'#c18a3a',light:'#f5d48d'},{name:'Plum',hex:'#71566c',light:'#cfa5bd'},{name:'Blue',hex:'#4d6a8d',light:'#adcae6'},{name:'Moss',hex:'#648054',light:'#c6d39a'}];
export const ROOMS=[
 {name:'The ticket office',story:'The last train has gone. Return the travelers’ first stray parcels.',cols:4,rows:5,targets:6,palette:['#f1d7a7','#bc7d53','#567e75']},
 {name:'Platform café',story:'A cup of tea, a misplaced scarf, and another bundle of keepsakes.',cols:5,rows:5,targets:8,palette:['#e9c39a','#9b584b','#658d83']},
 {name:'The porter’s store',story:'Old trunks and gleaming brass await their owners.',cols:5,rows:6,targets:10,palette:['#e6c9a1','#986c51','#69816e']},
 {name:'The winter waiting room',story:'Snow gathers beyond the glass. Find the warmer things.',cols:6,rows:6,targets:11,palette:['#d7ded6','#6b8684','#b88c6a']},
 {name:'The mail sorting office',story:'Look closer: several objects look almost alike.',cols:6,rows:7,targets:12,palette:['#e9d5ae','#a68455','#557d78']},
 {name:'The midnight sleeper',story:'The compartments are quiet, but their luggage tells a story.',cols:6,rows:7,targets:13,palette:['#c3c9c2','#566a7e','#b57d64']},
 {name:'The northern terminus',story:'One last collection before tomorrow’s first departure.',cols:6,rows:7,targets:14,palette:['#e7d6b9','#8a6757','#587d7a']}
];
export const totalTargets=ROOMS.reduce((a,r)=>a+r.targets,0);
export function rng(seed){let x=seed>>>0||42;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296}}
export function newRun(seed=Date.now()>>>0){return{seed:seed>>>0,room:0,found:[],score:0,hints:0,assisted:[],complete:false}}
export function makeRoom(seed,room){const r=ROOMS[room],rand=rng((seed^(0x9e3779b9*(room+1)))>>>0),count=r.cols*r.rows,all=[...ITEMS.flatMap((type)=>COLORS.map((_,color)=>({type,color})))];
 for(let i=all.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[all[i],all[j]]=[all[j],all[i]]}
 const objects=all.slice(0,count).map((a,i)=>({...a,id:i,x:(i%r.cols+.5+(rand()-.5)*.32)/r.cols,y:(Math.floor(i/r.cols)+.5+(rand()-.5)*.24)/r.rows,angle:(rand()-.5)*.48,scale:.78+rand()*.2}));
 // Intentionally distinct first room; denser later rooms contain same object silhouettes in other colors.
 if(room===0){const used=new Set();for(const o of objects){while(used.has(o.type))o.type=ITEMS[(ITEMS.indexOf(o.type)+1)%ITEMS.length];used.add(o.type)}}
 const ids=objects.map(o=>o.id);for(let i=ids.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
 // First clue in central visible row, not on edge.
 if(room===0){const n=ids.indexOf(9);[ids[0],ids[n]]=[ids[n],ids[0]]}
 const targets=ids.slice(0,r.targets);
 // Late stations use decoys with the same shape, sometimes a closely related color.
 if(room>=2){const chosen=new Set(targets),used=new Set(objects.map(label)),decoys=ids.slice(r.targets);for(let j=0;j<Math.min(room*2,targets.length,decoys.length);j++){const a=objects[targets[j]],b=objects[decoys[j]];if(objects.some(o=>o.id!==a.id&&o.type===a.type))continue;used.delete(label(b));for(let offset=1;offset<COLORS.length;offset++){const candidate={type:a.type,color:(a.color+offset)%COLORS.length};if(!used.has(label(candidate))){b.type=candidate.type;b.color=candidate.color;used.add(label(b));break}}}}
 return{objects,targets}
}
export function normalized(raw){if(!raw||!Number.isInteger(raw.seed)||!Number.isInteger(raw.room)||raw.room<0||raw.room>=ROOMS.length)return newRun();const s=newRun(raw.seed);s.room=raw.room;const target=makeRoom(s.seed,s.room).targets;s.found=Array.isArray(raw.found)?[...new Set(raw.found)].filter(i=>target.includes(i)):[];s.assisted=Array.isArray(raw.assisted)?[...new Set(raw.assisted)].filter(i=>target.includes(i)):[];s.hints=Math.max(0,Math.min(999,Number(raw.hints)||0));s.score=Math.max(0,Math.min(99999,Number(raw.score)||0));s.complete=s.room===ROOMS.length-1&&s.found.length===target.length;return s}
export function choose(s,room,id){if(s.complete||s.found.length===room.targets.length||s.found.includes(id))return'stale';if(!room.targets.filter(i=>!s.found.includes(i)).slice(0,3).includes(id))return'miss';s.found.push(id);s.score+=s.assisted.includes(id)?100:125;if(s.found.length===room.targets.length){s.complete=s.room===ROOMS.length-1;return s.complete?'finish':'room'}return'found'}
export function hint(s,room){const id=room.targets.find(i=>!s.found.includes(i));if(id!==undefined&&!s.assisted.includes(id)){s.hints++;s.assisted.push(id)}return id}
export function advance(s){if(s.complete||s.found.length!==ROOMS[s.room].targets)return false;s.room++;s.found=[];s.assisted=[];return true}
export function label(o){return COLORS[o.color].name+' '+o.type}
