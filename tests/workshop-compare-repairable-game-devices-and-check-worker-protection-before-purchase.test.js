import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {assessGameDeviceSuppliers} from '../src/workshop-compare-repairable-game-devices-and-check-worker-protection-before-purchase.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=assessGameDeviceSuppliers;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["材料と製造、使う台数と交換の数","電力、修理できる所、部品や説明が何年入手できるか","再利用できる機器や部品、回収された物の行き先"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["どの工場、時期、作業や雇用を調べたか","採用に払った費用、書類を自分で保てるか、辞める自由などを確認する","買い手と製造側の対応、報復を防ぐ支援と再点検"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-repairable-game-devices-and-check-worker-protection-before-purchase';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-review-fire-and-electrical-risks-before-a-local-network-game-event"]),false);
 assert.equal(visible(["workshop-compare-healthy-play-options-without-diagnosing-a-player-from-time-alone"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(assessGameDeviceSuppliers).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-repairable-game-devices-and-check-worker-protection-before-purchase";
 const trials=[[[["run"],"用意した台 3"],[["model:open","run"],"取り替えた部品 2"],[["model:heavy","run"],"三年で使った灯りの量 3"],[["return:reuse","run"],"使える部品の行き先を控えに残す"]],[[["run"],"どこでいつ誰を点検したかが残っていない"],[["record:talk","run"],"誰が何を調べたか、相談する先が分かる"],[["record:checks","run"],"必要なら改めて相談を受ける"]]];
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
