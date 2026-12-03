import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {automateBoundedTrialsAndFaultLogging} from '../src/workshop-automate-bounded-input-tests-and-log-failures-for-replay.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=automateBoundedTrialsAndFaultLogging;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["正の数でないので拒否。残り4","受付して選んだ数だけ減る","空きを越えるので拒否。残り4"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["対象版、設定、合否と未実施","生成の設定と実際に選んだ値","期待と実際、最小の再現条件、担当と再試験"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-automate-bounded-input-tests-and-log-failures-for-replay';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-limits-of-tests-for-high-consequence-controls-and-floating-point-results"]),false);
 assert.equal(visible(["workshop-compare-static-analysis-coverage-and-dynamic-fault-isolation-tools"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(automateBoundedTrialsAndFaultLogging).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-automate-bounded-input-tests-and-log-failures-for-replay";
 const trials=[[[["run"],"受け付けた数 8件"],[["seed:red","run"],"受け付けた数 15件"]],[[["run"],"もう一度確認する札 4"],[["version:fixed","run"],"約束どおりの返事 24件 / 24件"]]];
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
