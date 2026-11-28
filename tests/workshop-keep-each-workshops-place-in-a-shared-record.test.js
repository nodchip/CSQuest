import test from 'node:test';
import assert from 'node:assert/strict';
import {keyValuePartitionVersion} from '../src/workshop-keep-each-workshops-place-in-a-shared-record.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=keyValuePartitionVersion;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.map.run([trials.map.answer].flat()).plot.rows.map(r=>r[2]),["共通の帳面で青札を更新","共通の帳面で赤札を更新","どちらの版を変更するか照合が必要"]);
 assert.deepEqual(trials.divide.run([trials.divide.answer].flat()).plot.rows.map(r=>r[2]),["N〜Z の札","同じ札の別の写し","新しい版も参照できる"]);
 assert.deepEqual(trials.version.run([trials.version.answer].flat()).plot.rows.map(r=>r[2]),["変更しない写しを残す","新しい版を作って公開","元にした版は7"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-each-workshops-place-in-a-shared-record';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-put-each-kind-of-tag-near-the-work-that-uses-it"]),false);
 assert.equal(visible(["workshop-check-when-the-other-bench-can-see-the-writing"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(keyValuePartitionVersion).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
