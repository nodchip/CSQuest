import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-save-two-rows-or-keep-the-whole-ribbon-grid records computed observations before advancing',()=>{
  const scenes=[[[["pattern:blue","run"],"両方で同じ順に選べた"],[["pattern:reverse","run"],"同じ順に選べなかった"],[["pattern:red","run"],"両方で同じ順に選べた"],[["pattern:cross","run"],"二本目で選べた位置 1か所"]],[[["keep:full","run"],"必要なマス 25マス"],[["keep:rolling","run"],"必要なマス 10マス"]],[[["keep:full","run"],"数え直したマス 0マス"],[["keep:rolling","run"],"このたどり方では戻れない"],[["keep:recompute","run"],"数え直したマス 4マス"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-save-two-rows-or-keep-the-whole-ribbon-grid',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-save-two-rows-or-keep-the-whole-ribbon-grid',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-save-two-rows-or-keep-the-whole-ribbon-grid',stage,actions).done,true);
  }
});

test('workshop-put-a-ceiling-and-a-floor-on-work records computed observations before advancing',()=>{
  const scenes=[[[["n:1","cap:low","run"],"上限を超えた"],[["cap:high","run"],"上限に収まった"],[["n:2","run"],"作業の回数 23回"],[["n:8","run"],"作業の回数 215回"]],[[["n:1","power:3","run"],"上下の見積もりの間に入る"],[["n:4","run"],"下の見積もりより作業が少ない"],[["power:2","run"],"上下の見積もりの間に入る"]],[[["n:1","limit:fixed","run"],"枠に収まる"],[["n:4","run"],"枠が足りない"],[["limit:scaled","run"],"用意した枠 28枠"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-put-a-ceiling-and-a-floor-on-work',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-put-a-ceiling-and-a-floor-on-work',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-put-a-ceiling-and-a-floor-on-work',stage,actions).done,true);
  }
});
