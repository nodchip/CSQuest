import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-build-a-sentence-one-adjacent-span-at-a-time computes records before advancing",()=>{
  const id="workshop-build-a-sentence-one-adjacent-span-at-a-time";
  const scenes=[[[["order:usual", "run"], "1枚目「旅人」 する人・相手・物"], [["order:swapped", "run"], "2枚目「地図」 相手・物"], [["order:short", "run"], "1枚目「読む」 動き"]], [[["order:usual", "run"], "板全体で読める伝言 1通り"], [["order:swapped", "run"], "板全体で読める伝言 0通り"], [["order:short", "run"], "読む・地図 仕事のひとまとまり"]], [[["mode:all", "run"], "残した読み 2通り"], [["mode:best", "run"], "残した読み 1通り"]]];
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
test("workshop-compare-two-ways-to-attach-the-telescope-in-a-sentence computes records before advancing",()=>{
  const id="workshop-compare-two-ways-to-attach-the-telescope-in-a-sentence";
  const scenes=[[[["attachment:action", "run"], "番人が遠眼鏡で見た"], [["attachment:object", "run"], "旅人が遠眼鏡を持っていた"]], [[["attachment:action", "run"], "掛け合わせた重み 0.192"], [["attachment:object", "run"], "掛け合わせた重み 0.096"]], [[["kind:max", "run"], "集めた重み 0.192"], [["kind:sum", "run"], "集めた重み 0.288"]]];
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
