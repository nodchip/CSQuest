import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {controlCardEachStep} from '../src/workshop-read-a-control-card-at-each-step.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=controlCardEachStep;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.build.run([trials.build.answer].flat()).plot.rows.map(r=>r[3]),["10","4","結果が決まる"]);
 assert.deepEqual(trials.micro.run([trials.micro.answer].flat()).plot.rows.map(r=>r[2]),["1010","0001","0110","0001"]);
 assert.deepEqual(trials.match.run([trials.match.answer].flat()).plot.rows.map(r=>r[2]),["1010","0110","0001","0000"]);
 assert.deepEqual(trials.change.run([trials.change.answer].flat()).plot.rows.map(r=>r[2]),["表と次の語を選ぶ規則を見直す","制御語を選ぶ条件や飛び先を持てる","制御記憶が書換え可能か、装置の仕組みを調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-a-control-card-at-each-step';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-path-that-runs-the-workshops-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-one-long-step-with-two-short-ones"]),false);
 assert.equal(visible(["workshop-wire-the-signals-for-each-command"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(controlCardEachStep).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-read-a-control-card-at-each-step";
 const trials=[[[["run"],"途中の石 10、答えの石 まだ書いていない"],[["phase:second","run"],"答えの石 10"],[["op:sub","run"],"答えの石 4"],[["phase:first","run"],"途中の石 4、答えの石 まだ書いていない"]],[[["zero","one","run"],"答えの石 10"],[["sub","zero","run"],"違う札を読もうとしたか 読まなかった"],[["two","three","run"],"答えの石 4"]],[[["run"],"答えの石 10"],[["op:sub","run"],"答えの石 4"],[["op:invalid","run"],"答えの石 変わらない"],[["kind:micro","run"],"答えの石 変わらない"],[["op:sub","run"],"答えの石 4"],[["op:add","run"],"答えの石 10"]],[[["run"],"答えを書いた石 10"],[["rule:skip","run"],"答えを書いた石 書かなかった"],[["rule:correct","run"],"引き算の答えとして使えるか 使える"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
