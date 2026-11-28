import test from 'node:test';
import assert from 'node:assert/strict';
import {cognitiveCuesAndDefaults} from '../src/workshop-design-for-resumption-and-review-a-default-choice.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=cognitiveCuesAndDefaults;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["最後に確定した札と次に確認する未処理の札を表示","欄の色だけを変え、変化に気付けば進める","消えた一覧を思い出して続ける"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["案内文と切替操作は同じ","案内文と切替操作は同じ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-design-for-resumption-and-review-a-default-choice';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-include-distant-and-present-members-in-a-gate-decision"]),false);
 assert.equal(visible(["workshop-compare-reach-and-target-size-at-a-trail-control"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(cognitiveCuesAndDefaults).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
