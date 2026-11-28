import test from 'node:test';
import assert from 'node:assert/strict';
import {checkResearchReviewBeforeRecruiting} from '../src/workshop-check-the-rules-before-recruiting-travelers-for-a-study.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=checkResearchReviewBeforeRecruiting;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["研究として承認が必要か、免除等に該当するか","募集、任意の参加、記録、保管と共有の方法","説明を受け、参加するか自分で決める"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["迷った箇所を記録。氏名や声は記録しない","参加者の声を録音して、他の工房にも共有","変更の審査、説明と選択、利用範囲"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-rules-before-recruiting-travelers-for-a-study';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-evaluation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trace-historical-exclusion-to-choices-in-data-and-media-design"]),false);
 assert.equal(visible(["workshop-calculate-the-cost-and-benefits-of-more-accessible-directions"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(checkResearchReviewBeforeRecruiting).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
