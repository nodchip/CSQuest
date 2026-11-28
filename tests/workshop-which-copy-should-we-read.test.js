import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWhichCopyShouldWeReadTrials} from '../src/workshop-which-copy-should-we-read.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWhichCopyShouldWeReadTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,2]);
 assert.deepEqual(trials.shared.run([trials.shared.answer].flat()).plot.rows.map(r=>r[3]),["—","6","—","7"]);
 assert.deepEqual(trials.shared.run([trials.shared.answer].flat()).plot.rows.map(r=>r[2]),["無効","S・6","無効","S・7"]);
 assert.deepEqual(trials.file.run([trials.file.answer].flat()).plot.rows.map(r=>r[1]),["6","7"]);
 assert.deepEqual(trials.database.run([trials.database.answer].flat()).plot.rows.map(r=>r[1]),["6","6","7"]);
 assert.deepEqual(trials.replicas.run([trials.replicas.answer].flat()).plot.rows.map(r=>r[2]),["4","4","4","3"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-which-copy-should-we-read';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='trust-the-workshop-copy')?.available.includes(id)??false;
 assert.equal(visible(["workshop-make-a-clock-for-jobs"]),false);
 assert.equal(visible(["workshop-choose-what-the-queue-should-protect"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWhichCopyShouldWeReadTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
