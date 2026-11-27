import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopModuleBoundariesTrials} from '../src/workshop-module-boundaries.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopModuleBoundariesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.api.run([1]).plot.rows.map(r=>r[1]),['公開','公開','非公開']);
 assert.deepEqual(trials.representation.run([0]).plot.rows.map(r=>r.slice(1)),[['2','1','1'],['2','1','1']]);
 assert.deepEqual(trials.recover.run([1]).plot.rows.map(r=>r[1]),[
  '修理できた。残り 1','作業を保留。北 の予備がない','上の担当へ伝える。材質の札を読めない',
 ]);
 assert.ok(trials.control.run([2]).plot.rows.every(r=>r[2]==='作業台を開く → 作業台を閉じる'&&r[3]==='閉じている'));
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-module-boundaries';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='programs-as-data')?.available.includes(id)??false;
 assert.equal(visible(["workshop-stored-steps"]),false);
 assert.equal(visible(["workshop-lantern-procedures"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopModuleBoundariesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
