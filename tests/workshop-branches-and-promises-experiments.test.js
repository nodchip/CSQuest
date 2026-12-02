import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-follow-any-accepting-branch-with-the-right-kind-of-memory computes records before advancing",()=>{
  const id="workshop-follow-any-accepting-branch-with-the-right-kind-of-memory";
  const scenes=[[[["band:pass", "keep:all", "run"], "門 出口に着いた"], [["keep:first", "run"], "出口に着かなかった"], [["band:miss", "keep:all", "run"], "出口に着かなかった"], [["band:late", "run"], "門 出口に着いた"]], [[["band:mirror", "middle:one", "run"], "見つからなかった"], [["middle:two", "run"], "最後まで合う区切り 2つ目の後"], [["band:different", "middle:all", "run"], "見つからなかった"], [["band:long", "run"], "最後まで合う区切り 3つ目の後"]], [[["length:2", "run"], "帯と目印の組み合わせ 8通り"], [["length:4", "run"], "帯と目印の組み合わせ 64通り"], [["length:8", "run"], "帯と目印の組み合わせ 2048通り"]], [[["mode:wait", "limit:6", "run"], "右を調べた歩数 0歩"], [["mode:parallel", "limit:4", "run"], "まだ見つかっていない"], [["limit:6", "run"], "右で見つかった"]]];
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
test("workshop-keep-a-claim-true-through-each-step computes records before advancing",()=>{
  const id="workshop-keep-a-claim-true-through-each-step";
  const scenes=[[[["rule:add", "turns:2", "run"], "帳面の合計 6"], [["turns:3", "run"], "帳面の合計 7"], [["rule:omit", "run"], "済んだ分の合計は7"], [["rule:stall", "run"], "残った木切れ 3本"]], [[["rule:small", "run"], "1 → 2 → 3 → 6 → 7"], [["rule:large", "run"], "3番目で前より小さくなった"]], [[["target:2", "layout:ordered", "run"], "7 → 4 → 2"], [["target:5", "run"], "置かれていない"], [["layout:swapped", "run"], "探さなかった右の枝にある"]]];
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
