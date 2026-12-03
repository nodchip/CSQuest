import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTheWorkThatCannotBeSharedTrials} from '../src/workshop-the-work-that-cannot-be-shared.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTheWorkThatCannotBeSharedTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.bound.run([trials.bound.answer].flat()).plot.rows.map(r=>r[2]),["100拍","60拍","40拍","30拍","20拍"]);
 assert.deepEqual(trials.bound.run([trials.bound.answer].flat()).plot.rows.map(r=>r[3]),["1.00倍","1.67倍","2.50倍","3.33倍","5.00倍"]);
 assert.deepEqual(trials.serial.run([trials.serial.answer].flat()).plot.rows.map(r=>r[3]),["5倍","20倍"]);
 assert.deepEqual(trials.practical.run([trials.practical.answer].flat()).plot.rows.map(r=>r[4]),["40拍","48拍","38拍"]);
 assert.deepEqual(trials.limits.run([trials.limits.answer].flat()).plot.rows.map(r=>r[0]),["同じ仕事を、人数を増やして早くしたい","人数とともに注文を増やす","連絡や待ち合わせが増える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-the-work-that-cannot-be-shared';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='trust-the-workshop-copy')?.available.includes(id)??false;
 assert.equal(visible(["workshop-benchmarks-from-guild-orders"]),false);
 assert.equal(visible(["workshop-follow-the-cycles"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTheWorkThatCannotBeSharedTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-the-work-that-cannot-be-shared";
 const trials=[[[["run"],"終わるまで 100拍"],[["crew:four","run"],"終わるまで 40拍"],[["crew:eight","run"],"終わるまで 30拍"]],[[["run"],"上限 5倍"],[["sketch:short","run"],"上限 20倍"]],[[["run"],"終わるまで 40拍"],[["plan:talk","run"],"終わるまで 48拍"],[["plan:short","run"],"終わるまで 38拍"]],[[["run"],"終わるまで 48拍"],[["load:big","run"],"終わるまで 68拍"]]];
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
