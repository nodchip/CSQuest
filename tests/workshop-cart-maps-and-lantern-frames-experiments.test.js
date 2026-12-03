import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-choose-a-world-map-and-plan-for-the-whole-body computes records before advancing",()=>{
  const id="workshop-choose-a-world-map-and-plan-for-the-whole-body";
  const scenes=[[[["map:links", "door:narrow", "run"], "幅の記録がない"], [["map:grid", "run"], "胴が通れるか 通れない"], [["map:measure", "door:wide", "run"], "地図で確かめた通れる幅 2.5目盛り"]], [[["direction:east", "run"], "胴の先が当たる"], [["direction:north", "run"], "胴は当たらない"]], [[["mode:pivot", "run"], "途中で胴が棚に当たる"], [["mode:whole", "run"], "最後まで当たらない"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,result] of trials){
      actions.push(...trial);
      const view=replayWorkshopExperiment(id,stage,actions);
      assert.match(view.observations.at(-1),new RegExp(result));
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});
test("workshop-move-a-lantern-between-body-and-workshop-coordinate-frames computes records before advancing",()=>{
  const id="workshop-move-a-lantern-between-body-and-workshop-coordinate-frames";
  const scenes=[[[["turn:none", "run"], "見取り図に写した灯 （4・2）"], [["turn:left", "run"], "見取り図に写した灯 （3・3）"], [["turn:right", "run"], "見取り図に写した灯 （3・1）"]], [[["turn:none", "run"], "見取り図に写した灯 （3・7・4）"], [["turn:left", "run"], "見取り図に写した灯 （0・6・4）"], [["turn:right", "run"], "見取り図に写した灯 （4・4・4）"]], [[["order:offset", "run"], "人形から見た灯 （1・2・3）"], [["order:rotation", "run"], "人形から見た灯 （4・-5・3）"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,result] of trials){
      actions.push(...trial);
      const view=replayWorkshopExperiment(id,stage,actions);
      assert.match(view.observations.at(-1),new RegExp(result));
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});
