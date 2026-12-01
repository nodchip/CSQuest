import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-choose-which-kind-of-uncertainty-the-mountain-record-describes compares the observed results before it advances',()=>{
  const id='workshop-choose-which-kind-of-uncertainty-the-mountain-record-describes';
  const scenes=[
    [[["sheet:past","run"],"40%"],[["sheet:clues","run"],"100%"]],
    [[["subset:fogOrLookout","run"],"割合 60%"],[["subset:time","run"],"割合 40%"]],
    [[["distance:60","run"],"当てはまる度合い 40%"],[["distance:20","run"],"当てはまる度合い 80%"]]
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

test('workshop-close-or-open-an-evidence-path-before-reading-the-lamps compares the observed results before it advances',()=>{
  const id='workshop-close-or-open-an-evidence-path-before-reading-the-lamps';
  const scenes=[
    [[["shape:fork","seen:none","run"],"道筋 通る"],[["seen:middle","run"],"道筋 閉じる"],[["shape:chain","run"],"道筋 閉じる"],[["seen:none","run"],"道筋 通る"]],
    [[["seen:none","run"],"道筋 閉じる"],[["seen:X","run"],"道筋 通る"],[["seen:C","run"],"道筋 通る"]],
    [[["child:shut","other:shut","run"],"記録 C、E"],[["child:open","run"],"記録 D"],[["other:open","run"],"記録 なし"]]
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

test('workshop-infer-a-hidden-cause-and-compare-two-probabilistic-graph-types compares the observed results before it advances',()=>{
  const id='workshop-infer-a-hidden-cause-and-compare-two-probabilistic-graph-types';
  const scenes=[
    [[["sky:all","run"],"そろう割合 13.5%"],[["sky:rain","run"],"そろう割合 48%"],[["sky:dry","run"],"そろう割合 2%"]],
    [[["wet:unknown","misted:unknown","run"],"だった割合 25%"],[["wet:found","run"],"だった割合 57.14%"],[["misted:found","run"],"だった割合 88.89%"]],
    [[["middle:covered","left:gold","run"],"金色の割合 62.5%"],[["left:blue","run"],"金色の割合 37.5%"],[["middle:gold","run"],"金色の割合 75%"],[["left:gold","run"],"金色の割合 75%"]]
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
