import test from 'node:test';
import assert from 'node:assert/strict';
import {paradeGrowthFamilyCases} from '../src/workshop-count-powers-subsets-and-parade-orders.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=paradeGrowthFamilyCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.threeHeavier.run([trials.threeHeavier.answer].flat()).plot.rows.map(r=>r[3]),[512,256,40320]);
 assert.deepEqual(trials.smallerFamilies.run([trials.smallerFamilies.answer].flat()).plot.rows.map(r=>r[2]),["定数","対数","線形","n log n","二次"]);
 assert.deepEqual(trials.bigger.run([trials.bigger.answer].flat()).plot.rows.map(r=>r[1]),["多項式の二つの値を比較する","2倍","n+1倍"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-count-powers-subsets-and-parade-orders';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-put-a-ceiling-and-a-floor-on-work"]),false);
 assert.equal(visible(["workshop-read-one-shelf-half-the-shelves-or-all-of-them"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(paradeGrowthFamilyCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
