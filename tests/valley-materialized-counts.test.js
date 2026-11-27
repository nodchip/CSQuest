import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyMaterializedCountsTrials} from '../src/valley-materialized-counts.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyMaterializedCountsTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,0,2,1]);
 assert.deepEqual(trials.saved.run([1]).plot.rows.map(row=>row.slice(1)),[[6,4],[5,2],[6,2]]);
 assert.deepEqual(trials.bitmap.run([0]).plot.rows.filter(row=>row.at(-1)===1).map(row=>row[0]),['A','D']);
 assert.deepEqual(trials.sketch.run([2]).plot.rows,[['001011',0,1,1],['000101',0,2,2],['010111',1,2,2],['100011',2,3,3],['100011',2,3,3],['110100',3,2,2]]);
 assert.deepEqual(trials.choose.run([1]).plot.rows,[[64,'13.0%'],[256,'6.5%']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-materialized-counts';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='ledgers-in-time')?.available.includes(id)??false;
 assert.equal(visible(["valley-object-requests"]),false);
 assert.equal(visible(["valley-timed-prices"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyMaterializedCountsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
