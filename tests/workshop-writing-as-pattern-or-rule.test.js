import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWritingAsPatternOrRuleTrials} from '../src/workshop-writing-as-pattern-or-rule.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWritingAsPatternOrRuleTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.replacing.run([trials.replacing.answer].flat()).plot.rows.map(r=>r[1]),["04 / lamp","12 / map","lamp-4","lamp-04-extra"]);
 assert.deepEqual(trials.interpreting.run([trials.interpreting.answer].flat()).plot.rows.map(r=>r[2]),["6","11"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-writing-as-pattern-or-rule';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='advanced-constructs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-two-character-tools"]),false);
 assert.equal(visible(["workshop-modelled-machines"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWritingAsPatternOrRuleTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
