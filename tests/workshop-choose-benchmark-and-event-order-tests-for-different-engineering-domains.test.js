import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {domainSpecificLatencyAndEventOrderTests} from '../src/workshop-choose-benchmark-and-event-order-tests-for-different-engineering-domains.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=domainSpecificLatencyAndEventOrderTests;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["同じ版と入力を使い、待ち時間と処理した数","準備の有無と測った範囲を分ける","繰り返しとばらつき、使った道具を記録"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["記録が確認されるまで確定しない","後から来た古い案内で戻らない","未確認と分かり、必要な処理を行う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-benchmark-and-event-order-tests-for-different-engineering-domains';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-which-tests-to-run-immediately-without-losing-coverage-evidence"]),false);
 assert.equal(visible(["workshop-record-a-repeatable-reservation-defect-and-verify-its-fix"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(domainSpecificLatencyAndEventOrderTests).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-benchmark-and-event-order-tests-for-different-engineering-domains";
 const trials=[[[["setup:ready","run"],"三人それぞれの待ち時間 2、2、2刻"],[["load:busy","run"],"三人それぞれの待ち時間 2、4、6刻"],[["setup:first","run"],"三人それぞれの待ち時間 4、6、8刻"]],[[["run"],"確認中 → 受付済み"],[["order:record","run"],"受付済み → 受付済み"],[["order:missing","run"],"帳面を読める係へ確認を頼む"]]];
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
