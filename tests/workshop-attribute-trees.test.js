import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopAttributeTreesTrials} from '../src/workshop-attribute-trees.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopAttributeTreesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,[1,3,0],1]);
 assert.deepEqual(trials.cases.run([2]).plot.rows.map(r=>r[2]),['Int','+ には両方 Int が必要','宣言がない x','+ には両方 Int が必要']);
 assert.equal(trials.order.run([0,1,3]).ok,false);
 assert.deepEqual(trials.order.run([1,3,0]).plot.rows,[['x','x: Int','Int'],['2','x: Int','Int'],['(x + 2)','x: Int','Int']]);
 assert.deepEqual(trials.context.run([1]).plot.rows.map(r=>r[1]),['x: Int','x: Bool','空']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-attribute-trees';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='programs-as-data')?.available.includes(id)??false;
 assert.equal(visible(["workshop-passing-lanterns"]),false);
 assert.equal(visible(["workshop-lantern-meanings"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopAttributeTreesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
