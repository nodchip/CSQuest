import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyHarvestExplorationTrials} from '../src/valley-harvest-exploration.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyHarvestExplorationTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,2,0]);
 assert.deepEqual(trials.center.run([1]).plot.table.rows,[['7／8件',5,'6.71','2〜19束']]);
 const result=trials.distribution.run([2]).plot;
 assert.deepEqual(result.table.rows,[['0〜4',3],['5〜9',3],['10〜14',0],['15〜19',1]]);
 assert.deepEqual(result.chart.series[0].points.map(row=>row[1]),[1,1,0,1/3]);
 const scatter=trials.compare.run([0]).plot;
 assert.deepEqual(scatter.chart.series.map(series=>series.points.length),[4,3]);
 assert.deepEqual(scatter.chart.series[1].points.at(-1),[1,0.95]);
 assert.equal(scatter.table.rows.filter(row=>row[2]==='未記録').length,1);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-harvest-exploration';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='harvest-reports')?.available.includes(id)??false;
 assert.equal(visible(["valley-collection-effects"]),false);
 assert.equal(visible(["valley-harvest-reports"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyHarvestExplorationTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
