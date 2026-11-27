import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTypeEquationsTrials} from '../src/workshop-type-equations.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTypeEquationsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,[1,2,0]]);
 assert.deepEqual(trials.collect.run([0]).plot.rows.map(r=>r.slice(2)),[['解けた','数'],['解けた','灯り'],['基本の型が合わない','求まらない'],['自分を含むため解けない','求まらない']]);
 assert.deepEqual(trials.solve.run([1]).plot.rows.slice(0,4).map(r=>r[3]),['α = 数、β = 数','α = 数、β = 灯り','α = 数','α = β']);
 assert.equal(trials.order.run([2,1,0]).ok,false);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-type-equations';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='valid-transformations')?.available.includes(id)??false;
 assert.equal(visible(["workshop-analysis-limits"]),false);
 assert.equal(visible(["workshop-safe-transform"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTypeEquationsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
