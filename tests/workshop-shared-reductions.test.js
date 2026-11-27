import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSharedReductionsTrials} from '../src/workshop-shared-reductions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSharedReductionsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,[2,0,3],0,2]);
 assert.deepEqual(trials.strategy.run([1]).plot.rows.map(r=>r.slice(2)),[['10','1'],['10','2'],['10','1'],['7','1'],['7','0'],['7','0']]);
 assert.equal(trials.graph.run([2,3,0]).ok,false);
 assert.match(trials.graph.run([2,0,3]).plot.rows[2][2],/節の値 5 を読む/);
 assert.match(trials.cell.run([0]).plot.rows[3][2],/10 と 14$/);
 assert.deepEqual(trials.identity.run([2]).plot.rows.map(r=>r.slice(1)),[['10','1'],['10','2']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-shared-reductions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='functional-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-passing-lanterns"]),false);
 assert.equal(visible(["workshop-passing-lanterns","workshop-lantern-meanings"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSharedReductionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
