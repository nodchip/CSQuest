import test from 'node:test';
import assert from 'node:assert/strict';
import {questionGateAccessibilityAssumptions} from '../src/workshop-question-assumptions-about-who-needs-an-accessible-gate.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=questionGateAccessibilityAssumptions;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["硬い取っ手を引けない","同じ取っ手が使いづらい","手を伸ばして引きづらい"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["自分で選んで通れる方法があるか","人と環境による違いを確かめたか","戸の必要な力、届く高さ、操作の形は変えられるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-question-assumptions-about-who-needs-an-accessible-gate';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accessibility')?.available.includes(id)??false;
 assert.equal(visible(["workshop-provide-visual-audio-and-touch-ways-to-check-a-gate-warning"]),false);
 assert.equal(visible(["workshop-inspect-a-keyboard-operated-gate-control-against-web-standards"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(questionGateAccessibilityAssumptions).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
