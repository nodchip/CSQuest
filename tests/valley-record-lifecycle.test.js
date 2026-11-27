import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyRecordLifecycleTrials} from '../src/valley-record-lifecycle.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyRecordLifecycleTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[[1,4,3,0,2],2,0,1,2,0]);
 assert.equal(trials.stages.run([1,3,4,0,2]).ok,false);
 assert.equal(trials.stages.run([1,4,3,0,2]).plot.rows.length,5);
 assert.match(trials.creation.run([2]).lines[0],/重なった控え|二重になった控え/);
 const result=trials.process.run([0]);
 assert.deepEqual(result.plot.rows.map(row=>row[2]),['5 束','6 束']);
 assert.match(result.plot.rows[1][1],/V3 北の村 1束/);
 assert.equal(trials.process.run([1]).ok,false);
 assert.match(trials.report.run([1]).lines[0],/保管した版/);
 assert.match(trials.late.run([2]).lines[0],/処理と確認・報告に戻る/);
 assert.match(trials.disposition.run([0]).lines[0],/媒体から情報を安全に処理/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-record-lifecycle';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='record-lifecycle').available.includes(id);
 assert.equal(visible([]),false);
 assert.equal(valleyQuestGroups(['valley-database-pipeline','valley-record-lifecycle'],false).find(group=>group.id==='record-lifecycle').available.includes(id),id==='valley-record-lifecycle');
 assert.equal(visible(["valley-database-pipeline"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(valleyRecordLifecycleTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
