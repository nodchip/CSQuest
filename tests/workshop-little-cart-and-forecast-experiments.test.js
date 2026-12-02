import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-leave-enough-room-for-the-little-cart-to-stop computes records before advancing",()=>{
  const id="workshop-leave-enough-room-for-the-little-cart-to-stop";
  const scenes=[[[["parts:all", "run"], "車輪 止める力が伝わった"], [["parts:blind", "run"], "止まる合図 出なかった"], [["parts:noBrake", "run"], "車輪 止める力が伝わらなかった"]], [[["speed:1", "surface:dry", "run"], "止まるまでに進む距離 1 m"], [["speed:2", "run"], "石の位置までに止まれなかった"], [["speed:1", "surface:wet", "run"], "止まるまでに進む距離 1.5 m"]], [[["road:dry", "look:fresh", "run"], "一歩進むよう合図する"], [["road:wet", "look:old", "run"], "一歩進むよう合図する"], [["look:fresh", "run"], "これ以上進まず止める"], [["road:fog", "run"], "動きを止め、係に知らせる"]]];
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
test("workshop-decide-how-to-rely-on-an-ai-forecast-at-the-port computes records before advancing",()=>{
  const id="workshop-decide-how-to-rely-on-an-ai-forecast-at-the-port";
  const scenes=[[[["region:port", "route:direct", "run"], "八日のうち現地と合った日 8日"], [["region:hill", "run"], "八日のうち現地と合った日 4日"], [["route:paired", "run"], "八日のうち現地と合った日 7日"]], [[["region:port", "delivery:bell", "run"], "早く知らせが届いた人 8人／10人"], [["region:hill", "run"], "早く知らせが届いた人 4人／10人"], [["delivery:paper", "run"], "早く知らせが届いた人 8人／10人"]], [[["desk:auto", "run"], "案内板で読める知らせ 雨は降らない"], [["desk:watch", "run"], "札の内容が現地と合わなかった"], [["desk:stop", "run"], "確認中。見回りでは強い雨"]]];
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
