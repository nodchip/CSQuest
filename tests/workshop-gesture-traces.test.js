import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-turn-a-hand-pose-into-one-command-and-check-false-triggers compares the observed results before it advances',()=>{
  const id='workshop-turn-a-hand-pose-into-one-command-and-check-false-triggers';
  const scenes=[
    [[["read","read","read","read","run"],"幕が開いた回数 1"],[["read","read","run"],"鏡がかすんだので見送った"],[["read","read","run"],"幕が開いた回数 2"],[["button","run"],"押し札 幕が開いた"]],
    [[["fast","run"],"誤って幕が開いた回数 1回"],[["slow","run"],"取りこぼし 2回"]]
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

test('workshop-compare-the-same-swipe-on-two-handheld-platforms compares the observed results before it advances',()=>{
  const id='workshop-compare-the-same-swipe-on-two-handheld-platforms';
  const scenes=[
    [[["device:cedar","place:edge","run"],"表紙に戻った"],[["place:center","run"],"次の地図札が出た"],[["place:tab","run"],"次の地図札が出た"],[["device:birch","place:edge","run"],"次の地図札が出た"],[["place:center","run"],"次の地図札が出た"],[["place:tab","run"],"次の地図札が出た"]],
    [[["device:cedar","distance:60","run"],"次の地図札が出た"],[["device:birch","run"],"同じ地図札のまま"],[["distance:90","run"],"次の地図札が出た"],[["device:cedar","run"],"次の地図札が出た"]]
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
