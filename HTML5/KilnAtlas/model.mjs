export const VERSION='0.9.0';
export const ORDERS=[
 {name:'Amber Margins',note:'Restore a miniature compass rose',n:3,seed:7851,turns:4,theme:'amber',design:[0,5,2,7,12,4,1,6,3]},
 {name:'Tidal Ornament',note:'Rejoin the tide-blue borders',n:3,seed:91223,turns:6,theme:'teal',design:[8,1,10,5,16,7,9,3,11]},
 {name:'Moonlit Rookery',note:'Align birds and crescent glazes',n:4,seed:771291,turns:8,theme:'violet',design:[12,5,7,14,2,16,17,0,3,19,18,1,15,6,4,13]},
 {name:'Copper Aqueduct',note:'Reconnect the etched waterways',n:4,seed:412369,turns:10,theme:'copper',design:[4,4,9,12,7,20,21,13,6,23,22,15,8,10,5,14]},
 {name:'Garden Meridian',note:'Restore the repeating garden',n:5,seed:4412231,turns:12,theme:'mint',design:[2,8,4,10,0,11,17,6,16,9,5,7,20,4,6,10,18,7,19,8,3,9,5,11,1]},
 {name:'The Kiln Atlas',note:'Finish the grand enamel map',n:5,seed:878625,turns:16,theme:'royal',design:[12,8,4,10,14,11,17,21,16,9,5,23,0,20,6,10,18,22,19,8,15,9,7,11,13]}
];
export const tileType=t=>Math.floor(t/4);
export const orientation=t=>t%4;
export const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export function matchCount(a,b){return a.reduce((m,v,i)=>m+Number(v===b[i]),0)}
const idx=(n,row,col)=>row*n+col;
export function validPress(n,r,c){return Number.isInteger(r)&&Number.isInteger(c)&&r>=0&&c>=0&&r<n-1&&c<n-1}
export function rotate(board,n,row,col,dir){
 if(!validPress(n,row,col)||![1,-1].includes(dir))throw new RangeError('Invalid press');
 const a=[idx(n,row,col),idx(n,row,col+1),idx(n,row+1,col+1),idx(n,row+1,col)],out=board.slice();
 for(let i=0;i<4;i++){const t=board[a[i]];out[a[(i+dir+4)%4]]=Math.floor(t/4)*4+(t%4+dir+4)%4}
 return out;
}
function rand(seed){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
export function makeOrder(i){
 const order=ORDERS[i];if(!order)throw new RangeError('Unknown commission');
 const rng=rand(order.seed),target=order.design.slice(),path=[];let board=target.slice();
 for(let s=0;s<order.turns;s++){
  let row,col;do{row=Math.floor(rng()*(order.n-1));col=Math.floor(rng()*(order.n-1))}while(path.length&&row===path.at(-1).row&&col===path.at(-1).col);
  const dir=rng()<.5?-1:1;
  board=rotate(board,order.n,row,col,dir);path.push({row,col,dir})
 }
 if(equal(board,target)){board=rotate(board,order.n,0,0,1);path.push({row:0,col:0,dir:1})}
 return {...order,target,board,path}
}
function addPath(path,m){const last=path.at(-1);
 if(last&&last.row===m.row&&last.col===m.col&&last.dir===-m.dir)path.pop();
 else path.push({...m});
}
export function newPuzzle(index){
 const o=makeOrder(index);
 return {index,order:o,board:o.board.slice(),path:o.path.map(m=>({...m})),history:[],turns:0,hints:0,undos:0,solved:false}
}
export function press(p,row,col,dir){
 if(p.solved||!validPress(p.order.n,row,col)||![1,-1].includes(dir))return false;
 p.board=rotate(p.board,p.order.n,row,col,dir);p.history.push({row,col,dir});addPath(p.path,{row,col,dir});p.turns++;
 p.solved=equal(p.board,p.order.target);return true;
}
export function undo(p){
 if(p.solved||!p.history.length)return false;
 const m=p.history.pop(),reverse={row:m.row,col:m.col,dir:-m.dir};
 p.board=rotate(p.board,p.order.n,m.row,m.col,-m.dir);addPath(p.path,reverse);p.undos++;p.turns++;
 p.solved=equal(p.board,p.order.target);return true;
}
export function nextTrace(p){if(p.solved||!p.path.length)return null;const m=p.path.at(-1);return {row:m.row,col:m.col,dir:-m.dir}}
export function cleanProgress(raw){
 let v=raw;
 if(typeof v==='string'){try{v=JSON.parse(v)}catch{v=null}}
 if(!v||typeof v!=='object')v={};
 const best=Array.from({length:6},(_,i)=>{
  const n=v.best?.[i];return Number.isInteger(n)&&n>0&&n<=100000?n:null
 });
 const next=Number.isInteger(v.next)?Math.max(0,Math.min(6,v.next)):0;
 return {next,best}
}
export function recordCompletion(progress,index,turns){
 const best=progress.best.slice();if(best[index]===null||turns<best[index])best[index]=turns;
 return {next:Math.max(progress.next,index+1),best}
}
