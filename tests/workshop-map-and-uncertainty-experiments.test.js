import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-update-a-map-and-position-together-when-landmarks-are-uncertain computes records before advancing",()=>{
  const id="workshop-update-a-map-and-position-together-when-landmarks-are-uncertain";
  const scenes=[[[["known:position", "run"], "人形は左、印は右"], [["known:mark", "run"], "人形は右、印は左"], [["known:none", "run"], "残った候補 2通り"]], [[["move:stay", "run"], "人形は左、印は右 75%"], [["move:cross", "run"], "人形は右、印は右 75%"]], [[["seen:blue", "run"], "人形は右、印は右 50%"], [["seen:none", "run"], "人形は右、印は右 90%"]]];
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
test("workshop-tell-measurement-noise-from-a-slip-before-moving computes records before advancing",()=>{
  const id="workshop-tell-measurement-noise-from-a-slip-before-moving";
  const scenes=[[[["surface:dry", "run"], "三回の平均 10目盛り"], [["surface:damp", "run"], "柱までの本当の距離との差 3目盛り"]], [[["check:wheel", "run"], "一歩進んだ見込み 75%"], [["check:copy", "run"], "同じ場所にいる見込み 25%"], [["check:pillar", "run"], "同じ場所にいる見込み 100%"]], [[["next:none", "run"], "棚がある見込み 80%"], [["next:miss", "run"], "棚がある見込み 50%"], [["next:hit", "run"], "棚がある見込み 94.12%"]]];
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
