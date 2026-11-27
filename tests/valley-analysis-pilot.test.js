import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyAnalysisPilotTrials} from '../src/valley-analysis-pilot.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyAnalysisPilotTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[[1,2,3,4,5,0],1,2,0]);
 assert.equal(trials.order.run([1,2,3,5,4,0]).ok,false);
 assert.deepEqual(trials.order.run([1,2,3,4,5,0]).plot.rows.map(row=>row[0]),['目的','データの理解','データの準備','模型の作成','評価','導入・受入れ']);
 assert.deepEqual(trials.coverage.run([1]).plot.rows.map(row=>row[3]),['75%','37.5%']);
 assert.deepEqual(trials.evaluate.run([2]).plot.rows.map(row=>row[3]),['87.5%','50%','75%']);
 assert.match(trials.acceptance.run([0]).lines[0],/変更・中断/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-analysis-pilot';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='analysis-pilot')?.available.includes(id)??false;
 assert.equal(visible(["valley-analysis-methods"]),false);
 assert.equal(visible(["valley-analysis-methods","valley-data-acquisition"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyAnalysisPilotTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
