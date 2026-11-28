import test from 'node:test';
import assert from 'node:assert/strict';
import {messengerMeaningCases} from '../src/workshop-read-who-did-what-and-what-a-messenger-only-intends.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=messengerMeaningCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2,1]);
 assert.deepEqual(trials.roles.run([trials.roles.answer].flat()).plot.rows.map(r=>r[2]),["りか","りか","さき"]);
 assert.deepEqual(trials.scope.run([trials.scope.answer].flat()).plot.rows.map(r=>r[1]),["人ごとに別々の門でも成り立つ","一つの門で全員が渡したことが必要","前の読み方は成り立つ。共通の門を問う後の読み方は成り立たない"]);
 assert.deepEqual(trials.time.run([trials.time.answer].flat()).plot.rows.map(r=>r[1]),["渡す出来事が先","閉じる出来事は渡す時間内","門を閉じたという事実や時間の関係は書かれていない"]);
 assert.deepEqual(trials.belief.run([trials.belief.answer].flat()).plot.rows.map(r=>r[1]),["話者の信念。実際の開閉は未確認","話者の望み","確認する計画や意図。まだ確認していない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-who-did-what-and-what-a-messenger-only-intends';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-meaning-in-the-words-and-their-context')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-a-sentence-one-adjacent-span-at-a-time"]),false);
 assert.equal(visible(["workshop-compare-two-ways-to-attach-the-telescope-in-a-sentence"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(messengerMeaningCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
