import test from 'node:test';
import assert from 'node:assert/strict';
import {separateReservationConcernsAndAbstraction} from '../src/workshop-separate-a-public-reservation-operation-from-its-storage-details.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=separateReservationConcernsAndAbstraction;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["倉庫のどの列かを知って残席を直接変更","画面が直接操作すると確認が抜ける","内部の行と数の置き場所"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["画面が受付に申し込み、倉庫の操作を受付を通して使う","残席があれば確認を出し、記録を一件増やす","行、番号の付け方、保存の書式、故障から戻す手順"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-separate-a-public-reservation-operation-from-its-storage-details';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trace-a-new-boat-reservation-cap-through-tests-and-saved-records"]),false);
 assert.equal(visible(["workshop-compare-three-point-effort-estimates-with-a-recorded-work-log"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(separateReservationConcernsAndAbstraction).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
