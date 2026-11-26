import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deepInputs} from '../src/deep-features.js';
import {learnedProgress,learnedTransfer,runLearnedCurve,runLearnedForward,runLearnedSpace,runLearnedTransfer,runLearnedUpdate} from '../src/observatory-learned-features.js';

test('real optimization lowers the loss at each checkpoint and maps two similar labels near each other',()=>{
 const snapshots=learnedProgress();
 assert.deepEqual(snapshots.map(row=>row.step),[0,100,1000,2000]);
 assert.deepEqual(snapshots.map(row=>Number(row.loss.toFixed(5))),[.76811,.52408,.00362,.00164]);
 const report=runLearnedSpace([0,1,3]);
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const [untrained,,trained]=report.plot;
 const a=untrained.rows[1].second,b=untrained.rows[2].second;
 const c=trained.rows[1].second,d=trained.rows[2].second;
 assert.ok(distance(a,b)>0.5);
 assert.ok(distance(c,d)<0.002);
 assert.ok(distance(c,trained.rows[0].second)>1.9);
 assert.match(runLearnedUpdate([1,2,3]).lines.at(-1),/0\.76811 → 0\.71932/);
});

test('frozen features improve one task on unseen inputs and harm the other',()=>{
 const results=['raw','first','second'].map(view=>[learnedTransfer(view,'different'),learnedTransfer(view,'horizontal')]);
 assert.deepEqual(results.map(pair=>pair.map(result=>result.correct)),[[4,8],[6,6],[6,6]]);
 const evaluation=results[2][0].rows;
 const previouslySeen=[...deepInputs,[.08,.08],[.92,.08]].map(row=>row.join(','));
 assert.ok(evaluation.every(({input})=>!previouslySeen.includes(input.join(','))));
 assert.equal(new Set(evaluation.map(r=>r.input.join(','))).size,8);
});

test('choosing an outcome uses the correct cards for each step',()=>{
 for(const [run,answer] of [[runLearnedForward,13],[runLearnedUpdate,14],[runLearnedCurve,11],[runLearnedSpace,11],[runLearnedTransfer,14]]){
  for(let mask=0;mask<16;mask++){
   const choice=[0,1,2,3].filter(index=>mask&(1<<index));
   assert.equal(run(choice).ok,mask===answer);
  }
 }
});
