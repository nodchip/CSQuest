import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyArrayAndListsTrials} from '../src/valley-array-and-lists.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyArrayAndListsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.crop.run([0]).plot.rows.map(row=>row.slice(1)),[['2',1,2],['4・6 ／ 欠測・5',3,15],['4・1 ／ 0・6',4,11]]);
 assert.match(trials.nulls.run([2]).plot.rows[0][3],/空（0個） ／ 欠測（null）/);
 const dictionary=trials.codes.run([0]).plot.rows;
 assert.equal(dictionary[0][3],dictionary[1][3]);
 assert.notEqual(dictionary[0][3],dictionary[2][3]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-array-and-lists';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='structured-scrolls')?.available.includes(id)??false;
 assert.equal(visible(["valley-procedure-calls"]),false);
 assert.equal(visible(["valley-scroll-meaning"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyArrayAndListsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
