import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTokenRulesTrials} from '../src/workshop-token-rules.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTokenRulesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,0,2,1]);
 assert.deepEqual(trials.pieces.run([1]).plot.rows.map(r=>r[2]),['文として受け取る','文として受け取る','構文の規則に合わない','構文の規則に合わない','札に分けるところで止まる @']);
 assert.match(trials.pieces.run([1]).plot.rows[0][1],/^名前 ifx/);
 assert.match(trials.pieces.run([1]).plot.rows[1][1],/^予約語 if ／ 名前 x/);
 assert.deepEqual(trials.grammar.run([1]).plot.rows,[['(())','拒否','受理'],['()()','受理','受理'],['(()','拒否','拒否']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-token-rules';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reading-spell-scrolls')?.available.includes(id)??false;
 assert.equal(visible(["workshop-debug-breakpoint"]),false);
 assert.equal(visible(["workshop-debug-repair"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopTokenRulesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
