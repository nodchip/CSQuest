import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-measure-crossing-detection-fairness-and-publish-a-useful-explanation records computed observations before advancing',()=>{
  const scenes=[[[["place:plaza","run"],"2 / 100回（2％）"],[["place:shade","run"],"5 / 20回（25％）"]],[[["numbers:counts","plan:none","run"],"日陰の道 5件"],[["numbers:rates","run"],"日陰の道 5 / 20回（25％）"],[["plan:follow","run"],"市場の受付で連絡を受ける"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-measure-crossing-detection-fairness-and-publish-a-useful-explanation',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-measure-crossing-detection-fairness-and-publish-a-useful-explanation',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-measure-crossing-detection-fairness-and-publish-a-useful-explanation',stage,actions).done,true);
  }
});

test('workshop-compare-condition-specific-robot-tests-and-interpret-a-published-bias-audit records computed observations before advancing',()=>{
  const scenes=[[[["place:plaza","setting:original","run"],"2 / 100回（2％）"],[["place:shade","run"],"5 / 20回（25％）"],[["setting:cautious","run"],"1 / 20回（5％）"],[["place:plaza","run"],"2 / 100回（2％）"],[["place:empty","run"],"6 / 50回（12％）"],[["setting:original","run"],"1 / 50回（2％）"]],[[["record:academy","claim:market","run"],"この帳面だけでは答えが出ない"],[["claim:sort","run"],"この試験で使った条件の結果が分かる"],[["record:workshop","claim:market","run"],"この試験で使った条件の結果が分かる"],[["claim:all","run"],"この帳面だけでは答えが出ない"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-compare-condition-specific-robot-tests-and-interpret-a-published-bias-audit',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-compare-condition-specific-robot-tests-and-interpret-a-published-bias-audit',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-compare-condition-specific-robot-tests-and-interpret-a-published-bias-audit',stage,actions).done,true);
  }
});
