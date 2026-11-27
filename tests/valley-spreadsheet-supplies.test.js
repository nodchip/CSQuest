import test from 'node:test';
import assert from 'node:assert/strict';
import {valleySpreadsheetSuppliesTrials} from '../src/valley-spreadsheet-supplies.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleySpreadsheetSuppliesTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,2,1]);
 assert.deepEqual(trials.relative.run([0]).plot.rows.map(row=>row[3]),[20,10,12,6]);
 assert.deepEqual(trials.mixed.run([1]).plot.rows,[['薬草A',3,6,12],['薬草B',5,10,20],['薬草C',7,14,28],['合計','―',30,60]]);
 assert.deepEqual(trials.recompute.run([2]).plot.rows.at(-1),['合計','―',32,64]);
 assert.match(trials.cycle.run([0]).lines[0],/循環/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-spreadsheet-supplies';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='model-views')?.available.includes(id)??false;
 assert.equal(visible([]),false);
 assert.equal(visible(["valley-graph-supplies"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleySpreadsheetSuppliesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
