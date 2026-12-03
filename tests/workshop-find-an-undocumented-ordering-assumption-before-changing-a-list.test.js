import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {implicitOrderingContractAndRisks} from '../src/workshop-find-an-undocumented-ordering-assumption-before-changing-a-list.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=implicitOrderingContractAndRisks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["便の番号と時刻を返す","番号4、6、8の順","一覧の先頭を選び、番号が一番小さいと仮定"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["順序に関係なく同じ便を見つける","最初に見える便が変わる","それ以外の使い方や古い版があるかは未確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-an-undocumented-ordering-assumption-before-changing-a-list';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-refactoring')?.available.includes(id)??false;
 assert.equal(visible(["workshop-plan-tests-for-out-of-order-duplicate-and-missing-route-updates"]),false);
 assert.equal(visible(["workshop-verify-a-ferry-guide-against-its-interface-and-validate-it-by-following-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(implicitOrderingContractAndRisks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-find-an-undocumented-ordering-assumption-before-changing-a-list";
 const trials=[[[["run"],"道具が選んだ便 4番 13時"],[["order:time","run"],"道具が選んだ便 8番 9時"],[["reader:number","run"],"道具が選んだ便 4番 13時"],[["order:number","run"],"窓口で返る順 4番、6番、8番"]],[[["run"],"並び順の記載はない"],[["source:observed","run"],"並べ替えると選ぶ便が変わる"],[["source:unseen","run"],"どの欄や順を使っているかは未確認"]]];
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
