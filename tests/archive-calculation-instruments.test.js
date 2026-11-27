import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveCalculationInstrumentsTrials} from '../src/archive-calculation-instruments.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {archiveQuestGroups} from '../src/archive-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=archiveCalculationInstrumentsTrials;
 assert.equal(trials.alignment.run([0]).ok,false);
 assert.equal(trials.gears.run([0]).plot.rows.length,3);
 assert.equal(trials.commonMeasure.run([2,1,0]).ok,true);
 assert.equal(trials.commonMeasure.run([1,2,0]).ok,false);
 assert.equal(trials.theory.run([1]).plot.rows.length,3);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='archive-calculation-instruments';
 const visible=(done,endgame=true)=>unlockedQuestGroups(archiveQuestGroups(done,endgame),questGroupPlans.archive,done).find(group=>group.id==='history-calculation')?.available.includes(id)??false;
 assert.equal(visible([],false),false);
 assert.equal(visible([]),true);
 assert.equal(newEntrances[id].scenarios.length,8);
 Object.values(archiveCalculationInstrumentsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
