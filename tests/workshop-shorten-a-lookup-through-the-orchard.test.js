import test from 'node:test';
import assert from 'node:assert/strict';
import {orchardLookupCostsCases} from '../src/workshop-shorten-a-lookup-through-the-orchard.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=orchardLookupCostsCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.branches.run([trials.branches.answer].flat()).plot.rows.map(r=>r[2]),["最大15個の札を比較後","最大4個の札を比較後"]);
 assert.deepEqual(trials.queues.run([trials.queues.answer].flat()).plot.rows.map(r=>r[2]),["位置が既知","目的の節への参照を持たない","全キーが一か所なら線形","木の高さで上限"]);
 assert.deepEqual(trials.trails.run([trials.trails.answer].flat()).plot.rows.map(r=>r[1]),["訪問する頂点数とたどる辺の数","半分にする回数","全件を処理する各段と段の数","開始位置の数と位置ごとの比較文字数"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-shorten-a-lookup-through-the-orchard';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-one-shelf-half-the-shelves-or-all-of-them"]),false);
 assert.equal(visible(["workshop-count-powers-subsets-and-parade-orders"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(orchardLookupCostsCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
