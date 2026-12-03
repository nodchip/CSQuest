import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {opaqueAndTransparentReservationTests} from '../src/workshop-compare-opaque-box-and-transparent-box-tests-for-a-ticket-check.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=opaqueAndTransparentReservationTests;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["残席と同じ数、次の数、無効な数","通常、満員、無効へ分かれる経路、短絡の条件","試した範囲を分けて整理"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["拒否し既存を保つという約束","境界を受け付け、残席が0になる","入力と期待の意味まで確認したかは別"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-opaque-box-and-transparent-box-tests-for-a-ticket-check';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-automatically-repeat-a-test-first-cycle-when-a-manifest-changes"]),false);
 assert.equal(visible(["workshop-test-two-implementations-of-a-public-interface-with-injected-collaborators"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(opaqueAndTransparentReservationTests).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-opaque-box-and-transparent-box-tests-for-a-ticket-check";
 const trials=[[[["run"],"窓口の外からは見えない"],[["test:over","run"],"席が足りない"],[["test:zero","run"],"人数を確かめてほしい"],[["test:equal","view:inside","run"],"道具の中で通った仕事 申込の確定"],[["test:busy","run"],"道具の中で通った仕事 残席の検査"],[["test:zero","run"],"道具の中で通った仕事 人数の検査"]],[[["run"],"通った仕事の種類 1種類"],[["set:boundary","run"],"通った仕事の種類 3種類"]]];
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
