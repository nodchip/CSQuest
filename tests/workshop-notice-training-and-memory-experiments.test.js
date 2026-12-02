import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-fit-word-weights-to-the-training-notices-and-classify-new-ones computes records before advancing",()=>{
  const id="workshop-fit-word-weights-to-the-training-notices-and-classify-new-ones";
  const scenes=[[[["source:samples", "run"], "重みを決めるのに使った札 4枚"], [["source:all", "run"], "橋の重み 1.099"]], [[["note:river", "run"], "いちばん近い見本 甲・乙"], [["note:light", "run"], "届け先 灯りの係"]], [[["mode:counts", "run"], "同じ控えになった"], [["mode:pairs", "run"], "違う控えになった"]]];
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
test("workshop-carry-a-fading-record-of-earlier-words computes records before advancing",()=>{
  const id="workshop-carry-a-fading-record-of-earlier-words";
  const scenes=[[[["strip:start", "run"], "一枚ごとに覚えた数 2 → 1 → 1.5"], [["strip:empty", "run"], "最後に覚えた数 1"]], [[["order:early", "run"], "最後に覚えた数 1"], [["order:late", "run"], "最後に覚えた数 2"]], [[["count:1", "run"], "最後に残った分 1／2"], [["count:2", "run"], "最後に残った分 1／4"], [["count:4", "run"], "最後に残った分 1／16"]]];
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
