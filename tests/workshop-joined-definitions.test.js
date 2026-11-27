import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopJoinedDefinitionsTrials} from '../src/workshop-joined-definitions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopJoinedDefinitionsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.phi.run([2]).plot.rows,[['真','3','加算','5','8'],['偽','3','倍増','6','9'],['真','0','加算','2','2'],['偽','0','倍増','0','0']]);
 assert.equal(trials.values.run([0]).plot.rows[1][2],'加算から来たときだけ使う');
 assert.match(trials.representations.run([1]).plot.rows[1][2],/base/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-joined-definitions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='analysis-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-branching-machine"]),false);
 assert.equal(visible(["workshop-branching-machine","workshop-compiler-checks"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopJoinedDefinitionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
