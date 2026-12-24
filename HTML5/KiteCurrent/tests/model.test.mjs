import test from 'node:test';import assert from 'node:assert/strict';
import {ROUTES,buildRoute,center,createFlight,step,saveResult,cleanProgress,medals,drift} from '../model.mjs';
function fly(i,choice='safe'){
 const f=createFlight(i);
 while(!f.done){
  const g=f.route.gates[f.next];
  if(g){const o=choice==='gold'&&g.options.length>1?g.options[1]:g.options[0];f.target=choice==='miss'?(o.y>.5?.10:.9):center(g,o,g.time)}
  step(f,1/60);
 }
 return f
}
test('six deterministic routes, valid time and positions, 5–7 minute campaign',()=>{
 let seconds=0;for(let i=0;i<ROUTES.length;i++){const r=buildRoute(i);assert.deepEqual(r,buildRoute(i));assert.equal(r.gates.length,15);r.gates.forEach((g,j)=>{assert.ok(j===0||g.time>r.gates[j-1].time);assert.ok(g.options.every(o=>o.y>=.1&&o.y<=.9&&o.ap>0));});seconds+=r.duration}assert.ok(seconds>=300&&seconds<=420,seconds)
});
test('all six safe paths can complete at actual fixed simulation step',()=>{for(let i=0;i<6;i++){const f=fly(i);assert.ok(f.hits>=ROUTES[i].goal,[i,f.hits]);assert.equal(f.results.length,15);assert.equal(medals(f),3);assert.ok(f.done)}});
test('all gold choices are attainable and worth additional points',()=>{for(let i=0;i<6;i++){const gold=fly(i,'gold'),safe=fly(i);assert.equal(gold.hits,15,[i,gold.hits]);assert.ok(gold.points>safe.points)}})
test('bad inputs can miss and lose; no automatic advance or punitive lock',()=>{const f=fly(0,'miss');assert.equal(medals(f),0);assert.equal(cleanProgress(saveResult(cleanProgress(),f)).index,0);assert.equal(createFlight(0).t,0)});
test('meaningful checkpoint restores next route, final and retry records',()=>{let p=cleanProgress();for(let i=0;i<6;i++){p=saveResult(p,fly(i));assert.equal(cleanProgress(JSON.stringify(p)).index,i+1)}assert.equal(p.index,6);assert.equal(p.completed.length,6);assert.deepEqual(cleanProgress('{bad'),cleanProgress());});
test('wind and boundaries keep kite in legal range even with input extremes',()=>{const f=createFlight(5);for(let n=0;n<3000;n++){f.target=n%120<60?0:1;step(f,1/60);assert.ok(f.y>=.1&&f.y<=.9);assert.ok(Math.abs(drift(f.route,f.t))<=f.route.wind+.0001)}});
test('stationary input cannot finish the relay without playing',()=>{let unable=0;for(let i=0;i<6;i++){const f=createFlight(i);while(!f.done)step(f,1/60);if(f.hits<f.route.goal)unable++;}assert.ok(unable>=5);});
