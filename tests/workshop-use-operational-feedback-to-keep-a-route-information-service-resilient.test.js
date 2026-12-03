import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {operationsFeedbackAndResilientRouteService} from '../src/workshop-use-operational-feedback-to-keep-a-route-information-service-resilient.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=operationsFeedbackAndResilientRouteService;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["今の通行止めと迂回","選べる入口と訂正方法","以前の資料なら取得日時。新しい案内だと断定しない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["正常と拒否、取得時間、代替の表示","失敗の回数や時刻、受け手への連絡と復旧","分かった問題、試験の追加、戻し方と担当"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-use-operational-feedback-to-keep-a-route-information-service-resilient';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-construction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trace-and-implement-a-change-with-existing-exports-and-saved-records"]),false);
 assert.equal(visible(["workshop-promote-a-tested-build-with-a-versioned-handoff-and-a-recovery-plan"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(operationsFeedbackAndResilientRouteService).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-use-operational-feedback-to-keep-a-route-information-service-resilient";
 const trials=[[[["run"],"今は西門が閉じている"],[["gate:unknown","run"],"元の帳面を維持した"],[["gate:west","notice:old","run"],"今の状態は未確認"],[["notice:none","run"],"係のいる広場を案内する"]],[[["run"],"11時、14時"],[["view:delayed","run"],"12時、13時"],[["view:next","run"],"現在は未確認と伝える"]]];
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
