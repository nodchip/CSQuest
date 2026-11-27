import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopGrammarRepairTrials} from '../src/workshop-grammar-repair.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopGrammarRepairTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.language.run([1]).plot.rows.at(-1),['3','E ⇒ E-a ⇒ E-a-a ⇒ a-a-a','E ⇒ aR ⇒ a-aR ⇒ a-a-aR ⇒ a-a-a']);
 assert.deepEqual(trials.parse.run([0]).plot.rows[2],['num - num - num','候補が衝突','受理']);
 assert.match(trials.parse.run([0]).plot.rows[3][2],/拒否$/);
 assert.deepEqual(trials.meaning.run([2]).plot.rows.map(r=>r[2]),['7','3']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-grammar-repair';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reading-spell-scrolls')?.available.includes(id)??false;
 assert.equal(visible(["workshop-parser-directions"]),false);
 assert.equal(visible(["workshop-parser-plates"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopGrammarRepairTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
