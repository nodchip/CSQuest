import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-connect-a-virtual-switch-to-a-controller-and-light-an-led compares the observed results before it advances',()=>{
  const id='workshop-connect-a-virtual-switch-to-a-controller-and-light-an-led';
  const scenes=[
    [[["wire:open","button:press","run"],"線が外れている"],[["wire:together","button:release","rule:low","run"],"高い値、灯り 消えたまま"],[["button:press","run"],"低い値、灯り 点いた"],[["button:release","rule:high","run"],"高い値、灯り 点いた"],[["button:press","run"],"低い値、灯り 消えたまま"]],
    [[["load:small","path:direct","run"],"灯りに必要な力の目盛り 3.939"],[["load:large","run"],"力が足りないため停止"],[["path:separate","run"],"送れる力の上限 40、灯り 点いた"]]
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

test('workshop-send-a-sensor-reading-to-a-servo-and-check-when-it-reaches-the-target compares the observed results before it advances',()=>{
  const id='workshop-send-a-sensor-reading-to-a-servo-and-check-when-it-reaches-the-target';
  const scenes=[
    [[["reading:dim","run"],"旗に伝える向き 0度"],[["reading:half","run"],"旗に伝える向き 60度"],[["reading:sun","run"],"旗に伝える向き 120度"],[["reading:missing","run"],"向きを変えず待つ"]],
    [[["reading:sun","ticks:0","axis:free","run"],"実際の旗の向き 30度"],[["ticks:1","run"],"実際の旗の向き 45度、目標への到着 まだ着いていない"],[["ticks:7","run"],"実際の旗の向き 120度、目標への到着 着いた"],[["axis:stuck","run"],"実際の旗の向き 30度、目標への到着 まだ着いていない"],[["reading:dim","ticks:1","axis:free","run"],"実際の旗の向き 15度"]]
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

test('workshop-model-a-token-tray-with-a-pocket-and-reopen-it-in-a-cad-package compares the observed results before it advances',()=>{
  const id='workshop-model-a-token-tray-with-a-pocket-and-reopen-it-in-a-cad-package';
  const scenes=[
    [[["shape:flat","depth:4","run"],"残った材料の体積 8000 mm³"],[["shape:join","run"],"残った材料の体積 8201.06 mm³"],[["shape:cut","run"],"残った材料の体積 7798.94 mm³"],[["depth:8","run"],"底まで通った穴 あり"]],
    [[["revision:original","record:old","run"],"注文と照合した結果 寸法が合う"],[["revision:new","run"],"くぼみの深さが合わない"],[["record:current","run"],"型紙の深さ 6 mm、底の厚み 2 mm、注文と照合した結果 寸法が合う"]]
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
