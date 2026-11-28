import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersuasionAndChoice} from '../src/workshop-compare-a-rest-reminder-with-a-choice-that-is-hard-to-refuse.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=comparePersuasionAndChoice;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["『休む』『今は続ける』を両方示す","登録することは小さい文字にだけ示す","休む目的と設定が見えない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["適切な時に一度提案","今回の拒否、停止、再開が可能","操作の理解と望まない割り込みを確かめる"]);
 assert.deepEqual(trials.retake.run([trials.retake.answer].flat()).plot.rows.map(r=>r[2]),["20人中2人","20人中9人"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-a-rest-reminder-with-a-choice-that-is-hard-to-refuse';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accountability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-look-past-faster-replies-when-designing-night-alerts"]),false);
 assert.equal(visible(["workshop-map-direct-and-indirect-stakeholders-around-a-garden-route"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(comparePersuasionAndChoice).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
