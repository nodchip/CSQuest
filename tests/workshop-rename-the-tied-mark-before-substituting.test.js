import test from 'node:test';
import assert from 'node:assert/strict';
import {captureAvoidingSelectorCases} from '../src/workshop-rename-the-tied-mark-before-substituting.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=captureAvoidingSelectorCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.capture.run([trials.capture.answer].flat()).plot.rows.map(r=>r[2]),["外の y","y","なし"]);
 assert.deepEqual(trials.substitute.run([trials.substitute.answer].flat()).plot.rows.map(r=>r[2]),["a a","λx. x","λy. f y"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[1]),["((λa. λb. a) P) Q","(λb. P) Q","P"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-rename-the-tied-mark-before-substituting';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='match-a-rule-to-a-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-any-accepting-branch-with-the-right-kind-of-memory"]),false);
 assert.equal(visible(["workshop-keep-a-claim-true-through-each-step"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(captureAvoidingSelectorCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
