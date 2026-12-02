import test from 'node:test';
import assert from 'node:assert/strict';
import {embeddedSafetyAnalysis} from '../src/workshop-analyze-failure-cases-and-prioritize-protective-actions-for-a-model-lantern.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=embeddedSafetyAnalysis;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["更新が止まり古い時間だけがある。最後に確認した時点で気づける","指示が出ても光らない。実際の光や別の印で確認する","模型では不明と知らせ、操作を保留して係に渡す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["同じ情報源が故障すると、どちらも古い値で判断する","時計の進みや担当の確認など、独立した手段を検討","両方が使えない場合の表示・停止を確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-analyze-failure-cases-and-prioritize-protective-actions-for-a-model-lantern';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-distinguish-variable-lifetime-and-protect-shared-measurement-memory"]),false);
 assert.equal(visible(["workshop-choose-a-memory-allocation-method-with-a-known-capacity-and-pause-budget"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(embeddedSafetyAnalysis).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('the player operates and compares results before continuing',()=>{
 const id="workshop-analyze-failure-cases-and-prioritize-protective-actions-for-a-model-lantern";
 const trials=[[[["fault:normal","run"],"灯りを確認できた"],[["fault:clock","run"],"時計が止まったので係を呼ぶ"],[["fault:lamp","run"],"合図を送っても点かないので係を呼ぶ"]],[[["watch:shared","run"],"遅れに気づかない"],[["watch:bell","bell:heard","run"],"時刻が食い違うので操作を保留"],[["bell:silent","run"],"別の手掛かりがないので操作を保留"]]];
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
