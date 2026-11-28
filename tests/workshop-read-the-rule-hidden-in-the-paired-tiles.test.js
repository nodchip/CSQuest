import test from 'node:test';
import assert from 'node:assert/strict';
import {ruleHiddenInPairedTiles} from '../src/workshop-read-the-rule-hidden-in-the-paired-tiles.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ruleHiddenInPairedTiles;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.mask.run([trials.mask.answer].flat()).plot.rows.map(r=>r[2]),["左端1","左から二番目0","左から三番目1","右端1"]);
 assert.deepEqual(trials.phase.run([trials.phase.answer].flat()).plot.rows.map(r=>r[2]),["測れば各1/16","大きさは変わらない","1011が100%"]);
 assert.deepEqual(trials.simon.run([trials.simon.answer].flat()).plot.rows.map(r=>r[2]),["010と101","011と100","000と繰り返した同じ値は新しい制約を作らない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-rule-hidden-in-the-paired-tiles';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-the-control-between-two-light-rails"]),false);
 assert.equal(visible(["workshop-send-two-marks-to-restore-the-light"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(ruleHiddenInPairedTiles).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
