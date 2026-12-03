import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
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
  for(const selection of [[],[0],[1],[2],[3],[0,1],[2,2]]){
   assert.equal(trial.run(selection).ok,checkNewEntrance(id,index,selection));
  }
 }
 const available=done=>lateRegionQuestGroups('garden',done,false).find(group=>group.quests.includes(id)).available;
 assert.deepEqual(available([]),['garden-projected-light']);
 assert.deepEqual(available(['garden-projected-light']),['garden-projected-light',id]);
});

test('試行で結果を比べてから次へ進む',()=>{
 const id="garden-compress-patterns";
 const expected=[
  [
   [["run"],"上の段 3、真ん中の段 3、下の段 0、まとめた変化の大きさ 4.24"],
   [["knob:right","run"],"上の段 1、真ん中の段 -1、下の段 0、まとめた変化の大きさ 1.41"],
  ],
  [
   [["run"],"まとめた変化の大きさ 4.24"],
   [["scale:yes","run"],"上の段 0.71、真ん中の段 0.71、下の段 0、まとめた変化の大きさ 1"],
   [["knob:right","run"],"上の段 0.71、真ん中の段 -0.71、下の段 0、まとめた変化の大きさ 1"],
  ],
  [
   [["run"],"元の濃さとの違い 2、一枚に収まるか 収まる"],
   [["keep:right","run"],"元の濃さとの違い 18、一枚に収まるか 収まる"],
   [["keep:all","run"],"元の濃さとの違い 0、一枚に収まるか 二枚要る"],
  ],
  [
   [["run"],"大きさを二乗して足した値 上18、下300"],
   [["base:remove","run"],"大きさを二乗して足した値 上18、下0"],
  ],
  [
   [["run"],"一本の札に残る数 -3、0、3、ずれを二乗して足した値 0"],
   [["direction:diagonal","run"],"ずれを二乗して足した値 9"],
   [["direction:up","run"],"ずれを二乗して足した値 18"],
  ],
  [
   [["run"],"戻した絵のずれ 5、ずれを１以下にできたか まだ大きい"],
   [["keep:two","run"],"戻した絵のずれ 1、ずれを１以下にできたか できた"],
   [["keep:three","run"],"戻した絵のずれ 0、ずれを１以下にできたか できた"],
  ],
 ];
 for(const [stage,comparisons] of expected.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,phrase]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(phrase),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
