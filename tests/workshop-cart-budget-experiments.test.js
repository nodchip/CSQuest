import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-choose-a-robot-plan-within-tick-budget-clearance-and-battery-limits compares the observed results before it advances',()=>{
  const id='workshop-choose-a-robot-plan-within-tick-budget-clearance-and-battery-limits';
  const scenes=[
    [[["width:34","run"],"余裕が足りない"],[["width:36","run"],"片側の余裕 4 cm"],[["width:40","run"],"片側の余裕 6 cm"]],
    [[["plan:short","reply:regular","charge:full","run"],"次の印まで進める"],[["plan:wide","run"],"道が決まるまで 24ミリ秒"],[["plan:short","reply:late","run"],"返事が間に合わない"],[["reply:regular","charge:low","run"],"灯り石に力が残らない"]]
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

test('workshop-connect-the-same-cart-planner-to-a-simulator-and-an-instrumented-model compares the observed results before it advances',()=>{
  const id='workshop-connect-the-same-cart-planner-to-a-simulator-and-an-instrumented-model';
  const scenes=[
    [[["source:table","convert:meters","run"],"指示 待つ"],[["source:track","convert:raw","run"],"距離 70 m"],[["convert:meters","run"],"距離 0.7 m"]],
    [[["route:table","signal:now","ground:smooth","run"],"測った距離 1 m"],[["route:track","signal:late","run"],"測った距離 0.6 m"],[["signal:now","ground:rough","run"],"測った距離 0.6 m"],[["signal:late","run"],"測った距離 0.36 m"]]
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

test('workshop-compare-how-the-same-force-accelerates-two-different-model-cart-loads compares the observed results before it advances',()=>{
  const id='workshop-compare-how-the-same-force-accelerates-two-different-model-cart-loads';
  const scenes=[
    [[["mass:2","run"],"速度の増え方 3 m/s²"],[["mass:3","run"],"進んだ距離 1 m"]],
    [[["mass:2","floor:0","delay:0","run"],"進んだ距離 1.5 m"],[["floor:2","run"],"1秒後の速度 2 m/s"],[["floor:0","delay:0.5","run"],"進んだ距離 0.38 m"]]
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
