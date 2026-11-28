import test from 'node:test';
import assert from 'node:assert/strict';
import {differentialEvolutionGenerations} from '../src/workshop-improve-the-valley-plan-by-combining-differences.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=differentialEvolutionGenerations;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.donor.run([trials.donor.answer].flat()).plot.rows.map(r=>r[1]),["（3, 2）","（1, 1）、（2, 0）、（0, 2）","（2, 0）−（0, 2）の半分は（1, −1）"]);
 assert.deepEqual(trials.trial.run([trials.trial.answer].flat()).plot.rows.map(r=>r[2]),["13","8","8を採用"]);
 assert.deepEqual(trials.repeat.run([trials.repeat.answer].flat()).plot.rows.map(r=>r[1]),["2","1、1、0.0625、0.0625","置き換える前の候補から選ぶ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-improve-the-valley-plan-by-combining-differences';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-the-quantum-method-that-matches-the-puzzle"]),false);
 assert.equal(visible(["workshop-combine-the-two-small-patterns-into-one-spectrum"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(differentialEvolutionGenerations).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
