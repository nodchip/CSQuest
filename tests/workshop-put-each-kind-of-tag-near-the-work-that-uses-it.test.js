import test from 'node:test';
import assert from 'node:assert/strict';
import {layoutNearWork} from '../src/workshop-put-each-kind-of-tag-near-the-work-that-uses-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=layoutNearWork;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.memory.run([trials.memory.answer].flat()).plot.rows.map(r=>r[2]),["CPU側の入力","GPU側の入力","GPU側の小計"]);
 assert.deepEqual(trials.layout.run([trials.layout.answer].flat()).plot.rows.map(r=>r[2]),["離れた4か所","連続する16バイト"]);
 assert.deepEqual(trials.lines.run([trials.lines.answer].flat()).plot.rows.map(r=>r[2]),["同じ","別"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-put-each-kind-of-tag-near-the-work-that-uses-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-an-interface-for-a-distant-calculation"]),false);
 assert.equal(visible(["workshop-read-the-chute-until-all-its-writers-have-left"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(layoutNearWork).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
