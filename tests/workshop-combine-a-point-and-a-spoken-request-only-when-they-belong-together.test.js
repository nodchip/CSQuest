import test from 'node:test';
import assert from 'node:assert/strict';
import {combineModalEvents} from '../src/workshop-combine-a-point-and-a-spoken-request-only-when-they-belong-together.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=combineModalEvents;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.join.run([trials.join.answer].flat()).plot.rows.map(r=>r[2]),["南の橋","北の坂","「この道を見せて」","指した先を候補に示す"]);
 assert.deepEqual(trials.conflict.run([trials.conflict.answer].flat()).plot.rows.map(r=>r[2]),["候補の一覧を開く","選んだ名前を示す","文字と読み上げで結果を伝える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-combine-a-point-and-a-spoken-request-only-when-they-belong-together';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-interaction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-turn-a-hand-pose-into-one-command-and-check-false-triggers"]),false);
 assert.equal(visible(["workshop-choose-which-kind-of-touch-feedback-fits-a-workshop-demo"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(combineModalEvents).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
