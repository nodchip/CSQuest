import test from 'node:test';
import assert from 'node:assert/strict';
import {compareExchangeTally} from '../src/workshop-raise-the-shared-tally-only-if-the-old-value-matches.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareExchangeTally;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.cas.run([trials.cas.answer].flat()).plot.rows.map(r=>r[2]),["10","10","10"]);
 assert.deepEqual(trials.retry.run([trials.retry.answer].flat()).plot.rows.map(r=>r[2]),["10を書こうとした","11"]);
 assert.deepEqual(trials.ordering.run([trials.ordering.answer].flat()).plot.rows.map(r=>r[1]),["目印より先に準備する","済んだ値を合図で公開する","公開を確認して値を読む"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-raise-the-shared-tally-only-if-the-old-value-matches';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-kiln-without-keeping-the-attendant-busy"]),false);
 assert.equal(visible(["workshop-let-checked-tags-start-the-next-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(compareExchangeTally).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
