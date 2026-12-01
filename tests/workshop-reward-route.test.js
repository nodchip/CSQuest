import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-balance-exploration-and-exploitation-and-model-a-gate-state compares the observed results before it advances',()=>{
  const id='workshop-balance-exploration-and-exploitation-and-model-a-gate-state';
  const scenes=[
    [[["explore:0","run"],"Aを選ぶ札 15 / 15枚、Bを選ぶ札 0 / 15枚、Cを選ぶ札 0 / 15枚"],[["explore:3","run"],"Aを選ぶ札 13 / 15枚、Bを選ぶ札 1 / 15枚、Cを選ぶ札 1 / 15枚"],[["explore:15","run"],"Aを選ぶ札 5 / 15枚、Bを選ぶ札 5 / 15枚、Cを選ぶ札 5 / 15枚"]],
    [[["gate:shut","action:cross","run"],"門が閉じている橋の手前、この手で得た点 0点"],[["action:signal","run"],"門が開いている橋の手前、この手で得た点 0点"],[["gate:open","action:cross","run"],"橋の向こう、この手で得た点 5点"]],
    [[["method:map","first:cross","run"],"門が開いている橋の手前、二手分の見込み 0点"],[["first:signal","run"],"橋の向こう、二手分の見込み 5点"],[["method:trial","run"],"得た点 5点、最初の目印を 2.5 に直す、二手の後の場所 橋の向こう"]]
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

test('workshop-update-values-and-improve-a-policy-on-the-same-two-state-map compares the observed results before it advances',()=>{
  const id='workshop-update-values-and-improve-a-policy-on-the-same-two-state-map';
  const scenes=[
    [[["round:0","run"],"入口で見込める点 0点、奥で見込める点 0点"],[["round:1","run"],"入口で見込める点 2点、奥で見込める点 6点"],[["round:2","run"],"入口で見込める点 3点、奥で見込める点 6点"]],
    [[["discount:0.25","run"],"入口で終えると 2点、奥へ進むと 1.5点、入口で選ぶ手 その場で仕事を終える"],[["discount:0.5","run"],"入口で終えると 2点、奥へ進むと 3点、入口で選ぶ手 奥へ進む"]],
    [[["rule:hold","run"],"入口で使う札 その場で仕事を終える、入口で見込める点 2点"],[["rule:improve","run"],"入口で使う札 奥へ進む、入口で見込める点 3点"]]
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

test('workshop-use-expected-reward-to-improve-a-policy-and-handle-many-states compares the observed results before it advances',()=>{
  const id='workshop-use-expected-reward-to-improve-a-policy-and-handle-many-states';
  const scenes=[
    [[["chance:0.25","run"],"青い扉を選ぶ割合 25%、一回にもらう平均点 1.75点"],[["chance:0.75","run"],"青い扉を選ぶ割合 75%、一回にもらう平均点 3.25点"]],
    [[["reward:blue","direction:up","run"],"平均点の変化 2.5点 → 3.25点、平均が上がるよう青の札を変えるなら 増やす"],[["direction:down","run"],"平均点の変化 2.5点 → 1.75点"],[["reward:white","direction:up","run"],"平均点の変化 2.5点 → 1.75点"],[["direction:down","run"],"平均点の変化 2.5点 → 3.25点、平均が上がるよう青の札を変えるなら 減らす"]],
    [[["output:value","layout:practice","run"],"一か所目の青・白の数 4点、1点、先に選びやすい扉 青い扉、白い扉、一番に選んだ扉が通れる場所 2 / 2"],[["output:policy","run"],"一か所目の青・白の数 73.106%、26.894%"],[["layout:new","run"],"先に選びやすい扉 青い扉、青い扉、一番に選んだ扉が通れる場所 1 / 2"],[["output:value","run"],"一か所目の青・白の数 7点、4点"]]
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
