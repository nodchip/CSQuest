import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {formalVerificationVersusExampleAndGeneratedTests} from '../src/workshop-compare-a-finite-model-check-with-examples-and-safe-generated-tests.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=formalVerificationVersusExampleAndGeneratedTests;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["実装やモデルにない動き","試していない別の経路","実行していない全状態への保証"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["小さい状態のモデルで検査する","実装と固定の保存の試験を行う","安全な数値の範囲で入力を自動で選んで検査"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-a-finite-model-check-with-examples-and-safe-generated-tests';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-formal')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reason-about-shared-state-and-progress-in-a-lock-free-design"]),false);
 assert.equal(visible(["workshop-check-a-circular-wait-and-a-noncircular-message-protocol-in-tlc"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(formalVerificationVersusExampleAndGeneratedTests).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-a-finite-model-check-with-examples-and-safe-generated-tests";
 const trials=[[[["run"],"調べた組の数 3組"],[["method:saved","run"],"前の印を返した"],[["method:generate","run"],"受け付けに通った札 1、2"]],[[["run"],"辿れる席の組を全部調べた控え"],[["need:old","run"],"旧い札を実際の窓口へ渡して読んだ結果"],[["need:range","run"],"選んだ値と返事を記録した控え"]]];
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
