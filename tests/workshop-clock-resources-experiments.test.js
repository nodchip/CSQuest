import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-distinguish-embedded-tasks-by-purpose-resource-budget-and-deadline compares the observed results before it advances',()=>{
  const id='workshop-distinguish-embedded-tasks-by-purpose-resource-budget-and-deadline';
  const scenes=[
    [[["first:stop","run"],"2拍。間に合った"],[["first:heat","run"],"5拍。止める時刻を過ぎた"],[["first:ledger","run"],"知らせが遅れた"]],
    [[["place:bench","tool:full","reading:valid","run"],"新しい温度を知らせた"],[["place:clock","run"],"仕掛けが収まらない"],[["tool:simple","run"],"知らせが出るまで 5拍"],[["reading:missing","run"],"温度を読めないと知らせた"]]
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

test('workshop-fit-two-sampling-buffers-and-stack-headroom-into-a-small-controller compares the observed results before it advances',()=>{
  const id='workshop-fit-two-sampling-buffers-and-stack-headroom-into-a-small-controller';
  const scenes=[
    [[["samples:64","boxes:two","run"],"棚 1024枠空く"],[["boxes:one","run"],"同じ箱へ次の札を入れられない"],[["samples:512","boxes:two","run"],"棚 768枠足りない"]],
    [[["samples:64","rate:4","run"],"調べて知らせるまで 22拍"],[["rate:8","run"],"調べて知らせるまで 14拍"],[["samples:32","run"],"一度に調べる札が足りない"],[["samples:512","run"],"棚に収まらない"]]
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
