import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyMappedParcelsTrials} from '../src/valley-mapped-parcels.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyMappedParcelsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.key.run([1]).plot.rows.map(r=>r[4]),[0,3,6,9,15]);
 assert.deepEqual(trials.ranges.run([0]).plot.rows.map(r=>r.slice(3)),[[4,0],[4,0],[10,6],[4,0],[12,4],[8,0]]);
 assert.deepEqual(trials.field.run([2]).plot.rows.map(r=>r[3]),['3・6','3・6']);
 assert.deepEqual(trials.cost.run([1]).plot.rows,[[1,11,8],[3,13,16]]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-mapped-parcels';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='nested-indexes')?.available.includes(id)??false;
 assert.equal(visible(["valley-array-and-lists"]),false);
 assert.equal(visible(["valley-parcel-indexes"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyMappedParcelsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
