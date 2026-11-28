import test from 'node:test';
import assert from 'node:assert/strict';
import {irisBayesWorkedExamples} from '../src/workshop-update-the-iris-estimate-after-measuring-a-petal.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=irisBayesWorkedExamples;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.actual.run([trials.actual.answer].flat()).plot.rows.map(r=>r[3]),[50,50,100]);
 assert.deepEqual(trials.derive.run([trials.derive.answer].flat()).plot.rows.map(r=>r[1]),["P(H) × P(E｜H)","P(E) × P(H｜E)","二つを等しくおき、P(E)で割れる"]);
 assert.deepEqual(trials.prior.run([trials.prior.answer].flat()).plot.rows.map(r=>r[3]),[88,16,"104"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-update-the-iris-estimate-after-measuring-a-petal';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-how-to-represent-and-update-knowledge')?.available.includes(id)??false;
 assert.equal(visible(["workshop-narrow-the-lantern-towers-colors-before-backtracking"]),false);
 assert.equal(visible(["workshop-keep-symbolic-seals-and-learned-numbers-for-different-jobs"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(irisBayesWorkedExamples).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
