import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-compare-the-same-calculation-on-different-models computes records before advancing",()=>{
  const id="workshop-compare-the-same-calculation-on-different-models";
  const scenes=[[[["tool:strip", "extra:3", "run"], "合わせた数 5個"], [["tool:stamp", "run"], "合わせた数 5個"], [["tool:dial", "run"], "合わせた数 5個"], [["extra:4", "run"], "合わせた数 6個"]], [[["slip:join", "copy:exact", "run"], "二つの結果 合った"], [["slip:pause", "run"], "輪が示した数 2個"], [["copy:mix", "run"], "二つの結果 食い違った"]], [[["trail:finish", "limit:6", "run"], "観察結果 止まった"], [["trail:repeat", "run"], "同じ札に戻り、先も繰り返す"], [["trail:slow", "limit:2", "run"], "ここまででは分からない"], [["limit:6", "run"], "1 → 2 → 3 → 4"]]];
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
test("workshop-put-the-instructions-on-the-reading-bench computes records before advancing",()=>{
  const id="workshop-put-the-instructions-on-the-reading-bench";
  const scenes=[[[["rule:flip", "strip:br", "run"], "一手後の帯 赤赤"], [["rule:copy", "run"], "一手後の帯 青赤"], [["rule:flip", "strip:rb", "run"], "一手後の帯 青青"]], [[["edge:inside", "run"], "次に読む場所 2番 ｜ 2番"], [["edge:edge", "run"], "空欄を足すために後ろへずらした場所 4か所"]], [[["rule:flip", "strip:br", "run"], "最後に見た帯 赤青"], [["rule:copy", "run"], "帯の端で停止"], [["rule:wait", "run"], "同じ印の前で繰り返す"]]];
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
