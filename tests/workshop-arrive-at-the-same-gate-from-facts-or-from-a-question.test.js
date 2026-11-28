import test from 'node:test';
import assert from 'node:assert/strict';
import {forwardBackwardResolutionCases} from '../src/workshop-arrive-at-the-same-gate-from-facts-or-from-a-question.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=forwardBackwardResolutionCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.forward.run([trials.forward.answer].flat()).plot.rows.map(r=>r[2]),["道が分かる","通れる","知らせを出す"]);
 assert.deepEqual(trials.backward.run([trials.backward.answer].flat()).plot.rows.map(r=>r[1]),["通れる規則の条件。灯りがあれば導ける","もう一つの条件。記録にあるか調べる","通った後の別の規則であり、この問いには不要"]);
 assert.deepEqual(trials.resolution.run([trials.resolution.answer].flat()).plot.rows.map(r=>r[1]),["¬鍵 ∨ 通れる","通れる","空の節"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-arrive-at-the-same-gate-from-facts-or-from-a-question';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-claims-and-follow-their-evidence')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-mixed-strategy-at-the-two-color-table"]),false);
 assert.equal(visible(["workshop-make-clauses-that-keep-the-gate-rules-equivalent"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(forwardBackwardResolutionCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
