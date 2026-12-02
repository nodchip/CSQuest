import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-dispatch-a-supply-cart-using-times-and-open-roads computes records before advancing",()=>{
  const id="workshop-dispatch-a-supply-cart-using-times-and-open-roads";
  const scenes=[[[["route:direct", "run"], "手当て所に着くまで 9分"], [["route:bridge", "run"], "手当て所に着くまで 5分"], [["route:ridge", "run"], "手当て所に着くまで 7分"]], [[["mode:queue", "run"], "到着まで 9分"], [["mode:time", "run"], "到着まで 5分"]], [[["report:earlier", "run"], "橋の手前で止まる"], [["report:check", "run"], "案内する所要時間 7分"]]];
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
test("workshop-check-who-can-receive-supplies-and-challenge-a-decision computes records before advancing",()=>{
  const id="workshop-check-who-can-receive-supplies-and-challenge-a-decision";
  const scenes=[[[["rule:arrival", "run"], "北で受け取れた人 64人"], [["rule:share", "run"], "南で受け取れた人 28人"]], [[["view:notice", "desk:yes", "run"], "本人・担当・通行人"], [["view:owner", "desk:no", "run"], "誤りは帳面に残った"], [["desk:yes", "run"], "相談のあとの地区 南"]], [[["rule:arrival", "count:known", "run"], "運ぶ距離の合計 124里"], [["rule:share", "run"], "運ぶ距離の合計 140里"], [["count:reach", "run"], "北4人・南12人"]]];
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
test("workshop-compare-the-energy-of-two-ways-to-sort-the-same-parcels computes records before advancing",()=>{
  const id="workshop-compare-the-energy-of-two-ways-to-sort-the-same-parcels";
  const scenes=[[[["method:shelves", "run"], "終わるまでに使った動力 0.60単位"], [["method:index", "run"], "終わるまでに使った動力 0.30単位"]], [[["method:shelves", "repeat:3000", "run"], "月合計 1800単位"], [["method:index", "run"], "月合計 900単位"], [["repeat:1000", "run"], "月合計 300単位"]], [[["method:shelves", "upkeep:short", "run"], "仕事全体 0.65単位"], [["method:index", "run"], "仕事全体 0.40単位"], [["upkeep:long", "run"], "仕事全体 0.80単位"]]];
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
