import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workerReuseAndLifecycle} from '../src/workshop-reuse-a-workbench-instead-of-setting-it-up-for-each-order.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workerReuseAndLifecycle;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.counts.run([trials.counts.answer].flat()).plot.rows.map(r=>r[2]),["7～14","7～14"]);
 assert.deepEqual(trials.measure.run([trials.measure.answer].flat()).plot.rows.map(r=>r[2]),["それぞれ終了する","最後にまとめて終了","値はすべて検査"]);
 assert.deepEqual(trials.reuse.run([trials.reuse.answer].flat()).plot.rows.map(r=>r[1]),["依頼ごとに必要なら初期化する","別の依頼に失敗結果を混ぜない","作った資源を返す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reuse-a-workbench-instead-of-setting-it-up-for-each-order';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-generate-orders-that-might-overfill-the-waiting-shelf"]),false);
 assert.equal(visible(["workshop-send-the-same-jobs-in-smaller-or-larger-bundles"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workerReuseAndLifecycle).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-reuse-a-workbench-instead-of-setting-it-up-for-each-order";
 const trials=[[[["setup","run"],"支度をした回数 1回"],[["work","work","run"],"調べ終えた荷 2件"]],[[["each","measure","run"],"全体の時間 56刻"],[["reuse","measure","run"],"全体の時間 21刻"]],[[["first","second","run"],"二件目の控え 8束"],[["clear","second","returnTools","run"],"二件目の控え 5束"]]];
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
