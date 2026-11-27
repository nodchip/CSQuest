import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopAdvicePathsTrials} from '../src/workshop-advice-paths.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopAdvicePathsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.equal(trials.scope.run([1]).plot.rows[2][2],'読む本体');
 assert.deepEqual(trials.paths.run([0]).plot.rows.map(r=>r.slice(1)),[['実行前','正常に戻った後','終了後'],['実行前','例外の後','終了後']]);
 assert.deepEqual(trials.around.run([2]).plot.rows.map(r=>r.slice(1,3)),[['proceed する','実行'],['proceed する','実行'],['proceed しない','実行しない']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-advice-paths';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='aspect-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-shared-promises"]),false);
 assert.equal(visible(["workshop-shared-promises","workshop-module-boundaries"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopAdvicePathsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
