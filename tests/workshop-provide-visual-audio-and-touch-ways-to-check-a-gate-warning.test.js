import test from 'node:test';
import assert from 'node:assert/strict';
import {visualAudioTouchGateWarning} from '../src/workshop-provide-visual-audio-and-touch-ways-to-check-a-gate-warning.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=visualAudioTouchGateWarning;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["表示が読めず閉鎖の場所が不明","音だけでは用件と迂回先が分からない","正確に二本指を当てられない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["文字・記号と十分なコントラストを使う","内容を話し、文字でも確かめられるようにする","十分な幅と間隔、キーボード等の代替、一度の操作"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-provide-visual-audio-and-touch-ways-to-check-a-gate-warning';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accessibility')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-one-route-notice-that-works-in-several-conditions"]),false);
 assert.equal(visible(["workshop-match-wayfinding-barriers-to-assistive-tools-and-clear-controls"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(visualAudioTouchGateWarning).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
