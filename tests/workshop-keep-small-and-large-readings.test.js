import test from 'node:test';
import assert from 'node:assert/strict';
import {smallAndLargeReadings} from '../src/workshop-keep-small-and-large-readings.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=smallAndLargeReadings;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.fields.run([trials.fields.answer].flat()).plot.rows.map(r=>r[3]),["1","0.125","0.10000000149011612"]);
 assert.deepEqual(trials.spacing.run([trials.spacing.answer].flat()).plot.rows.map(r=>r[2]),["1.0000001192092896","16.000001907348633"]);
 assert.deepEqual(trials.special.run([trials.special.answer].flat()).plot.rows.map(r=>r[2]),["正のゼロ","負のゼロ","非正規数","正の無限大","NaNの一例"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[2]),["整数","小数点を2桁移して整数で保持","binary32などの浮動小数点"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-small-and-large-readings';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-the-codes-inside-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-match-the-bits-to-the-word-width"]),false);
 assert.equal(visible(["workshop-find-the-right-scale-for-the-gauge"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(smallAndLargeReadings).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
