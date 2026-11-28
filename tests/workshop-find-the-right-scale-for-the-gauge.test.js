import test from 'node:test';
import assert from 'node:assert/strict';
import {rightScaleForTheGauge} from '../src/workshop-find-the-right-scale-for-the-gauge.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=rightScaleForTheGauge;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.scale.run([trials.scale.answer].flat()).plot.rows.map(r=>r[1]),["0.0625","0.015625"]);
 assert.deepEqual(trials.round.run([trials.round.answer].flat()).plot.rows.map(r=>r[2]),["1.3125","0","0.125","−8"]);
 assert.deepEqual(trials.boundary.run([trials.boundary.answer].flat()).plot.rows.map(r=>r[2]),["7.9375","拒否","−8","拒否"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[1]),["0.0625","0.015625","0.00390625"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-the-right-scale-for-the-gauge';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-the-codes-inside-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-same-tiles-as-number-or-command"]),false);
 assert.equal(visible(["workshop-match-the-bits-to-the-word-width"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(rightScaleForTheGauge).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
