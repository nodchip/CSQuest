import {test} from 'node:test';
import assert from 'node:assert/strict';
import {irisPartition} from '../src/iris-learning.js';
import {boostedTreePrediction,growIrisForest,irisBoostRounds,outOfBagRows,runTreeBagging,runTreeBoosting,runTreeForest,runTreeOob,runTreeVotes,weightedTreeVote} from '../src/observatory-tree-votes.js';

test('weighting can overturn the majority and equal totals use the stated tie rule',()=>{
 assert.deepEqual(weightedTreeVote([0,0,1],[1,1,1]),{totals:[2,1],label:0});
 assert.deepEqual(weightedTreeVote([0,0,1],[1,1,2]),{totals:[2,2],label:0});
 assert.deepEqual(weightedTreeVote([0,0,1],[1,1,3]),{totals:[2,3],label:1});
});

test('bootstrap samples are shared for comparison, but forest roots can choose a different feature',()=>{
 const {train}=irisPartition(),bag=growIrisForest(train,'bag',9,31),forest=growIrisForest(train,'forest',9,31);
 assert.deepEqual(bag.map(entry=>entry.sample),forest.map(entry=>entry.sample));
 assert.equal(bag[0].sample.length,60);
 assert.equal(new Set(bag[0].sample).size,37);
 assert.deepEqual(bag[0].sample.slice(0,6),[14,5,2,48,2,48]);
 assert.equal(bag[2].tree.split.feature,1);
 assert.equal(forest[2].tree.split.feature,0);

 const judged=outOfBagRows(forest,train);
 for(const row of judged){
  assert.deepEqual(row.eligible,forest.map((_,id)=>id).filter(id=>!forest[id].sample.includes(row.index)));
 }
 assert.equal(judged.filter(row=>row.prediction===row.label).length,53);
 const oneTree=outOfBagRows(forest.slice(0,1),train);
 assert.equal(oneTree.filter(row=>row.prediction===null).length,37);
});

test('boosting reweights the missed examples before each next stump is selected',()=>{
 const {train,test:heldOut}=irisPartition(),rounds=irisBoostRounds(train,4);
 assert.equal(rounds.length,4);
 assert.deepEqual(rounds.map(({stump})=>[stump.feature,stump.threshold,stump.lowLabel]),[[0,47.5,0],[1,17.5,0],[0,49.5,0],[0,51.5,0]]);
 assert.ok(Math.abs(rounds[0].error-4/60)<1e-12);
 assert.ok(Math.abs(rounds[0].after[0]-.125)<1e-12);
 for(const [index,round] of rounds.entries()){
  assert.ok(round.error<.5&&round.vote>0);
  assert.ok(Math.abs(round.after.reduce((sum,weight)=>sum+weight,0)-1)<1e-12);
  if(index)assert.deepEqual(round.before,rounds[index-1].after);
 }
 assert.equal(heldOut.filter(row=>boostedTreePrediction(rounds,row)===row[2]).length,19);
});

test('all five forest stages require exactly the right choices',()=>{
 for(const [run,answer] of [[runTreeVotes,11],[runTreeBagging,13],[runTreeForest,11],[runTreeOob,14],[runTreeBoosting,11]]){
  for(let mask=0;mask<16;mask++){
   const choice=[0,1,2,3].filter(index=>mask&(1<<index));
   assert.equal(run(choice).ok,mask===answer);
  }
 }
});
