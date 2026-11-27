import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopGrammarRoutesTrials} from '../src/workshop-grammar-routes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopGrammarRoutesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.match(trials.if.run([1]).plot.rows[0][2],/else/);
 assert.match(trials.declaration.run([0]).plot.rows[1][2],/\[ "=" num \] ";"/);
 assert.equal(trials.loop.run([2]).plot.rows[2][1],trials.loop.run([2]).plot.rows[2][2]);
 assert.deepEqual(trials.check.run([1]).plot.rows.map(r=>r[2]),['受理','受理','拒否','受理','受理','拒否','拒否','受理','拒否','拒否']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-grammar-routes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reading-spell-scrolls')?.available.includes(id)??false;
 assert.equal(visible(["workshop-token-rules"]),false);
 assert.equal(visible(["workshop-grammar-trees"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopGrammarRoutesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
