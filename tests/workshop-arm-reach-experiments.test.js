import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-compute-the-end-of-a-two-link-arm-and-find-two-ways-to-reach-it compares the observed results before it advances',()=>{
  const id='workshop-compute-the-end-of-a-two-link-arm-and-find-two-ways-to-reach-it';
  const scenes=[
    [[["shoulder:0","elbow:0","run"],"先端 （3、0）"],[["elbow:90","run"],"先端 （2、1）"],[["shoulder:90","elbow:-90","run"],"先端 （1、2）"]],
    [[["target:near","bend:left","run"],"棒が当たった"],[["bend:right","run"],"棒が当たらずに届いた"],[["target:far","run"],"伸ばしても目印には届かない"]]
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

test('workshop-pick-up-a-light-model-block-and-respond-to-slip-without-squeezing-harder compares the observed results before it advances',()=>{
  const id='workshop-pick-up-a-light-model-block-and-respond-to-slip-without-squeezing-harder';
  const scenes=[
    [[["edge","3","try","run"],"片側が浮いて模型が傾いた"],[["middle","5","try","run"],"柔らかい模型にへこみができた"],[["1","try","run"],"軽く持ちすぎて模型がずれた"],[["3","try","run"],"両側から安定して支えた"]],
    [[["grasp","fast","run"],"模型が指の間で少し滑った"],[["lower","run"],"台に戻してから指を開いた"],[["grasp","slow","run"],"模型をずらさず、となりまで運んだ"]]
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
