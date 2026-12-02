import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateClockAgreement} from '../src/workshop-agree-on-a-clock-reading-and-check-the-delays.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=estimateClockAgreement;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.offset.run([trials.offset.answer].flat()).plot.rows.map(r=>r[2]),["100","108","110","114"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[2]),["近い候補の一つ","近い候補の一つ","離れた候補"]);
 assert.deepEqual(trials.asymmetry.run([trials.asymmetry.answer].flat()).plot.rows.map(r=>r[2]),["2","2"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-agree-on-a-clock-reading-and-check-the-delays';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-that-a-borrowed-key-still-belongs-to-its-holder"]),false);
 assert.equal(visible(["workshop-start-the-next-job-with-its-own-results-and-order"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(estimateClockAgreement).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-agree-on-a-clock-reading-and-check-the-delays";
 const trials=[[[["send","arrive","run"],"出発100、東に着いた時は108"],[["reply","return","run"],"東は2刻み先と見積もった"]],[[["mean","run"],"平均は6.67刻み"],[["middle","run"],"真ん中は3刻み"]],[[["even","compare","run"],"見積もりは2、実際の差も2"],[["uneven","compare","run"],"見積もりは2、実際の差は6"]]];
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
