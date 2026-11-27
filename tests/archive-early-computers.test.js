import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveEarlyComputersTrials} from '../src/archive-early-computers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {archiveQuestGroups} from '../src/archive-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=archiveEarlyComputersTrials;
 assert.equal(trials.codebreakers.run([0]).ok,false);
 assert.match(trials.eniac.run([0]).lines[0],/配線やスイッチ/);
 assert.match(trials.census.run([2]).lines[0],/人口や経済/);
 assert.equal(trials.switch.run([2]).ok,false);
 assert.equal(trials.compatible.run([0]).plot.rows.length,5);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='archive-early-computers';
 const visible=(done,endgame=true)=>unlockedQuestGroups(archiveQuestGroups(done,endgame),questGroupPlans.archive,done).find(group=>group.id==='history-calculation')?.available.includes(id)??false;
 assert.equal(visible(["archive-style-handoff"],true),false);
 assert.equal(visible(["archive-calculation-instruments"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(archiveEarlyComputersTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
