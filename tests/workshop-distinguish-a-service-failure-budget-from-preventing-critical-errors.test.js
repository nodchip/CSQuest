import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {failureBudgetAndFaultPrevention} from '../src/workshop-distinguish-a-service-failure-budget-from-preventing-critical-errors.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=failureBudgetAndFaultPrevention;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["99.9％以上が所定の時間で成功","１万件の0.1％は10件","確認できない道を開通と断定しない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["まだ使える確認済みの案内を示す","不確かな状態では確定操作をしない","設計や条件を明示し、特に影響が大きい誤りを減らす"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-distinguish-a-service-failure-budget-from-preventing-critical-errors';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-reliability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-set-reliability-requirements-for-a-souvenir-display-and-route-information"]),false);
 assert.equal(visible(["workshop-reduce-defects-through-requirements-review-tests-and-operational-feedback"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(failureBudgetAndFaultPrevention).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-distinguish-a-service-failure-budget-from-preventing-critical-errors";
 const trials=[[[["run"],"許せる遅れ 10"],[["answer:open","run"],"閉まった道を開通と伝えた回数 1"],[["load:small","answer:unknown","run"],"約束を超えた"]],[[["run"],"確認済みの迂回路を案内"],[["copy:old","posting:guess","run"],"閉まった橋が通れると誤って表示"],[["posting:safe","run"],"橋の状況は分からないと案内"]]];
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
