import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultReasoningAndArgumentsCases} from '../src/workshop-revise-the-bridge-judgment-when-a-new-notice-arrives.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=defaultReasoningAndArgumentsCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.defaultRule.run([trials.defaultRule.answer].flat()).plot.rows.map(r=>r[2]),["通ってよいと仮に判断","通ってよいという判断を取り下げる","どの情報を現在の記録に使うか決め直す"]);
 assert.deepEqual(trials.monotonic.run([trials.monotonic.answer].flat()).plot.rows.map(r=>r[2]),["雨と規則から石が濡れると引き続き言える","通れるという既定の判断を取り下げる"]);
 assert.deepEqual(trials.arguments.run([trials.arguments.answer].flat()).plot.rows.map(r=>r[2]),["","BからAを退ける","CからBを退ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-revise-the-bridge-judgment-when-a-new-notice-arrives';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-claims-and-follow-their-evidence')?.available.includes(id)??false;
 assert.equal(visible(["workshop-give-the-guilds-records-meanings-that-can-be-combined"]),false);
 assert.equal(visible(["workshop-join-two-archives-on-a-shared-place-identifier"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(defaultReasoningAndArgumentsCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
