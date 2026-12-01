import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-compare-shapley-contributions-with-a-local-model-explanation compares the observed results before it advances',()=>{
  const id='workshop-compare-shapley-contributions-with-a-local-model-explanation';
  const scenes=[
    [[["first:copper","run"],"0 → 2 → 5"],[["first:silver","run"],"0 → 1 → 5"]],
    [[["posts:2","run"],"二つの点の差 0"],[["posts:7","run"],"二つの点の差 7"]],
    [[["base:blank","run"],"銅の印で増えた点の平均 3、銀の印で増えた点の平均 2"],[["base:copper","run"],"銅の印で増えた点の平均 0、銀の印で増えた点の平均 3"]]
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

test('workshop-choose-parameters-that-make-the-observed-records-most-likely compares the observed results before it advances',()=>{
  const id='workshop-choose-parameters-that-make-the-observed-records-most-likely';
  const scenes=[
    [[["chance:4","run"],"0.000531"],[["chance:8","run"],"0.000419"],[["chance:6","run"],"0.001194"]],
    [[["center:2","variance:fitted","run"],"56.98%"],[["center:3","variance:narrow","run"],"35.75%"],[["variance:wide","run"],"68.18%"],[["variance:fitted","run"],"100%"]],
    [[["trials:10","run"],"44.444444%"],[["trials:100","run"],"0.030073%"]]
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

test('workshop-use-a-wider-margin-and-separate-cards-with-a-kernel compares the observed results before it advances',()=>{
  const id='workshop-use-a-wider-margin-and-separate-cards-with-a-kernel';
  const scenes=[
    [[["divider:right","run"],"狭い方の間隔 0.5"],[["divider:center","run"],"狭い方の間隔 1"]],
    [[["scale:position","boundary:half","run"],"反対側に入った札 2枚"],[["boundary:mid","run"],"反対側に入った札 3枚"],[["scale:square","boundary:mid","run"],"反対側に入った札 0枚、目盛り２と３を変換して掛けた値 36"]],
    [[["cost:light","run"],"古い札の仕分け違い 1枚、別便の札の仕分け違い 0枚"],[["cost:high","run"],"古い札の仕分け違い 0枚、別便の札の仕分け違い 2枚"]]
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
