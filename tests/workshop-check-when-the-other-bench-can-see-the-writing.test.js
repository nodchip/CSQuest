import test from 'node:test';
import assert from 'node:assert/strict';
import {memoryOrderingAndPublication} from '../src/workshop-check-when-the-other-bench-can-see-the-writing.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=memoryOrderingAndPublication;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.orders.run([trials.orders.answer].flat()).plot.rows.map(r=>r[2]),["yを読む","xを読む"]);
 assert.deepEqual(trials.buffer.run([trials.buffer.answer].flat()).plot.rows.map(r=>r[3]),["まだなし","西は0、東も0","以前の読取りは変わらない"]);
 assert.deepEqual(trials.release.run([trials.release.answer].flat()).plot.rows.map(r=>r[2]),["旗1を release で書く","旗1を読んだら品物を見る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-when-the-other-bench-can-see-the-writing';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-chute-until-all-its-writers-have-left"]),false);
 assert.equal(visible(["workshop-put-each-kind-of-tag-near-the-work-that-uses-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(memoryOrderingAndPublication).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
