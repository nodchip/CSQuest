import test from 'node:test';
import assert from 'node:assert/strict';
import {equitableAllocationAndAppealCases} from '../src/workshop-check-who-can-receive-supplies-and-challenge-a-decision.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=equitableAllocationAndAppealCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.allocation.run([trials.allocation.answer].flat()).plot.rows.map(r=>r[3]),["北80%、南50%","北70%、南70%"]);
 assert.deepEqual(trials.appeal.run([trials.appeal.answer].flat()).plot.rows.map(r=>r[1]),["本人には判定に使った条件と訂正方法を伝える","申請の原票を見られる役を限定し、変更した人と理由を記録","集計と運用の決まりを示し、少人数の内訳など個人が推測できる公開を避ける"]);
 assert.deepEqual(trials.impact.run([trials.impact.answer].flat()).plot.rows.map(r=>r[1]),["提案の効果が地区でどう違うかを見る","対象として記録されなかった住民にも影響する","別の配り方が増減させる環境負荷を調べる","担当者と見直し基準を決め、声を聞ける仕組みを置く"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-who-can-receive-supplies-and-challenge-a-decision';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-algorithms-for-the-people-who-use-them')?.available.includes(id)??false;
 assert.equal(visible(["workshop-step-through-the-counting-stones-until-a-rule-returns"]),false);
 assert.equal(visible(["workshop-dispatch-a-supply-cart-using-times-and-open-roads"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(equitableAllocationAndAppealCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
