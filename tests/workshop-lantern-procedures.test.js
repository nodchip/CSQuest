import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLanternProceduresTrials} from '../src/workshop-lantern-procedures.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLanternProceduresTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,[2,0,3]]);
 assert.deepEqual(trials.names.run([0]).plot.rows[0].slice(1),['4','1','3','1','3']);
 assert.deepEqual(trials.commands.run([1]).plot.rows.map(r=>r.slice(2)),[['4','東 を確認'],['0','西 を確認']]);
 assert.deepEqual(trials.repeat.run([2]).plot.rows.map(r=>r[2]),['5','1','0','2']);
 assert.equal(trials.iterator.run([2,1,3]).ok,false);
 assert.deepEqual(trials.iterator.run([2,0,3]).plot.rows.map(r=>r.slice(1,3)),[['false','2'],['false','0'],['false','3'],['true','値なし']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-lantern-procedures';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='programs-as-data')?.available.includes(id)??false;
 assert.equal(visible(["workshop-shared-lanterns"]),false);
 assert.equal(visible(["workshop-stored-steps"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopLanternProceduresTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
