import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseTestingLevelsForFerryReservations} from '../src/workshop-choose-unit-integration-system-acceptance-and-regression-testing.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=chooseTestingLevelsForFerryReservations;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["残席を更新する規則の正常・拒否の値","受付から保存へ伝えられ、確認と状態が一致するか","画面で予約し、再開後も正式な記録を表示できるか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["利用者や発注側の目的を達成できるか","変更してから、すでに正しかった動作が失われていないか","回帰は単体や統合など違う範囲でも使える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-unit-integration-system-acceptance-and-regression-testing';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-usability-and-reliability-evidence-for-a-ferry-notice"]),false);
 assert.equal(visible(["workshop-select-different-tests-for-contracts-speed-and-authorized-access"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(chooseTestingLevelsForFerryReservations).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
