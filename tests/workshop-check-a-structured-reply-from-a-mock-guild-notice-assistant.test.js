import test from 'node:test';
import assert from 'node:assert/strict';
import {validateMockLanguageReply} from '../src/workshop-check-a-structured-reply-from-a-mock-guild-notice-assistant.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=validateMockLanguageReply;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["港ごとの現在の出航時刻を知らせる","西09:35、東は未定。知らせの時刻以外は補わない","港、時刻または未定、根拠になった知らせ"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["09:35／09:35","未定／09:50","東の値が原本にないため保留できる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-a-structured-reply-from-a-mock-guild-notice-assistant';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-an-interactive-drawing-tool-responsive-by-batching-updates-without-losing-strokes"]),false);
 assert.equal(visible(["workshop-build-a-quiet-accompaniment-aligned-to-an-original-bell-phrase"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(validateMockLanguageReply).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
