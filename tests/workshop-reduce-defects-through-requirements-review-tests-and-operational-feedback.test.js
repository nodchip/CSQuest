import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {lifecycleDefectPreventionAndRemoval} from '../src/workshop-reduce-defects-through-requirements-review-tests-and-operational-feedback.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=lifecycleDefectPreventionAndRemoval;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["利用者と例外の期待を確認","境界と役割、コードを仲間と点検","観察した条件を記録し、回帰試験を追加"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["満員を知らせ、保存を変えない","通常と満員、旧保存、失敗した条件を再確認","似た用件の確認と、実際に起きた場合の連絡"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reduce-defects-through-requirements-review-tests-and-operational-feedback';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-reliability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-calculate-observed-failure-frequency-and-availability-from-a-service-log"]),false);
 assert.equal(visible(["workshop-set-reliability-requirements-for-a-souvenir-display-and-route-information"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(lifecycleDefectPreventionAndRemoval).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-reduce-defects-through-requirements-review-tests-and-operational-feedback";
 const trials=[[[["run"],"予約札を残した"],[["places:full","run"],"満員を伝え"],[["door:south","run"],"場所がないのに予約札が増えた"],[["rule:shared","run"],"満員を伝え"]],[[["run"],"一席に一枚"],[["record:old","run"],"一席に二枚"],[["repair:data","run"],"一席に一枚"]]];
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
