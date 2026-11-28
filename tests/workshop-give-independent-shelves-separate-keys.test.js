import test from 'node:test';
import assert from 'node:assert/strict';
import {lockGuardGranularity} from '../src/workshop-give-independent-shelves-separate-keys.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=lockGuardGranularity;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.granularity.run([trials.granularity.answer].flat()).plot.rows.map(r=>r[2]),["4","1","二人は同時に持てない"]);
 assert.deepEqual(trials.convoy.run([trials.convoy.answer].flat()).plot.rows.map(r=>r[3]),["5","4"]);
 assert.deepEqual(trials.coupled.run([trials.coupled.answer].flat()).plot.rows.map(r=>r[1]),["南か北の片方","南と北。両方の更新条件を守る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-give-independent-shelves-separate-keys';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-let-checked-tags-start-the-next-work"]),false);
 assert.equal(visible(["workshop-raise-the-shared-tally-only-if-the-old-value-matches"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(lockGuardGranularity).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
