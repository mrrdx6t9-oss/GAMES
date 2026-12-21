// Original deterministic two-current circuit puzzles.
export const LEVELS=Array.from({length:18},(_,i)=>({
  n:i<3?3:i<8?4:i<14?5:6,
  dual:i>=8,seed:0x42cde9+i*9267,
  name:['First Light','Harbour Steps','Sea Wall','Brass Lock','Gull Passage','Low Water','Moonlit Pier','Glass Reef','Twin Tides','Channel Crossing','Salt Garden','Cobalt Gate','Lantern District','Moon Basin','Deepwater Vault','Storm Corridor','North Star','The Last Beacon'][i]
}));
const DIR=[[-1,0],[0,1],[1,0],[0,-1]];
export function rotate(mask,times=1){times=((times%4)+4)%4;return ((mask<<times)|(mask>>(4-times)))&15}
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function neighbor(k,d,n){let r=Math.floor(k/n)+DIR[d][0],c=k%n+DIR[d][1];return r>=0&&r<n&&c>=0&&c<n?r*n+c:-1}
export function makeLevel(index){
 const spec=LEVELS[index],{n,dual,seed}=spec, rand=rng(seed),size=n*n;
 const solution=Array(size).fill(0),owner=Array(size).fill(0), sources=dual?[0,size-1]:[0];
 sources.forEach((k,i)=>owner[k]=i+1);
 let count=sources.length;
 // Randomized multi-source Prim forest: two independent current regions at higher levels.
 while(count<size){
  const edges=[];
  for(let k=0;k<size;k++)if(owner[k])for(let d=0;d<4;d++){
   const to=neighbor(k,d,n);if(to>=0&&!owner[to])edges.push([k,d,to]);
  }
  const [k,d,to]=edges[Math.floor(rand()*edges.length)];
  owner[to]=owner[k];solution[k]|=1<<d;solution[to]|=1<<((d+2)%4);count++;
 }
 const tiles=solution.map((mask,k)=>{
  const source=sources.indexOf(k)+1, leaf=(mask&(mask-1))===0;
  return {source,target:!source&&leaf?owner[k]:0,fixed:!!source||(index>=5&&!leaf&&rand()<.10)};
 });
 const options=solution.map((m,k)=>tiles[k].fixed?m:rotate(m,Math.floor(rand()*4)));
 const start=solution.slice();
 const eligible=tiles.map((t,k)=>!t.fixed&&options[k]!==solution[k]?k:-1).filter(k=>k>=0);
 // Guarantee a gentle first board with a few broken joints, then more scrambled boards.
 for(let i=eligible.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[eligible[i],eligible[j]]=[eligible[j],eligible[i]]}
 const scramble=index===0?Math.min(3,eligible.length):index===1?Math.min(5,eligible.length):eligible.length;
 for(const k of eligible.slice(0,scramble))start[k]=options[k];
 if(analyze({n,tiles},start).won){const k=tiles.findIndex((t,i)=>!t.fixed&&rotate(solution[i])!==solution[i]);start[k]=rotate(solution[k]);}
 let par=0;
 for(let k=0;k<size;k++){let m=start[k],turns=0;while(m!==solution[k]&&turns<4){m=rotate(m);turns++}par+=turns;}
 return {...spec,index,tiles,solution,start,par};
}
export function analyze(l,state){
 const {n,tiles}=l,size=n*n,colors=Array(size).fill(0);let leaks=0;
 const adj=Array.from({length:size},()=>[]);
 for(let k=0;k<size;k++)for(let d=0;d<4;d++)if(state[k]&(1<<d)){
  const to=neighbor(k,d,n);if(to<0||!(state[to]&(1<<((d+2)%4))))leaks++;
  else adj[k].push(to);
 }
 tiles.forEach((t,k)=>{if(!t.source)return;const seen=new Set([k]),queue=[k];
  for(let i=0;i<queue.length;i++){const at=queue[i];colors[at]|=t.source;for(const to of adj[at])if(!seen.has(to)){seen.add(to);queue.push(to)}}
 });
 let powered=0,lit=0,total=0,mixed=0;
 colors.forEach((c,k)=>{if(c===3)mixed++;else if(c)powered++;
  if(tiles[k].target){total++;if(c===tiles[k].target)lit++;}
 });
 return {colors,leaks,lit,total,powered,mixed,won:leaks===0&&mixed===0&&powered===size&&lit===total};
}
export function hint(l,state){return l.tiles.findIndex((t,k)=>!t.fixed&&state[k]!==l.solution[k]);}
