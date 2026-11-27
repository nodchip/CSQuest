import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTaskLanguagesTrials} from '../src/workshop-task-languages.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTaskLanguagesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0,1]);
 assert.deepEqual(trials.sql.run([trials.sql.answer].flat()).plot.rows.map(r=>r[0]),["L2","L1"]);
 assert.deepEqual(trials.synchronous.run([trials.synchronous.answer].flat()).plot.rows.map(r=>r[2]),["なし","あり","なし"]);
 assert.deepEqual(trials.circuit.run([trials.circuit.answer].flat()).plot.rows.map(r=>r[2]),["0","0","0","1"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-task-languages';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='advanced-constructs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-writing-as-pattern-or-rule"]),false);
 assert.equal(visible(["workshop-checked-stock-rules"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopTaskLanguagesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
