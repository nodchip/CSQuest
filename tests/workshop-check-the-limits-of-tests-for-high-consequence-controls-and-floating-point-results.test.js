import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {limitsOfSafetyAndNumericValidation} from '../src/workshop-check-the-limits-of-tests-for-high-consequence-controls-and-floating-point-results.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=limitsOfSafetyAndNumericValidation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["実際の入力機器、故障や環境全体は別","現場の人が理解し安全に運用できるか","独立した評価、故障分析、実機検証が必要な場合"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["2進の浮動小数点では表現の差が出る","絶対の差と相対の差を用途に応じて比較","通常と分けて、位置・測定の結果に使わない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-limits-of-tests-for-high-consequence-controls-and-floating-point-results';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-record-a-repeatable-reservation-defect-and-verify-its-fix"]),false);
 assert.equal(visible(["workshop-choose-benchmark-and-event-order-tests-for-different-engineering-domains"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(limitsOfSafetyAndNumericValidation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-the-limits-of-tests-for-high-consequence-controls-and-floating-point-results";
 const trials=[[[["run"],"係の合図を読んで動く"],[["signal:none","run"],"現地の確認が要る"],[["signal:unknown","run"],"係が返事を読めるか"]],[[["run"],"この決まりの返事 違うと扱う"],[["rule:close","run"],"この決まりの返事 同じと扱える"],[["value:large","run"],"100000と100000.05"],[["value:missing","run"],"数が届いていないので、比べられない"]]];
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
