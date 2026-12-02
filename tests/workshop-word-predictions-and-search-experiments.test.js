import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-reserve-a-chance-for-an-unseen-word-and-follow-hidden-tags computes records before advancing",()=>{
  const id="workshop-reserve-a-chance-for-an-unseen-word-and-follow-hidden-tags";
  const scenes=[[[["extra:0", "run"], "消す 0／4"], [["extra:1", "run"], "消す 1／7"]], [[["book:signal", "run"], "見積もれない"], [["book:all", "run"], "消す 3／10"]], [[["mode:word", "run"], "より重い読み 物の名"], [["mode:chain", "run"], "動きの重み 0.24"]]];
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
test("workshop-rank-notices-by-rare-words-and-measure-what-was-missed computes records before advancing",()=>{
  const id="workshop-rank-notices-by-rare-words-and-measure-what-was-missed";
  const scenes=[[[["mode:count", "run"], "知らせの重み 3.000"], [["mode:rare", "run"], "橋の重み 2.773"]], [[["mode:raw", "run"], "先に見つかる札 二枚は同点"], [["mode:angle", "run"], "先に見つかる札 川辺の札"]], [[["limit:3", "run"], "載せた札のうち関係あり 2／3"], [["limit:4", "run"], "関係ありと分かっている札のうち発見 3／4"], [["limit:6", "run"], "関係ありと分かっている札のうち発見 4／4"]]];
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
