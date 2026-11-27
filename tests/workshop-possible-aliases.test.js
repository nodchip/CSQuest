import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopPossibleAliasesTrials} from '../src/workshop-possible-aliases.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopPossibleAliasesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.summary.run([1]).plot.rows.map(r=>r[1]),['A、B','A、B']);
 assert.deepEqual(trials.program.run([0]).plot.rows.at(-1).slice(2),['B','A']);
 assert.deepEqual(trials.pairs.run([2]).plot.rows.map(r=>r[3]),['別々','同じかもしれない','同じかもしれない']);
 assert.deepEqual(trials.reads.run([1]).plot.rows.map(r=>r.slice(1)),[['3','9','いいえ'],['3','3','はい']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-possible-aliases';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='analysis-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-joined-definitions"]),false);
 assert.equal(visible(["workshop-bounded-claims"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopPossibleAliasesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
