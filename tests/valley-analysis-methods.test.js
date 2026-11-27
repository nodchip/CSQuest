import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyAnalysisMethodsTrials} from '../src/valley-analysis-methods.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyAnalysisMethodsTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,0,2,1,0]);
 assert.deepEqual(trials.classify.run([0]).plot.rows.filter(row=>row[2]===1).map(row=>[row[0],row[1],row[3]]),[['X','A','青の水晶'],['Y','B','赤の水晶']]);
 assert.deepEqual(trials.cluster.run([2]).plot.rows,[[1,'一',1.5],[2,'一',1.5],[8,'二',8.5],[9,'二',8.5]]);
 assert.deepEqual(trials.regress.run([1]).plot.rows,[[1,1,0,5],[2,1,14,9]]);
 assert.deepEqual(trials.association.run([0]).plot.rows.map(row=>row[2]),['3／6','3／4']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-analysis-methods';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='analysis-methods')?.available.includes(id)??false;
 assert.equal(visible(["valley-harvest-reports"]),false);
 assert.equal(visible(["valley-harvest-reports","valley-harvest-exploration"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(valleyAnalysisMethodsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
