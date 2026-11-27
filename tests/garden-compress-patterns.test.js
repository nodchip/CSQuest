import test from 'node:test';
import assert from 'node:assert/strict';
import {compressImageSamples,mosaicApproximation,patternTrials} from '../src/garden-compress-patterns.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

const id='garden-compress-patterns';

test('長方形行列の二つの特異成分と、一方向に減らしたときの誤差を求める',()=>{
 assert.deepEqual(mosaicApproximation([0]),{matrix:[[3,0],[3,0],[0,0]],error:2});
 assert.deepEqual(mosaicApproximation([1]),{matrix:[[0,1],[0,-1],[0,0]],error:18});
 assert.equal(mosaicApproximation([0,1]).error,0);
 assert.match(patternTrials.singular.run([1]).lines[0],/\(18, 0\)、\(0, 2\)/);
 assert.match(patternTrials.directions.run([0]).lines[0],/\(3, 3, 0\).*\(1, -1, 0\)/);
});

test('一定の成分を取り除いた後の方向と射影誤差を確認する',()=>{
 assert.match(patternTrials.center.run([1]).lines[0],/\(18, 0\)、\(0, 300\)/);
 assert.match(patternTrials.center.run([1]).lines[1],/\(-3, 0\)、\(0, 0\)、\(3, 0\)/);
 for(const [axis,error] of [0,9,18].entries()){
  assert.match(patternTrials.residual.run([axis]).lines[0],new RegExp('二乗和は '+error+' です'));
 }
});

test('12成分の画像を復元し、必要な係数の数と誤差を守る',()=>{
 for(const [keep,error] of [41,5,1,0].entries()){
  const result=compressImageSamples(keep);
  assert.deepEqual(result.variances,[36,4,1]);
  assert.deepEqual(result.errors,Array(8).fill(error));
  assert(result.scores.every(scores=>scores.length===keep));
  assert(result.restored.every(row=>row.length===12));
 }
 assert.deepEqual(compressImageSamples(2).scores[0],[-6,-2]);
 assert.deepEqual(compressImageSamples(2).restored[0],[7,7,7,7,9,9,9,9,10,10,10,10]);
 assert.equal(patternTrials.tiles.run([2]).ok,false);
});

test('各操作の判定と進行が一致し、直交射影の依頼のあとに開く',()=>{
 const quest=newEntrances[id],trials=Object.values(patternTrials);
 assert.equal(quest.scenarios.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.match(quest.scenarios[index].operationTrial,/^msf-compress-/);
  for(const selection of [[],[0],[1],[2],[3],[0,1],[2,2]]){
   assert.equal(trial.run(selection).ok,checkNewEntrance(id,index,selection));
  }
 }
 const available=done=>lateRegionQuestGroups('garden',done,false).find(group=>group.quests.includes(id)).available;
 assert.deepEqual(available([]),['garden-projected-light']);
 assert.deepEqual(available(['garden-projected-light']),['garden-projected-light',id]);
});
