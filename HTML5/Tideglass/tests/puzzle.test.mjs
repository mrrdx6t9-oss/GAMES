import test from 'node:test';
import assert from 'node:assert/strict';
import { makeLevel, analyze, rotate, hint, LEVELS } from '../puzzle.mjs';
test('rotation preserves ports and wraps at four turns',()=>{
 assert.equal(rotate(1),2);assert.equal(rotate(8),1);assert.equal(rotate(13,4),13);
});
test('every deterministic puzzle starts unsolved and its solution powers every tile without leaks',()=>{
 for(let i=0;i<LEVELS.length;i++){
  const l=makeLevel(i), b=makeLevel(i);
  assert.deepEqual(l,b); assert.equal(analyze(l,l.start).won,false,'initial '+i);
  const a=analyze(l,l.solution);
  assert.equal(a.won,true,'solution '+i);
  assert.equal(a.leaks,0);assert.equal(a.powered,l.n*l.n);
  assert.equal(a.lit,a.total);
  for(let k=0;k<l.tiles.length;k++)if(l.tiles[k].fixed)assert.equal(l.start[k],l.solution[k]);
 }
});
test('hints never rotate a fixed tile and reach a win in bounded moves',()=>{
 for(let i=0;i<LEVELS.length;i++){
  const l=makeLevel(i), state=l.start.slice();
  let steps=0;
  while(!analyze(l,state).won && steps++<l.n*l.n*4){
   const k=hint(l,state);assert.ok(k>=0);assert.equal(l.tiles[k].fixed,false);
   state[k]=rotate(state[k]);
  }
  assert.equal(analyze(l,state).won,true);
 }
});
test('dual-current boards include distinct sources and target colors',()=>{
 const l=makeLevel(11);
 assert.equal(l.tiles.filter(t=>t.source).length,2);
 assert.ok(l.tiles.some(t=>t.target===1));assert.ok(l.tiles.some(t=>t.target===2));
 const a=analyze(l,l.solution);assert.equal(a.mixed,0);
});
