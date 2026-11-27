import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWaitingResultsTrials} from '../src/workshop-waiting-results.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWaitingResultsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.await.run([0]).plot.rows.map(r=>r[2]),['いいえ','いいえ','いいえ','はい']);
 assert.deepEqual(trials.states.run([2]).plot.rows.map(r=>r[1]),['保留中','履行','拒否']);
 assert.deepEqual(trials.futures.run([1]).plot.rows.map(r=>r[2]),['result() は呼んだスレッドで待つ','result() は3を返す','result() は ValueError を送る']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-waiting-results';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-quiet-relays"]),false);
 assert.equal(visible(["workshop-two-tower-accord"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWaitingResultsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
