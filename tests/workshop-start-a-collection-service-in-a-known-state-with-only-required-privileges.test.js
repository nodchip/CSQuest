import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {initializeCollectionServiceAndRepairDefensively} from '../src/workshop-start-a-collection-service-in-a-known-state-with-only-required-privileges.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=initializeCollectionServiceAndRepairDefensively;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["受付は開始しない","変更は行わない","検査がそろった場合にだけ受付を始める"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["長さと数の条件を確認して、許される範囲へだけ書く","検査と変更を他の更新と食い違わない形で扱う","既知の状態、明確な許可、設定が不足する時は停止する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-start-a-collection-service-in-a-known-state-with-only-required-privileges';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-construction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-use-bounded-storage-and-checked-arithmetic-in-a-collection"]),false);
 assert.equal(visible(["workshop-coordinate-two-legitimate-reservation-requests-with-an-atomic-update"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(initializeCollectionServiceAndRepairDefensively).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-start-a-collection-service-in-a-known-state-with-only-required-privileges";
 const trials=[[[["run"],"窓口は開けない"],[["permit:read","run"],"新しい札は受け付けない"],[["permit:write","run"],"新しい札を受け付けられる"]],[[["run"],"荷物は受け付けられない"],[["role:clerk","item:tooMany","run"],"棚に入りきらず"],[["item:small","run"],"新しく埋まった場所 3箱分"]]];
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
