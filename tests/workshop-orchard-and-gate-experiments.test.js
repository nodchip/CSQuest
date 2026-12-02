import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-shorten-a-lookup-through-the-orchard records computed observations before advancing',()=>{
  const scenes=[[[["shape:line","target:15","run"],"比べた回数 15回"],[["shape:even","run"],"比べた回数 4回"],[["target:16","run"],"枝の先に札がない"],[["shape:line","run"],"比べた回数 15回"]],[[["layout:slot","mix:normal","run"],"枠を読む回数 1回"],[["layout:list","run"],"次の札へ移る回数 7回"],[["layout:buckets","run"],"印の棚で調べた札 4枚"],[["mix:busy","run"],"印の棚で調べた札 15枚"],[["layout:queue","run"],"荷を親と入れ替えた回数 3回"]],[[["rule:find","run"],"札の数 4枚"],[["rule:wide","run"],"訪ねた札 8 → 4 → 12"],[["rule:deep","run"],"訪ねた札 8 → 4 → 2"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-shorten-a-lookup-through-the-orchard',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-shorten-a-lookup-through-the-orchard',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-shorten-a-lookup-through-the-orchard',stage,actions).done,true);
  }
});

test('workshop-plan-an-answer-before-the-gates-open records computed observations before advancing',()=>{
  const scenes=[[[["roads:20","run"],"10.49秒"],[["roads:30","run"],"1分を超える"]],[[["procedure:all","run"],"30本の候補はすべて調べる"],[["procedure:limited","run"],"調べた範囲 6,000,000 / 1,073,741,824件"],[["procedure:smaller","run"],"外した10本を含む候補は未確認"]],[[["roads:20","rate:100000","run"],"1分に収まる"],[["roads:30","run"],"10737.42秒"],[["rate:1000000","run"],"1073.74秒"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-plan-an-answer-before-the-gates-open',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-plan-an-answer-before-the-gates-open',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-plan-an-answer-before-the-gates-open',stage,actions).done,true);
  }
});
