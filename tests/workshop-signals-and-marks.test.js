import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSignalsAndMarksTrials} from '../src/workshop-signals-and-marks.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSignalsAndMarksTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.representations.run([trials.representations.answer].flat()).plot.rows.map(r=>r[1]),["連続した時刻","離れた観測時刻","連続した時刻","離れた観測時刻"]);
 assert.deepEqual(trials.time.run([trials.time.answer].flat()).plot.rows.map(r=>r[2]),["0:0、2:0、4:0","0:0、2:0、4:0","0:0、1:1、2:0、3:0、4:0"]);
 assert.deepEqual(trials.quantity.run([trials.quantity.answer].flat()).plot.rows.map(r=>r[1]),["00","00","01","10","11","11"]);
 assert.deepEqual(trials.quantity.run([trials.quantity.answer].flat()).plot.rows.map(r=>r[2]),["範囲内","範囲内","範囲内","範囲内","範囲内","範囲外"]);
 assert.deepEqual(trials.improvements.run([trials.improvements.answer].flat()).plot.rows.map(r=>r[0]),["短い合図の有無","強さ0.2と0.8","量が4.2と、記録できる範囲の上端"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-signals-and-marks';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='clock-state-and-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-overlapping-workbench-steps"]),false);
 assert.equal(visible(["workshop-more-hands-more-panels"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSignalsAndMarksTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
