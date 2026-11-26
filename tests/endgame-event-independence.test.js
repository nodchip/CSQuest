import test from 'node:test';
import assert from 'node:assert/strict';
import {independenceDraws,independenceTotals,replayEventIndependence} from '../src/endgame-event-independence.js';
const disjointHistory=['check','relation:dependent','answer:exclusive-dependent'];
test('the eight equiprobable cards give independently expected overlaps and fractions',()=>{
 for(const [kind,overlap,history] of [
 ['balanced',2,['toggle:0','toggle:1','check','relation:independent']],
 ['linked',3,['toggle:0','toggle:1','toggle:2','check','relation:dependent']],
 ['disjoint',0,[...disjointHistory,'product:dependent','product:independent']]]){
  const p=replayEventIndependence(kind,history);assert.deepEqual([p.total,p.sun,p.bell,p.overlap],[8,4,4,overlap]);assert.equal(p.done,true);
 }
});
test('unequal outcome probabilities and a zero-probability event use the product rule',()=>{
 assert.deepEqual(independenceDraws.map(({counts})=>independenceTotals(counts)),[
  {both:2,sun:3,bell:3,total:5,independent:false},
  {both:0,sun:0,bell:3,total:5,independent:true}
 ]);
 assert.equal(independenceTotals({both:2,sunOnly:1,bellOnly:4,neither:2}).independent,true);
 const weighted=[...disjointHistory,'product:dependent'];
 assert.equal(replayEventIndependence('disjoint',disjointHistory).phase,3);
 assert.equal(replayEventIndependence('disjoint',disjointHistory).done,false);
 assert.equal(replayEventIndependence('disjoint',[...disjointHistory,'product:independent']),null);
 assert.equal(replayEventIndependence('disjoint',weighted).phase,4);
 assert.equal(replayEventIndependence('disjoint',[...weighted,'product:dependent']),null);
 assert.equal(replayEventIndependence('disjoint',[...weighted,'product:independent']).done,true);
 assert.equal(replayEventIndependence('disjoint',[...weighted,'product:independent','check']),null);
});
test('selection, relationship and completed histories are validated',()=>{
 for(const [kind,h] of [['balanced',['check']],['linked',['toggle:0','toggle:1','check']],['disjoint',['toggle:0','check']],['disjoint',['check','relation:independent']],['disjoint',['check','relation:dependent','answer:independent']],['balanced',['toggle:8']],['disjoint',['check','relation:dependent','answer:exclusive-dependent','check']]])assert.equal(replayEventIndependence(kind,h),null);
 assert.deepEqual(replayEventIndependence('balanced',['toggle:0','toggle:0']).selected,[]);
 assert.equal(replayEventIndependence('unknown',[]),null);
});
