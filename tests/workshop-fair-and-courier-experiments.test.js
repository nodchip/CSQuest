import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-match-three-ai-research-examples-to-their-tasks computes records before advancing",()=>{
  const id="workshop-match-three-ai-research-examples-to-their-tasks";
  const scenes=[[[["tool:weather", "run"], "雨の差の合計 1目盛り"], [["tool:listen", "run"], "違っていた言葉 0か所"], [["tool:proof", "run"], "途中のひもで確かめられた"]], [[["mode:fixed", "samples:valley", "run"], "弱い雲を見たときの予想 2目盛り"], [["mode:learn", "samples:plain", "run"], "弱い雲を見たときの予想 2目盛り"], [["samples:valley", "run"], "弱い雲を見たときの予想 5目盛り"]], [[["tool:weather", "place:fair", "run"], "雨の差の合計 1目盛り"], [["place:field", "run"], "雨の差の合計 9目盛り"], [["tool:listen", "run"], "違っていた言葉 2か所"], [["tool:proof", "run"], "台のひもだけでは確かめられない"]]];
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
test("workshop-share-the-route-decision-and-learn-from-deliveries computes records before advancing",()=>{
  const id="workshop-share-the-route-decision-and-learn-from-deliveries";
  const scenes=[[[["mode:alone", "run"], "配達人形が向かった道 西"], [["mode:exception", "run"], "人形が先にしたこと 係に通行を尋ねた"], [["mode:shared", "run"], "係からの提案 東の道を調べた"]], [[["route:west", "success:1", "run"], "届いた回数 2回／3回"], [["route:east", "success:0", "run"], "届いた回数 1回／3回"], [["success:1", "run"], "今回も足した記録 0・1・1"]], [[["plan:west", "run"], "雨のあとの東 まだ記録がない"], [["plan:both", "run"], "次の荷の案内 見回りで通れた東へ"]]];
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
