import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {regressionAndDescriptiveTestStyle} from '../src/workshop-keep-regression-checks-readable-while-the-gate-rules-change.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=regressionAndDescriptiveTestStyle;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["同じ結果が必要","同じ結果に次の便の案内を加える","既存の保存を読めるか調べる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["同じ用途の繰り返しをまとめて保守しやすくする","準備、操作、期待を近くに置く。少しの重複を許す","多くの補助の呼び方を追わないと期待が読めない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-regression-checks-readable-while-the-gate-rules-change';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-use-operational-feedback-to-keep-a-route-information-service-resilient"]),false);
 assert.equal(visible(["workshop-verify-a-gate-notice-against-its-specification-and-validate-the-need"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(regressionAndDescriptiveTestStyle).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-regression-checks-readable-while-the-gate-rules-change";
 const trials=[[[["run"],"受付の結果 受け付けた"],[["version:new","run"],"受付の結果 受け付けた"],[["version:old","case:busy","run"],"満員で受け付けない"],[["version:new","run"],"次の便へ行く道を示す"],[["case:saved","run"],"印と便を読めた"]],[[["run"],"残席0、受付なし、次の便を案内"],[["notes:hidden","run"],"準備・操作・結果に分かれた三枚"]]];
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
