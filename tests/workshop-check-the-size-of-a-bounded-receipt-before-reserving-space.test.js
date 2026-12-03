import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {checkedReceiptSize} from '../src/workshop-check-the-size-of-a-bounded-receipt-before-reserving-space.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=checkedReceiptSize;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["52字","60字","68字。容量を越える"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["長さを計算する乗算・加算が表せる","現在位置と書く長さが確保した範囲内","近くの別のデータや、処理を続けるための情報にも影響し得る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-size-of-a-bounded-receipt-before-reserving-space';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-validate-a-reservation-number-before-saving-and-normalize-only-the-right-field"]),false);
 assert.equal(visible(["workshop-preserve-a-shelf-check-while-choosing-safe-rust-operations"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(checkedReceiptSize).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-the-size-of-a-bounded-receipt-before-reserving-space";
 const trials=[[[["run"],"書くのに要る広さ 52字"],[["count:seven","run"],"書くのに要る広さ 60字"],[["count:eight","run"],"書くのに要る広さ 68字"],[["count:large","run"],"字数を正確に数えられる範囲を越えた"]],[[["run"],"最後の伝票を書いた後に要る広さ 60字"],[["index:fiftySix","run"],"最後の伝票を書いた後に要る広さ 64字"],[["index:sixty","run"],"枠から出るので書き始めない"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
