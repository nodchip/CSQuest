import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {authenticatedEncryptionBenchmark} from '../src/workshop-compare-encryption-time-and-serialized-size-on-the-same-workbench.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=authenticatedEncryptionBenchmark;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["1040バイト","1040バイト","必要なら別に数える"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["65,552バイト","65,552バイト","鍵、通信の形式を含めない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-encryption-time-and-serialized-size-on-the-same-workbench';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-quantum-key-distribution-and-a-post-quantum-key-encapsulation"]),false);
 assert.equal(visible(["workshop-accept-ledger-transfers-by-checking-signatures-unspent-records-and-history"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(authenticatedEncryptionBenchmark).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-encryption-time-and-serialized-size-on-the-same-workbench";
 const trials=[[[["run"],"付けた後の長さ 1040"],[["size:large","run"],"付けた後の長さ 65552"]],[[["run"],"同じ机で比べた時間と長さ"],[["work:deliver","run"],"船の待ち時間と開封の時間"]]];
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
