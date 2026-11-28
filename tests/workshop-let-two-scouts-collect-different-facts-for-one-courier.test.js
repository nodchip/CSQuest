import test from 'node:test';
import assert from 'node:assert/strict';
import {collaborativeEvidenceLedgerCases} from '../src/workshop-let-two-scouts-collect-different-facts-for-one-courier.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=collaborativeEvidenceLedgerCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.requests.run([trials.requests.answer].flat()).plot.rows.map(r=>r[2]),["道の識別子、状態、観測時刻、出所","同じ形式で、峠について報告","必要な報告を頼み、使った根拠を残す"]);
 assert.deepEqual(trials.lateReport.run([trials.lateReport.answer].flat()).plot.rows.map(r=>r[2]),["9:11","9:13","最新の観測は9:10"]);
 assert.deepEqual(trials.conflict.run([trials.conflict.answer].flat()).plot.rows.map(r=>r[1]),["両方の出所を持ち、確認の依頼を送る","今の配達に必要なら、そちらに経路を作る","以前と新しい状態を分け、判断の理由をあとから確認できる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-let-two-scouts-collect-different-facts-for-one-courier';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-agents-that-can-work-with-others')?.available.includes(id)??false;
 assert.equal(visible(["workshop-pay-for-a-forecast-only-when-it-can-change-the-right-decision"]),false);
 assert.equal(visible(["workshop-learn-from-the-route-you-chose-before-choosing-again"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(collaborativeEvidenceLedgerCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
