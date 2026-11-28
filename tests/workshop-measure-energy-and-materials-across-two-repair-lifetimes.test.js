import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateEnergyAndMaterialUse} from '../src/workshop-measure-energy-and-materials-across-two-repair-lifetimes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=evaluateEnergyAndMaterialUse;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[3]),["初期2 kg、本体交換2 kg","初期3 kg、部品交換0.4 kg","交換はどちらも1回"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["製作と点灯だけを比べる","運搬、梱包、捨てる部品も調べる","係数が変わった場合も計算する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-measure-energy-and-materials-across-two-repair-lifetimes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-evaluation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-rules-before-recruiting-travelers-for-a-study"]),false);
 assert.equal(visible(["workshop-inspect-a-notice-prototype-with-three-usability-heuristics"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(evaluateEnergyAndMaterialUse).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
