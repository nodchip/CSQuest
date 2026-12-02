import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-verify-a-trail-without-searching-for-one records computed observations before advancing',()=>{
  const scenes=[[[["route:walk","run"],"四つの門を一度ずつ通れる"],[["route:repeat","run"],"一度ずつ通っていない"],[["route:jump","run"],"西から北へは道がない"]],[[["map:open","procedure:given","run"],"確かめた順 1通り"],[["procedure:all","run"],"通れる順 2通り"],[["map:closed","procedure:given","run"],"この札の順は通れない"],[["procedure:all","run"],"地図のどの順でも通れない"]],[[["scope:examples","solver:decide","run"],"ほかの問いでも写せるかは未確認"],[["scope:all","solver:check","run"],"早く解けるかはまだ分からない"],[["solver:decide","run"],"仮定がそろった"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-verify-a-trail-without-searching-for-one',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-verify-a-trail-without-searching-for-one',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-verify-a-trail-without-searching-for-one',stage,actions).done,true);
  }
});

test('workshop-turn-clause-tokens-into-a-graph-puzzle records computed observations before advancing',()=>{
  const scenes=[[[["rule:group","run"],"ひも 9本"],[["rule:strict","run"],"ひも 13本"]],[[["0:火","1:!火","2:土","run"],"火を使う札と火を使わない札が食い違う"],[["1:風","run"],"三組で同じ決まりを使える"],[["0:風","1:土","2:!風","run"],"風を使う札と風を使わない札が食い違う"]],[[["case:possible","rule:strict","run"],"元の決まり 守れる"],[["case:blocked","run"],"ひもで結ばれていない三枚 取れない"],[["rule:group","run"],"この例では答えが変わった"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-turn-clause-tokens-into-a-graph-puzzle',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-turn-clause-tokens-into-a-graph-puzzle',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-turn-clause-tokens-into-a-graph-puzzle',stage,actions).done,true);
  }
});
