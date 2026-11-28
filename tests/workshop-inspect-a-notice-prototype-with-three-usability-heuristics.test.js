import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectThreeUsabilityHeuristics} from '../src/workshop-inspect-a-notice-prototype-with-three-usability-heuristics.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=inspectThreeUsabilityHeuristics;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["送信したかを示す表示が出ない","確認も取り消しもない","東門という利用者の語が『端末4』と表示される"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["問題、作業の条件と原則を記録","同じ問題を統合し、影響の大きさや起き方を整理","実際の目的を伝え、どこで迷うかを見る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-inspect-a-notice-prototype-with-three-usability-heuristics';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-evaluation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-calculate-the-cost-and-benefits-of-more-accessible-directions"]),false);
 assert.equal(visible(["workshop-check-the-rules-before-recruiting-travelers-for-a-study"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(inspectThreeUsabilityHeuristics).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
