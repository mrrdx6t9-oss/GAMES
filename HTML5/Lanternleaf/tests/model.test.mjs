import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,beginWave,advance,setBloom,upgradeBloom,checkpoint,fromCheckpoint,nextWave,forecast,WAVES} from '../model.mjs';
function tick(s,seconds,step=.05){for(let i=0;i<Math.ceil(seconds/step)&&s.phase==='playing';i++)advance(s,step)}
test('first moth is rescued by the starter bloom within five seconds',()=>{
 const s=createRun();beginWave(s);tick(s,5);
 assert.equal(s.rescued,1);assert.equal(s.integrity,8);assert.ok(s.nectar>7);
});
test('plant, retune and upgrade enforce cost and color, without negative nectar',()=>{
 const s=createRun();assert.equal(setBloom(s,3,1),true);assert.equal(s.nectar,4);
 assert.equal(setBloom(s,3,2),true);assert.equal(s.nectar,4);
 assert.equal(upgradeBloom(s,3),false);assert.equal(s.nectar,4);
 assert.equal(setBloom(s,5,0),true);assert.equal(s.nectar,1);
 assert.equal(setBloom(s,8,2),false);assert.equal(s.nectar,1);
 assert.equal(setBloom(s,-1,0),false);assert.equal(setBloom(s,1,99),false);
});
test('wrong color or empty lane does not catch and missed moth reduces integrity',()=>{
 const s=createRun();beginWave(s);tick(s,16);
 assert.ok(s.missed>0);assert.ok(s.integrity<8);
});
test('pause is owner-controlled: no time changes outside play',()=>{
 const s=createRun();advance(s,20);assert.equal(s.elapsed,0);
 beginWave(s);advance(s,.1);assert.ok(s.elapsed>0);const time=s.elapsed;
 s.phase='break';advance(s,1);assert.equal(s.elapsed,time);
});
test('forecast is ordered and non-mutating',()=>{
 const s=createRun();beginWave(s);const a=forecast(s,3);
 assert.equal(a.length,3);assert.equal(a[0].lane,0);assert.equal(a[0].color,0);
 assert.ok(a[0].time<a[1].time);assert.equal(s.next,0);
});
test('six-wave campaign is winnable, active duration in target, and checkpoint resumes safely',()=>{
 let s=createRun(),total=0;
 for(let w=0;w<6;w++){
  beginWave(s);let steps=0;
  while(s.phase==='playing'&&steps++<1500){
   // Track actual upcoming colors and place missing lanterns as affordable.
   for(let lane=0;lane<3;lane++)for(let col=0;col<3;col++){
    const idx=lane*3+col;
    if(!s.blooms[idx]||s.blooms[idx].color!==col)setBloom(s,idx,col);
   }
   if(w>=3)for(let i=0;i<9;i++)if(s.blooms[i]?.level===1&&s.nectar>=5)upgradeBloom(s,i);
   advance(s,.05);total+=.05;
  }
  assert.equal(s.phase,w===5?'won':'break','wave '+(w+1));assert.ok(s.integrity>0);
  if(w<5){assert.equal(nextWave(s),true);const c=checkpoint(s);s=fromCheckpoint(c);assert.equal(s.wave,w+1);assert.equal(s.phase,'ready')}
 }
 assert.ok(total>=300&&total<=420,'active model seconds '+total);
 assert.ok(s.rescued>=95);assert.ok(s.score>0);console.log('Representative full campaign seconds:',total.toFixed(1),'rescued:',s.rescued,'score:',s.score);
});
test('checkpoint normalizes malformed state and cannot unlock impossible wave',()=>{
 const s=fromCheckpoint({wave:99,nectar:-5,integrity:900,blooms:[]});
 assert.equal(s.wave,0);assert.equal(s.nectar,7);assert.equal(s.integrity,8);
});
test('defeat locks wave and end state prevents double scoring',()=>{
 const s=createRun();s.blooms.fill(null);beginWave(s);tick(s,100);
 assert.equal(s.phase,'failed');assert.equal(s.integrity,0);
 const score=s.score;advance(s,50);assert.equal(s.score,score);
});
