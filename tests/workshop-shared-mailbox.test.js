import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSharedMailboxTrials} from '../src/workshop-shared-mailbox.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSharedMailboxTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 const rows=trials.wait.run([1]).plot.rows;
 assert.deepEqual(rows[2],['C の書き込みを待つ','A、B','C','なし']);
 assert.deepEqual(rows[4],['C の書き込みを再開','B、C','なし','なし']);
 assert.deepEqual(rows.map(r=>r[3]).filter(x=>x!=='なし'),['A','B','C']);
 assert.deepEqual(trials.schedules.run([0]).plot.rows.map(r=>r.slice(1)),[['A、B、C','なし'],['なし','C'],['A、B、C','なし']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-shared-mailbox';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='functional-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-three-styles"]),false);
 assert.equal(visible(["workshop-gathered-lanterns"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopSharedMailboxTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
