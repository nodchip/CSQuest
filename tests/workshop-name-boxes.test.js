import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopNameBoxesTrials} from '../src/workshop-name-boxes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopNameBoxesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0]);
 assert.deepEqual(trials.lookup.run([1]).plot.rows.slice(3).map(r=>r.slice(1)),[['x','B','9'],['y','A','2'],['limit','C','5']]);
 assert.equal(trials.assignment.run([2]).plot.rows[2][2],'書き込めない');
 assert.equal(trials.assignment.run([2]).plot.rows[3][2],'代入できない limit');
 assert.deepEqual(trials.alias.run([0]).plot.rows.map(r=>r.slice(1)),[['2','9','5'],['10','9','5'],['10','11','5']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-name-boxes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='programs-as-data')?.available.includes(id)??false;
 assert.equal(visible(["workshop-grammar-trees","workshop-typed-lanterns"]),false);
 assert.equal(visible(["workshop-program-tools"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopNameBoxesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
