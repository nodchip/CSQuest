import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-combine-specialists-with-a-gate-and-check-its-routing compares the observed results before it advances',()=>{
  const id='workshop-combine-specialists-with-a-gate-and-check-its-routing';
  const scenes=[
    [[["rule:average","sky:dry","run"],"任せた割合 50%、橋を渡れる見込み 50%"],[["rule:bySky","run"],"任せた割合 75%、橋を渡れる見込み 65%"],[["sky:wet","run"],"任せた割合 25%、橋を渡れる見込み 35%"]],
    [[["weight:most","run"],"入った分 0.6、雨の係から入った分 0.05"],[["weight:half","run"],"入った分 0.4、雨の係から入った分 0.1"],[["weight:quarter","run"],"入った分 0.2、雨の係から入った分 0.15"]],
    [[["rules:average","run"],"晴れの外れ具合 0.25、雨の外れ具合 0.25"],[["rules:weather","run"],"晴れの外れ具合 0.1225、雨の外れ具合 0.1975"],[["rules:broken","run"],"晴れの外れ具合 0.1225、雨の外れ具合 0.3475"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});

test('workshop-compare-what-models-can-fit-and-what-the-learning-bound-actually-covers compares the observed results before it advances',()=>{
  const id='workshop-compare-what-models-can-fit-and-what-the-learning-bound-actually-covers';
  const scenes=[
    [[["rule:end","size:2","run"],"作れた並び 3 / 4通り"],[["rule:middle","run"],"作れた並び 4 / 4通り"],[["size:3","run"],"作れた並び 7 / 8通り、左右が赤で真ん中が青の並び 作れない"]],
    [[["count:20","run"],"上限 100%（絞れない）"],[["count:100","run"],"が試験を通る見込みの上限 0.0425%"]],
    [[["shapes:old","sample:8","run"],"間違えた札 0 / 8枚"],[["shapes:shift","run"],"間違えた札 2 / 8枚"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});

test('workshop-choose-a-gpu-or-a-tpu-by-comparing-parallel-compute-and-transfer compares the observed results before it advances',()=>{
  const id='workshop-choose-a-gpu-or-a-tpu-by-comparing-parallel-compute-and-transfer';
  const scenes=[
    [[["bench:square","job:fork","run"],"手順を切り替える仕掛けがない"],[["job:panel","run"],"終わるまで 2.1刻"],[["bench:main","job:fork","run"],"終わるまで 10.2刻"],[["bench:wheels","job:panel","run"],"終わるまで 2.8刻"]],
    [[["bench:main","batch:1","run"],"終わるまで 0.7刻"],[["bench:wheels","run"],"終わるまで 0.9刻"],[["bench:main","batch:20","run"],"終わるまで 10.2刻"],[["bench:wheels","run"],"終わるまで 2.8刻"]],
    [[["precision:fine","run"],"結果 4.4278、細かい目盛りを読んだときとの差 0。"],[["precision:rough","run"],"結果 4.53、細かい目盛りを読んだときとの差 0.1022"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});
