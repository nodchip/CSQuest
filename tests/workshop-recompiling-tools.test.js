import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRecompilingToolsTrials} from '../src/workshop-recompiling-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRecompilingToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[[1,3,0,4],1,0]);
 assert.equal(trials.order.run([1,0,3,4]).ok,false);
 assert.deepEqual(trials.order.run([1,3,0,4]).plot.rows.map(r=>r[3]),['15','15','35','35']);
 assert.deepEqual(trials.costs.run([1]).plot.rows.map(r=>r.slice(1)),[
  ['100','36','1','0'],['60','64','3','2'],['60','60','0','0'],
 ]);
 assert.equal(trials.strategies.run([0]).plot.rows.length,4);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-recompiling-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='runtime-craft')?.available.includes(id)??false;
 assert.equal(visible(["workshop-named-methods"]),false);
 assert.equal(visible(["workshop-starting-tools"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopRecompilingToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
