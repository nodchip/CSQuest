import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-wire-sensors-motors-and-rules-into-a-courier computes records before advancing",()=>{
  const id="workshop-wire-sensors-motors-and-rules-into-a-courier";
  const scenes=[[[["scene:clear", "link:rule", "run"], "車輪 進む"], [["scene:box", "run"], "車輪 止まる"], [["link:direct", "run"], "箱の前で止まれなかった"], [["scene:fog", "link:rule", "run"], "前の距離 分からない"]], [[["lamp:left", "wires:cross", "run"], "人形が曲がる向き 左"], [["lamp:right", "run"], "人形が曲がる向き 右"], [["wires:straight", "run"], "人形が曲がる向き 左"]], [[["rule:wait", "hall:clear", "run"], "その後 その場で待った"], [["rule:plan", "run"], "古い地図のまま箱へ進んだ"], [["rule:both", "run"], "届け先に着いた"], [["hall:blocked", "run"], "次に通れる道 選んでいない"]]];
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
test("workshop-choose-between-reflex-shortest-route-and-expected-travel-cost computes records before advancing",()=>{
  const id="workshop-choose-between-reflex-shortest-route-and-expected-travel-cost";
  const scenes=[[[["rule:react", "run"], "箱の手前で止まる"], [["rule:short", "run"], "予定した札の平均 5枚"], [["rule:mean", "run"], "選んだ動き 林を回る道"]], [[["route:short", "weather:dry", "run"], "用意する札の平均 1枚"], [["weather:wet", "run"], "用意する札の平均 5枚"], [["route:long", "run"], "用意する札の平均 3枚"]], [[["weather:fog", "run"], "次の案内 見回りを待つ"], [["weather:dry", "run"], "次の案内 石畳の近道"], [["weather:wet", "run"], "次の案内 林を回る道"]]];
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
