import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-identify-compute-bandwidth-and-latency-bottlenecks-from-timing-components records computed observations before advancing',()=>{
  const scenes=[[[["shop:first","step:none","run"],"すべて終わるまで 100ミリ秒"],[["step:count","run"],"すべて終わるまで 60ミリ秒"],[["shop:second","run"],"すべて終わるまで 92.5ミリ秒"],[["step:carry","run"],"すべて終わるまで 60ミリ秒"],[["shop:third","run"],"すべて終わるまで 97.5ミリ秒"],[["step:wait","run"],"すべて終わるまで 60ミリ秒"]],[[["load:low","arrange:serial","run"],"すべて終わるまで 55ミリ秒"],[["load:high","run"],"すべて終わるまで 85ミリ秒"],[["arrange:overlap","run"],"すべて終わるまで 55ミリ秒"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-identify-compute-bandwidth-and-latency-bottlenecks-from-timing-components',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-identify-compute-bandwidth-and-latency-bottlenecks-from-timing-components',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-identify-compute-bandwidth-and-latency-bottlenecks-from-timing-components',stage,actions).done,true);
  }
});

test('workshop-estimate-hosting-capacity-bottlenecks-and-cost-for-a-ferry-rush records computed observations before advancing',()=>{
  const scenes=[[[["staff:one","public:gate","run"],"待つ用事600件"],[["staff:ready","run"],"待つ用事40件"],[["staff:delayed","run"],"待つ用事320件"],[["public:separate","run"],"待つ用事80件"],[["staff:ready","run"],"待つ用事0件"]],[[["staff:short","public:separate","run"],"合わせて 11枚"],[["staff:long","run"],"合わせて 17枚"],[["staff:none","public:gate","run"],"合わせて 6枚"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-estimate-hosting-capacity-bottlenecks-and-cost-for-a-ferry-rush',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-estimate-hosting-capacity-bottlenecks-and-cost-for-a-ferry-rush',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-estimate-hosting-capacity-bottlenecks-and-cost-for-a-ferry-rush',stage,actions).done,true);
  }
});
