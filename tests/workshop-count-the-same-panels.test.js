import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCountTheSamePanelsTrials} from '../src/workshop-count-the-same-panels.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCountTheSamePanelsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,[0,2,1],0,1]);
 assert.deepEqual(trials.sequential.run([trials.sequential.answer].flat()).plot.rows.map(r=>r[3]),["5","16","23","32","35","48"]);
 assert.deepEqual(trials.distribute.run([trials.distribute.answer].flat()).plot.rows.map(r=>r[2]),["16","16","16","48"]);
 assert.deepEqual(trials.timeline.run([trials.timeline.answer].flat()).plot.rows.map(r=>r[2]),["板1・3・5","板2・4・6","取りまとめ","終了","終了","終了","終了"]);
 assert.deepEqual(trials.measured.run([trials.measured.answer].flat()).plot.rows.map(r=>r[3]),["0.69倍","2.99倍","3.72倍"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-count-the-same-panels';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='clock-state-and-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-one-state-from-many-trails"]),false);
 assert.equal(visible(["workshop-machines-keeping-their-place"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopCountTheSamePanelsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-count-the-same-panels";
 const trials=[[[["tick","run"],"合計 5"],[["tick","tick","tick","tick","tick","run"],"合計 48"]],[[["collect","run"],"まだ板が残っている"],[["a","a","b","b","c","c","tick","tick","collect","run"],"合計 48"]],[[["run"],"そろうまで 7拍"],[["crew:three","run"],"そろうまで 3拍"]],[[["run"],"一人の方が早い"],[["count:many","run"],"三人の方が早い"]]];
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
