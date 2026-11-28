import test from 'node:test';
import assert from 'node:assert/strict';
import {optimisticConflictAndProgress} from '../src/workshop-decide-when-to-wait-and-when-to-retry-an-update.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=optimisticConflictAndProgress;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.few.run([trials.few.answer].flat()).plot.rows.map(r=>r[2]),["鍵を一つずつ譲る","鍵が空くまで他は待つ"]);
 assert.deepEqual(trials.many.run([trials.many.answer].flat()).plot.rows.map(r=>r[2]),["3","2","1","0"]);
 assert.deepEqual(trials.progress.run([trials.progress.answer].flat()).plot.rows.map(r=>r[3]),["不一致","不一致","不一致"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-decide-when-to-wait-and-when-to-retry-an-update';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-what-to-tell-each-village-when-the-bridge-is-cut"]),false);
 assert.equal(visible(["workshop-compare-confirmations-when-replies-may-disagree"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(optimisticConflictAndProgress).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
