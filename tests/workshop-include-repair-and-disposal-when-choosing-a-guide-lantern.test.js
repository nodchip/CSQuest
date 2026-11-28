import test from 'node:test';
import assert from 'node:assert/strict';
import {guideLanternLifecycle} from '../src/workshop-include-repair-and-disposal-when-choosing-a-guide-lantern.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideLanternLifecycle;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[3]),["全体を交換するので9単位","灯りの部品だけ交換して3単位"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["交換部品の在庫と修理手順が分からない","故障時に道の状態を別の方法で見たい","外した部品を誰が回収するのか分からない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-include-repair-and-disposal-when-choosing-a-guide-lantern';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accountability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-coordinate-a-shared-gathering-with-text-and-avatar-gestures"]),false);
 assert.equal(visible(["workshop-test-a-conflicting-edit-in-a-shared-route-ledger"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(guideLanternLifecycle).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
