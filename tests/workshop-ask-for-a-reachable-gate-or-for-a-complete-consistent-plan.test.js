import test from 'node:test';
import assert from 'node:assert/strict';
import {prologAndAnswerSetCases} from '../src/workshop-ask-for-a-reachable-gate-or-for-a-complete-consistent-plan.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=prologAndAnswerSetCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.unify.run([trials.unify.answer].flat()).plot.rows.map(r=>r[1]),["aからbとd、bからcへ直接行ける","一辺で行ける場合を扱う","途中のZを通って行ける場合を扱う"]);
 assert.deepEqual(trials.stable.run([trials.stable.answer].flat()).plot.rows.map(r=>r[1]),["西が選ばれていない場合に、東を選ぶ","東が選ばれていない場合に、西を選ぶ","選択一つで規則を満たせる二つの安定モデル"]);
 assert.deepEqual(trials.constraint.run([trials.constraint.answer].flat()).plot.rows.map(r=>r[1]),["東は閉じているという事実","閉じた東を選ぶ候補を認めない","東が選ばれず、制約にも反しない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-ask-for-a-reachable-gate-or-for-a-complete-consistent-plan';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-claims-and-follow-their-evidence')?.available.includes(id)??false;
 assert.equal(visible(["workshop-revise-the-bridge-judgment-when-a-new-notice-arrives"]),false);
 assert.equal(visible(["workshop-track-what-a-door-action-changes-and-when-a-track-is-shared"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(prologAndAnswerSetCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
