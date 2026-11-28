import test from 'node:test';
import assert from 'node:assert/strict';
import {hashCollisionsAndTombstones} from '../src/workshop-keep-finding-keys-after-two-records-choose-the-same-slot.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=hashCollisionsAndTombstones;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.collide.run([trials.collide.answer].flat()).plot.rows.map(r=>r[2]),["1","2","3"]);
 assert.deepEqual(trials.deletion.run([trials.deletion.answer].flat()).plot.rows.map(r=>r[2]),["まだ11がない","他の位置の探索を続ける","目的の札"]);
 assert.deepEqual(trials.resize.run([trials.resize.answer].flat()).plot.rows.map(r=>r[2]),["1","4","なし"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-finding-keys-after-two-records-choose-the-same-slot';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-right-value-from-a-row-column-or-string"]),false);
 assert.equal(visible(["workshop-unhook-a-card-without-breaking-its-neighbors"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(hashCollisionsAndTombstones).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
