import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {
 compareShelfSchedule,parallelPageQuery,parallelShelfJoin,parallelSkewJoin,
 runGatherMean,runPageAssignment,runShelfArchitecture,runShelfSchedule,runShuffleJoin,runSkewJoin,
} from '../src/valley-parallel-queries.js';

test('a parallel scan must find each qualifying pantry record once',()=>{
 const workers=parallelPageQuery(0);
 assert.deepEqual(workers.map(worker=>worker.pages),[[1,3,5],[2,4,6]]);
 assert.deepEqual(workers.map(worker=>worker.selected),[[8,10,13],[9]]);
 assert.deepEqual(parallelPageQuery(1).map(worker=>worker.count),[4,4]);
 assert.deepEqual(parallelPageQuery(2).flatMap(worker=>worker.selected),[8,8,10,13]);
 assert.match(runGatherMean([0]).lines[1],/9\.67.*40.*4.*10/);
});

test('repartition by the same key before joining or rows can be lost or duplicated',()=>{
 const correct=parallelShelfJoin(0);
 assert.equal(correct.sent,5);
 assert.deepEqual(correct.workers.map(worker=>worker.pairs.length),[3,6]);
 assert.deepEqual(parallelShelfJoin(1).workers.map(worker=>worker.pairs),[[],[]]);
 const duplicated=parallelShelfJoin(2);
 assert.equal(duplicated.sent,12);
 assert.deepEqual(duplicated.workers[0].pairs,duplicated.workers[1].pairs);
 assert.deepEqual(duplicated.workers[0].pairs.sort(),correct.workers.flatMap(worker=>worker.pairs).sort());
});

test('replicating only the hot right group balances the pair count and preserves the whole result',()=>{
 const skewed=parallelSkewJoin(0),balanced=parallelSkewJoin(1),lost=parallelSkewJoin(2);
 assert.deepEqual(skewed.map(worker=>worker.pairs.length),[1,16]);
 assert.deepEqual(balanced.map(worker=>worker.pairs.length),[9,8]);
 assert.deepEqual(balanced.flatMap(worker=>worker.pairs).sort(),skewed.flatMap(worker=>worker.pairs).sort());
 assert.deepEqual(lost.map(worker=>worker.pairs.length),[5,4]);
});

test('fixed startup cost can make small parallel scans slower',()=>{
 assert.deepEqual(compareShelfSchedule(1),{serial:1,parallel:3});
 assert.deepEqual(compareShelfSchedule(6),{serial:6,parallel:5});
 assert.deepEqual(compareShelfSchedule(5),{serial:5,parallel:5});
});

test('all six stages reject both wrong and incomplete choices',()=>{
 const stages=newEntrances['valley-parallel-queries'].scenarios;
 const trials=[runPageAssignment,runGatherMean,runShuffleJoin,runSkewJoin,runShelfArchitecture,runShelfSchedule];
 assert.equal(stages.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.equal(trial([]).ok,false);
  assert.equal(trial([1,2]).ok,false);
  for(const candidate of [0,1,2]){
   const result=trial([candidate]);
   assert.equal(result.ok,candidate===[0,1,0,1,1,1][index],stages[index].operationTrial);
   assert.ok(result.lines.every(line=>typeof line==='string' && line.length>0));
  }
 }
});
