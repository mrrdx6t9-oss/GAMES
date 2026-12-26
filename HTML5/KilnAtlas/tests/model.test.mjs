import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ORDERS,orientation,tileType,rotate,makeOrder,newPuzzle,press,undo,nextTrace,matchCount,cleanProgress,recordCompletion,equal} from '../model.mjs';
test('all six original commissions deterministic, distinct and unsolved',()=>{
 let turns=0;
 for(let i=0;i<ORDERS.length;i++){
  const a=makeOrder(i),b=makeOrder(i);assert.deepEqual(a,b);assert.equal(a.board.length,a.n*a.n);assert(!equal(a.target,a.board));
  assert(a.board.every(x=>Number.isInteger(x)&&x>=0&&x<24));turns+=a.path.length
 }
 assert.equal(ORDERS.length,6);assert(turns>=54&&turns<=60)
});
test('clockwise rotates positions AND all four directional reliefs, inverse restores',()=>{
 const a=[0,4,8,12];assert.deepEqual(rotate(a,2,0,0,1),[9,1,13,5]);assert.deepEqual(rotate(rotate(a,2,0,0,1),2,0,0,-1),a);
 let x=a;for(let i=0;i<4;i++)x=rotate(x,2,0,0,1);assert.deepEqual(x,a);
 assert.throws(()=>rotate(a,2,1,1,1),RangeError)
});
test('every commissioned puzzle solves using a legitimate reversible path through actual rules',()=>{
 for(let i=0;i<6;i++){
  const p=newPuzzle(i);let steps=0;
  while(!p.solved&&steps<100){const m=nextTrace(p);assert(m);assert(press(p,m.row,m.col,m.dir));steps++}
  assert(p.solved);assert.equal(matchCount(p.board,p.order.target),p.board.length);assert.equal(steps,p.order.path.length)
 }
});
test('arbitrary turns are reversible, undo preserves path and guides remain valid',()=>{
 const p=newPuzzle(4),start=p.board.slice();press(p,0,0,1);press(p,1,2,-1);assert(undo(p));assert(undo(p));assert.deepEqual(p.board,start);assert.equal(p.undos,2);
 press(p,0,1,1);press(p,0,1,1);press(p,0,1,1);
 for(let k=0;k<80&&!p.solved;k++){const m=nextTrace(p);assert(m);press(p,m.row,m.col,m.dir)}assert(p.solved)
});
test('all 6 tile types preserve material and support four orientations',()=>{
 for(let t=0;t<24;t++){const out=rotate([t,t,t,t],2,0,0,1);assert.equal(tileType(out[0]),tileType(t));assert.equal(orientation(out[0]),(orientation(t)+1)%4)}
});
test('progress safe decode, valid best turns, no downgrade on replay',()=>{
 let p=cleanProgress('{"next":2,"best":[7,5,-1]}');assert.equal(p.next,2);assert.deepEqual(p.best,[7,5,null,null,null,null]);
 p=recordCompletion(p,1,6);assert.equal(p.best[1],5);assert.equal(p.next,2);
 p=recordCompletion(p,2,9);assert.equal(p.next,3);assert.equal(p.best[2],9);assert.equal(cleanProgress('bad').next,0);
});
test('no illegal press or undo after completion, and no automatic solved state',()=>{
 const p=newPuzzle(0);assert(!p.solved);assert.equal(p.turns,0);assert.equal(undo(p),false);assert.equal(press(p,-1,0,1),false);
 while(!p.solved){const m=nextTrace(p);press(p,m.row,m.col,m.dir)}
 assert.equal(undo(p),false);assert.equal(press(p,0,0,1),false);assert.equal(nextTrace(p),null);
});
