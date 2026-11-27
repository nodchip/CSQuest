import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSharedLanternsTrials} from '../src/workshop-shared-lanterns.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSharedLanternsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,0]);
 assert.deepEqual(trials.global.run([1]).plot.rows[0].slice(1),['12 ／ 15','15']);
 assert.deepEqual(trials.nonlocal.run([0]).plot.rows.map(r=>r[1]),['12','12','15','12']);
 assert.deepEqual(trials.alias.run([2]).plot.rows.map(r=>r.slice(1)),[['12','12'],['12','10']]);
 assert.deepEqual(trials.repair.run([0]).plot.rows.map(r=>r[2]),['合計 12','合計 13','合計 15']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-shared-lanterns';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='programs-as-data')?.available.includes(id)??false;
 assert.equal(visible(["workshop-name-boxes"]),false);
 assert.equal(visible(["workshop-binding-paths"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSharedLanternsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
