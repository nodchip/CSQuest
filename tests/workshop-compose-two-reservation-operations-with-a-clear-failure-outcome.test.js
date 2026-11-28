import test from 'node:test';
import assert from 'node:assert/strict';
import {composableTwoPartReservations} from '../src/workshop-compose-two-reservation-operations-with-a-clear-failure-outcome.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=composableTwoPartReservations;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["１件を仮確保して両方を確認できる","置き場の処理は失敗","同じ依頼を重ねて数えない工夫が必要"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["両方を反映するか、何も反映しないようにできる場面","それぞれの約束に従い、補償で戻す操作を使う場面","取り消しの結果が不明なら、確定前の状態と次の確認を知らせる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compose-two-reservation-operations-with-a-clear-failure-outcome';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-distinguish-correct-behavior-from-design-smells-in-a-growing-system"]),false);
 assert.equal(visible(["workshop-compare-an-api-for-consistency-composition-and-extending-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(composableTwoPartReservations).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
