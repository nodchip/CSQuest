import test from 'node:test';
import assert from 'node:assert/strict';
import {atomicReservationStateAcrossWorkers} from '../src/workshop-coordinate-two-legitimate-reservation-requests-with-an-atomic-update.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=atomicReservationStateAcrossWorkers;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["二件のうち一件だけ確定","正式な確認が届くまで、確定したとしない","確定した件数と残席を照合"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["どちらから来ても受理は一件だけ","戻す操作と繰り返しを扱い、追加で席を減らさない","結果が分からない時は確認中とし、正式な状態を調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-coordinate-two-legitimate-reservation-requests-with-an-atomic-update';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-construction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-order-dependent-build-work-around-a-useful-milestone-and-risk-check"]),false);
 assert.equal(visible(["workshop-use-bounded-storage-and-checked-arithmetic-in-a-collection"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(atomicReservationStateAcrossWorkers).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
