import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateInclusiveDesignReturn} from '../src/workshop-calculate-the-cost-and-benefits-of-more-accessible-directions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=estimateInclusiveDesignReturn;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["40工房時間","毎年6工房時間","毎年22工房時間の節約"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["3年で42時間。前の見積もりより24時間少ない","頼まなくても道を選べることは工房時間に含まれない","制度や当事者への責任は収支の指標で決まらない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-calculate-the-cost-and-benefits-of-more-accessible-directions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accessibility')?.available.includes(id)??false;
 assert.equal(visible(["workshop-plan-user-research-and-co-design-a-gate-grip"]),false);
 assert.equal(visible(["workshop-trace-historical-exclusion-to-choices-in-data-and-media-design"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(estimateInclusiveDesignReturn).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
