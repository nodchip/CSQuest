import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopGiveTheNextWorkerATurnTrials} from '../src/workshop-give-the-next-worker-a-turn.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopGiveTheNextWorkerATurnTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.blocked.run([trials.blocked.answer].flat()).plot.rows.map(r=>r[2]),["青","赤"]);
 assert.deepEqual(trials.orders.run([trials.orders.answer].flat()).plot.rows.map(r=>r[1]),["二人とも止まる","二人とも完了","二人とも完了"]);
 assert.deepEqual(trials.priority.run([trials.priority.answer].flat()).plot.rows.map(r=>r[1]),["0回","1回"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[0]),["CPUで動ける古い仕事","記憶装置の離れた場所を読む依頼","空いた枠を待つセマフォの利用者"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-give-the-next-worker-a-turn';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='work-together-without-losing-count')?.available.includes(id)??false;
 assert.equal(visible(["workshop-share-the-bench-or-send-a-note"]),false);
 assert.equal(visible(["workshop-keep-both-ledger-increments"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopGiveTheNextWorkerATurnTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
