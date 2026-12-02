import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-compare-work-and-stake-before-adopting-a-shared-ledger computes records before advancing",()=>{
  const id="workshop-compare-work-and-stake-before-adopting-a-shared-ledger";
  const scenes=[[[["method:work", "run"], "北の工房 6枚／10枚"], [["method:pledge", "run"], "東の工房 5枚／10枚"]], [[["method:work", "run"], "動かして使った力 5目盛り"], [["method:pledge", "run"], "預けたままの札 十枚"]], [[["rule:return", "run"], "次のくじで東の工房が入る枚数 5枚／10枚"], [["rule:loss", "run"], "次のくじで東の工房が入る枚数 4枚／9枚"]]];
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
test("workshop-choose-the-gatekeepers-next-action-and-explain-its-goal computes records before advancing",()=>{
  const id="workshop-choose-the-gatekeepers-next-action-and-explain-its-goal";
  const scenes=[[[["tool:lamp", "person:near", "run"], "門で起きたこと 灯った"], [["person:far", "run"], "門で起きたこと 消えたまま"], [["tool:guide", "person:near", "run"], "宿へ向かう道を示した"], [["tool:board", "run"], "昨日の案内を掲げたまま"]], [[["rule:signal", "gate:closed", "run"], "人形の動き 道を空けた"], [["rule:reach", "gate:open", "run"], "宿まで 7分"], [["rule:time", "run"], "宿まで 4分"], [["gate:closed", "run"], "宿まで 7分"]], [[["goal:fast", "run"], "選んだ道 渡し船"], [["goal:usual", "run"], "選んだ道 遠回りの道"], [["goal:deadline", "run"], "選んだ道 遠回りの道"]], [[["mode:none", "run"], "確認の時間を含めて 7分"], [["mode:early", "run"], "確認の時間を含めて 3分"], [["mode:late", "run"], "確認の時間を含めて 8分"]]];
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
