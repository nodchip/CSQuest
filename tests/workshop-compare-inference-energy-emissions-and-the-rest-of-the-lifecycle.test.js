import test from 'node:test';
import assert from 'node:assert/strict';
import {CouncilInferenceEnergy} from '../src/workshop-compare-inference-energy-emissions-and-the-rest-of-the-lifecycle.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=CouncilInferenceEnergy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.inference.run([trials.inference.answer].flat()).plot.rows.map(r=>r[2]),["論文が測ったモデルと条件","同様に論文のモデルと条件"]);
 assert.deepEqual(trials.carbon.run([trials.carbon.answer].flat()).plot.rows.map(r=>r[2]),["kWh","kg CO₂e/kWh"]);
 assert.deepEqual(trials.system.run([trials.system.answer].flat()).plot.rows.map(r=>r[2]),["測った電気と稼働時の排出を区別","推論だけの数と別に報告","同じ成果への総量を比べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-inference-energy-emissions-and-the-rest-of-the-lifecycle';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-evaluate-a-real-facial-classification-audit-and-question-the-need-to-use-it"]),false);
 assert.equal(visible(["workshop-audit-data-access-and-make-human-supervision-able-to-intervene"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(CouncilInferenceEnergy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
