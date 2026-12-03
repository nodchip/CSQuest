import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWhichLightStaysOnTrials} from '../src/workshop-which-light-stays-on.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWhichLightStaysOnTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.records.run([trials.records.answer].flat()).plot.rows.map(r=>r[2]),["9/12 = 75%","9/12 = 75%"]);
 assert.deepEqual(trials.records.run([trials.records.answer].flat()).plot.rows.map(r=>r[3]),["7","9"]);
 assert.deepEqual(trials.records.run([trials.records.answer].flat()).plot.rows.map(r=>r[4]),["0","6"]);
 assert.deepEqual(trials.journey.run([trials.journey.answer].flat()).plot.rows.map(r=>r[3]),["途中で消える","出発できない","中断なし","途中で消える"]);
 assert.deepEqual(trials.repairs.run([trials.repairs.answer].flat()).plot.rows.map(r=>r[2]),["90.0%","98.9%"]);
 assert.deepEqual(trials.probability.run([trials.probability.answer].flat()).plot.rows.map(r=>r[2]),["96.06%","81.45%"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-which-light-stays-on';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running')?.available.includes(id)??false;
 assert.equal(visible(["workshop-did-we-actually-time-the-work"]),false);
 assert.equal(visible(["workshop-where-the-failure-begins"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWhichLightStaysOnTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-which-light-stays-on";
 const trials=[[[["run"],"四刻続けて渡れた出発 0回"],[["light:long","run"],"四刻続けて渡れた出発 6回"]],[[["sail","sail","sail","sail","run"],"航海の結果 途中で灯りが消えた"],[["four","sail","run"],"航海の結果 出発できない"],[["long","six","sail","sail","sail","sail","run"],"航海の結果 灯りが続いて着いた"]],[[["run"],"使えた割合 90.0%"],[["repair:quick","run"],"使えた割合 98.9%"]],[[["run"],"四刻続けて灯る見込み 96.06%"],[["chance:lower","run"],"四刻続けて灯る見込み 81.45%"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
