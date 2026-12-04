import test from 'node:test';
import assert from 'node:assert/strict';
import {embeddedFormalDeadlineVerification} from '../src/workshop-check-a-formal-lantern-deadline-and-interpret-a-counterexample.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=embeddedFormalDeadlineVerification;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[3]),["10ms","8ms","3ms"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["計算1〜2ms。他の範囲は同じ","合計が8より大きい組は解なし。各時間の上限の合計は8","待ち、割込み、測定器の遅れが範囲に入っていない場合は別に確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-a-formal-lantern-deadline-and-interpret-a-counterexample';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-memory-allocation-method-with-a-known-capacity-and-pause-budget"]),false);
 assert.equal(visible(["workshop-analyze-failure-cases-and-prioritize-protective-actions-for-a-model-lantern"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(embeddedFormalDeadlineVerification).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('the player operates and compares results before continuing',()=>{
 const id="workshop-check-a-formal-lantern-deadline-and-interpret-a-counterexample";
 const trials=[[[["read:1","decide:1","light:1","run"],"灯りが点くまで 3拍"],[["read:2","decide:3","light:3","run"],"ちょうど間に合った"],[["read:3","decide:4","run"],"灯りが点くまで 10拍"]],[[["limit:4","wait:0","run"],"遅れた組 4通り"],[["limit:2","run"],"調べた組 18通り、遅れた組 0通り"],[["wait:1","run"],"遅れた例 3＋2＋3＋1で9拍"]]];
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
