import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {supportPatientConsentAndTrust} from '../src/workshop-design-a-voluntary-rehabilitation-robot-session-with-a-reachable-stop-control.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=supportPatientConsentAndTrust;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["機器は何を助け、係は何を確認するか","別の方法、予想される負担、分からないことを質問できる","届く場所の操作と係への合図を、動く前に試せる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["本人の合図または停止操作を受けて、安全な状態へ移る","機器の状態と本人の希望を係が確かめる","続けるよう強要せず、別の対応とデータの扱いを説明する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-design-a-voluntary-rehabilitation-robot-session-with-a-reachable-stop-control';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-review-clearances-stopping-margins-and-a-safe-pause-for-a-public-service-cart"]),false);
 assert.equal(visible(["workshop-inventory-robot-camera-observations-and-delete-data-without-a-defined-purpose"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(supportPatientConsentAndTrust).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-design-a-voluntary-rehabilitation-robot-session-with-a-reachable-stop-control";
 const trials=[[[["run"],"使う前に説明を足す"],[["information:choices","run"],"希望を確かめて見本を動かす"],[["person:other","run"],"台を使わない方法を用意する"],[["person:ask","run"],"止める札と係への合図を練習する"]],[[["run"],"本人の手では止められなかった"],[["reach:near","run"],"見本の動き 動きを止めた"],[["reach:signal","run"],"本人の希望を聞き"]]];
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
