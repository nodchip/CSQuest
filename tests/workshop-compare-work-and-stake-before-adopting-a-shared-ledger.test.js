import test from 'node:test';
import assert from 'node:assert/strict';
import {resourceWeightedConsensusCases} from '../src/workshop-compare-work-and-stake-before-adopting-a-shared-ledger.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=resourceWeightedConsensusCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.resources.run([trials.resources.answer].flat()).plot.rows.map(r=>r[2]),["20%","30%","50%"]);
 assert.deepEqual(trials.work.run([trials.work.answer].flat()).plot.rows.map(r=>r[2]),["試行を支える電力や機材","資産を預ける費用、機器の運用、規則違反に対する資産の没収など"]);
 assert.deepEqual(trials.conditions.run([trials.conditions.answer].flat()).plot.rows.map(r=>r[1]),["計算能力や預けられる資産が少数に偏るか","どんな行動を検出できるかと、違反への対応","計算の設備、ネットワーク運転、冷却を含めて比べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-work-and-stake-before-adopting-a-shared-ledger';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-algorithms-for-the-people-who-use-them')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-the-energy-of-two-ways-to-sort-the-same-parcels"]),false);
 assert.equal(visible(["workshop-check-when-and-where-the-bridge-report-was-made"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(resourceWeightedConsensusCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
