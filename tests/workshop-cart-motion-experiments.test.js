import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-keep-a-carts-route-and-smooth-its-timing records computed observations before advancing',()=>{
  const scenes=[[[["path:direct","pace:1","run"],"棚に当たる"],[["pace:3","run"],"棚に当たる"],[["path:around","run"],"棚をよけて着く"]],[[["time:1","run"],"約束の範囲を超えた"],[["time:2","run"],"約束の範囲で着いた"],[["time:3","run"],"途中で一番速いとき 0.5"]],[[["time:2","run"],"約束の範囲を超えた"],[["time:3","run"],"約束の範囲で着いた"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-keep-a-carts-route-and-smooth-its-timing',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-keep-a-carts-route-and-smooth-its-timing',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-keep-a-carts-route-and-smooth-its-timing',stage,actions).done,true);
  }
});

test('workshop-review-clearances-stopping-margins-and-a-safe-pause-for-a-public-service-cart records computed observations before advancing',()=>{
  const scenes=[[[["view:corner","surface:dry","run"],"手前で待つ"],[["view:open","run"],"見通しの条件を満たした"],[["surface:wet","run"],"必要な距離 2.75 m"]],[[["observation:open","keeper:auto","run"],"人の道を空けて進む"],[["observation:crowded","run"],"歩く人の幅が足りない"],[["observation:failed","run"],"通り道の様子が分からない"],[["observation:open","keeper:pause","run"],"係が止めた"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-review-clearances-stopping-margins-and-a-safe-pause-for-a-public-service-cart',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-review-clearances-stopping-margins-and-a-safe-pause-for-a-public-service-cart',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-review-clearances-stopping-margins-and-a-safe-pause-for-a-public-service-cart',stage,actions).done,true);
  }
});
