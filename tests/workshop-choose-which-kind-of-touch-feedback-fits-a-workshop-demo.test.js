import test from 'node:test';
import assert from 'node:assert/strict';
import {hapticFeedbackDesign} from '../src/workshop-choose-which-kind-of-touch-feedback-fits-a-workshop-demo.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=hapticFeedbackDesign;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.devices.run([trials.devices.answer].flat()).plot.rows.map(r=>r[2]),["選択の受け付けを知らせる","どの指が仮想の部品に触れたかを知らせる","物を押したときの反力を感じる"]);
 assert.deepEqual(trials.feedback.run([trials.feedback.answer].flat()).plot.rows.map(r=>r[2]),["選んだ道具の名前と「確定」","同じ作業が続けられる","確定したかどうかは文字で残す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-which-kind-of-touch-feedback-fits-a-workshop-demo';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-interaction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-the-same-swipe-on-two-handheld-platforms"]),false);
 assert.equal(visible(["workshop-turn-a-hand-pose-into-one-command-and-check-false-triggers"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(hapticFeedbackDesign).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
