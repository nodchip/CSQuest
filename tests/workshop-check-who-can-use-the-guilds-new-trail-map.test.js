import test from 'node:test';
import assert from 'node:assert/strict';
import {inclusiveGuildTrailMap} from '../src/workshop-check-who-can-use-the-guilds-new-trail-map.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=inclusiveGuildTrailMap;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["晴れた室内で案内を読めた","画面に光が映り、文字を読めなかった","二本指で同時に押すと別の画面になった"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["明るさ、文字、表示の読み順","力や手の動き、読み上げで選べるか","雨、手荷物、通信の有無"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-who-can-use-the-guilds-new-trail-map';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accountability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-test-a-conflicting-edit-in-a-shared-route-ledger"]),false);
 assert.equal(visible(["workshop-include-repair-and-disposal-when-choosing-a-guide-lantern"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(inclusiveGuildTrailMap).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
