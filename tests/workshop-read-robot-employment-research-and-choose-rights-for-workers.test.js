import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopRobotImpacts} from '../src/workshop-read-robot-employment-research-and-choose-rights-for-workers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopRobotImpacts;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.study.run([trials.study.answer].flat()).plot.rows.map(r=>r[2]),["−0.77%","−0.42%"]);
 assert.deepEqual(trials.workers.run([trials.workers.answer].flat()).plot.rows.map(r=>r[2]),["働き手、職場、訓練の担当","働き手、経営側、地域の利用者","変更される人、代表者"]);
 assert.deepEqual(trials.privacy.run([trials.privacy.answer].flat()).plot.rows.map(r=>r[2]),["必要な範囲と期間に制限","使う前に説明し、停止と消去ができる","元の目的とは別に必要性や同意を確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-robot-employment-research-and-choose-rights-for-workers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-carry-with-a-person-using-space-and-clear-signals"]),false);
 assert.equal(visible(["workshop-ask-before-helping-and-check-when-old-success-does-not-transfer"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopRobotImpacts).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
