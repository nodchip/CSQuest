import test from 'node:test';
import assert from 'node:assert/strict';
import {dictionaryOperationsAndRepresentation} from '../src/workshop-find-a-record-without-knowing-which-shelf-holds-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=dictionaryOperationsAndRepresentation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.operations.run([trials.operations.answer].flat()).plot.rows.map(r=>r[2]),["Aは4個、Bは1個","Aは4個","Bは見つからない"]);
 assert.deepEqual(trials.presence.run([trials.presence.answer].flat()).plot.rows.map(r=>r[2]),["未記入という状態","見つからない","値があるかとは区別する"]);
 assert.deepEqual(trials.abstract.run([trials.abstract.answer].flat()).plot.rows.map(r=>r[2]),["同じ札の登録、削除、検索","同じ札の登録、削除、検索","決めた操作の意味は保つ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-a-record-without-knowing-which-shelf-holds-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-average-deliveries-of-small-and-very-large-values"]),false);
 assert.equal(visible(["workshop-compare-the-two-guild-calculators-under-the-same-test"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(dictionaryOperationsAndRepresentation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
