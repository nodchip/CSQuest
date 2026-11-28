import test from 'node:test';
import assert from 'node:assert/strict';
import {eyeTrackingAndArGlasses} from '../src/workshop-keep-gaze-control-and-augmented-reality-labels-clear-when-tracking-changes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=eyeTrackingAndArGlasses;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.gaze.run([trials.gaze.answer].flat()).plot.rows.map(r=>r[2]),["Aを候補に示す","確認ボタンや利用者が選んだ滞在時間で決める","候補を保留し、別の操作を選ぶ"]);
 assert.deepEqual(trials.align.run([trials.align.answer].flat()).plot.rows.map(r=>r[2]),["文字を読める位置へ調整","いったん外し、戸の名前の一覧へ切り替える","直接見える物と重なる情報を最小にする"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-gaze-control-and-augmented-reality-labels-clear-when-tracking-changes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-interaction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-combine-a-point-and-a-spoken-request-only-when-they-belong-together"]),false);
 assert.equal(visible(["workshop-choose-how-to-interpret-and-confirm-a-brain-interface-signal"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(eyeTrackingAndArGlasses).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
