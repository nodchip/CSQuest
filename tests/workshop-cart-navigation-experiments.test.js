import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-plan-a-route-for-a-model-arduino-cart-and-stop-when-the-way-is-blocked compares the observed results before it advances',()=>{
  const id='workshop-plan-a-route-for-a-model-arduino-cart-and-stop-when-the-way-is-blocked';
  const scenes=[
    [[["find","run"],"7歩で着く道を見つけた"],[["move","run"],"進んだ歩数 1"],[["move","move","move","move","move","move","run"],"荷を届ける場所に着いた"]],
    [[["find","move","move","move","move","block-east","move","run"],"次の一マスがふさがっている"],[["find","move","move","move","move","move","run"],"荷を届ける場所に着いた"],[["reset","block-east","block-north","find","run"],"荷の向こうへ通れる道がない"]]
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

test('workshop-connect-sensor-controller-and-indicator-for-a-small-cart-application compares the observed results before it advances',()=>{
  const id='workshop-connect-sensor-controller-and-indicator-for-a-small-cart-application';
  const scenes=[
    [[["look","run"],"読み取り 何もない床"],[["decide","run"],"決めた動き 一マス進む"],[["send","run"],"進んだ歩数 1"]],
    [[["look","decide","dark","send","run"],"今の床を読み直し"],[["look","decide","send","run"],"荷車の灯り 橙の灯り"],[["mark","look","decide","send","run"],"荷車の灯り 白い灯り"]]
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
