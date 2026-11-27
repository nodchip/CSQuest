import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopPossiblePathConditionsTrials} from '../src/workshop-possible-path-conditions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopPossiblePathConditionsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.solve.run([trials.solve.answer].flat()).plot.rows.map(r=>r[2]),["UNSAT（不成立）","SAT（成立）","UNSAT（不成立）"]);
 assert.deepEqual(trials.solve.run([trials.solve.answer].flat()).plot.rows.map(r=>r[3]),["なし","2","なし"]);
 assert.deepEqual(trials.replay.run([trials.replay.answer].flat()).plot.rows.map(r=>r[2]),["4","0","5"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-possible-path-conditions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-four-views-of-rules"]),false);
 assert.equal(visible(["workshop-preserved-receipts"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopPossiblePathConditionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
