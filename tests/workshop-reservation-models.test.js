import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReservationModelsTrials} from '../src/workshop-reservation-models.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReservationModelsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.ok(trials.modes.run([1]).plot.rows.every(r=>r[2]==='受理 → 受理 → 受理 → 不足'&&r[3]==='0'));
 assert.deepEqual(trials.functional.run([0]).plot.rows.map(r=>r.slice(2)),[['初回','1'],['再送','1'],['初回','0'],['初回','0']]);
 assert.deepEqual(trials.independence.run([2]).plot.rows.map(r=>r.slice(1)),[['受理','受理','2'],['受理','不足','1']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reservation-models';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-packet-load"]),false);
 assert.equal(visible(["workshop-compute-places"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopReservationModelsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-reservation-models";
 const trials=[[[["batch","run"],"受付の返事 受け付けた → 受け付けた → 受け付けた → 在庫がない"],[["notice","deliver","deliver","deliver","deliver","run"],"在庫 0"],[["box","deliver","run"],"箱で待つ札 1、受付の返事 まだない、在庫 2"],[["deliver","deliver","deliver","take","take","take","take","run"],"受付の返事 受け付けた → 受け付けた → 受け付けた → 在庫がない"]],[[["write","run"],"前の控えの在庫 2、新しい控えの在庫 1"],[["retry","run"],"同じ番号の返事を読み直した"]],[[["same","run"],"受理した予約 2件"],[["order","run"],"受理した予約 1件"]],[[["lock","run"],"新しく受理した予約 1件"],[["box","run"],"三通の返事 受け付けた → 在庫がない → 受け付けた"],[["split","run"],"新しく受理した予約 2件"]]];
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
