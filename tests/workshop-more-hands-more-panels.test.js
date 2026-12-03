import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMoreHandsMorePanelsTrials} from '../src/workshop-more-hands-more-panels.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMoreHandsMorePanelsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.fixed.run([trials.fixed.answer].flat()).plot.rows.map(r=>r[3]),["21拍","14拍","12拍","14拍"]);
 assert.deepEqual(trials.growing.run([trials.growing.answer].flat()).plot.rows.map(r=>r[1]),["16枚","32枚","64枚","128枚"]);
 assert.deepEqual(trials.growing.run([trials.growing.answer].flat()).plot.rows.map(r=>r[3]),["21拍","22拍","24拍","28拍"]);
 assert.deepEqual(trials.overhead.run([trials.overhead.answer].flat()).plot.rows.map(r=>r[3]),["1拍","2拍","4拍","8拍"]);
 assert.deepEqual(trials.measured.run([trials.measured.answer].flat()).plot.rows.map(r=>r[1]),["12.80 ms","6.50 ms","3.34 ms"]);
 assert.deepEqual(trials.measured.run([trials.measured.answer].flat()).plot.rows.map(r=>r[3]),["3.17 ms","3.27 ms","3.38 ms"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-more-hands-more-panels';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='computer-building-blocks')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trace-the-ledger-failure"]),false);
 assert.equal(visible(["workshop-overlapping-workbench-steps"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMoreHandsMorePanelsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-more-hands-more-panels";
 const trials=[[[["run"],"合計 21拍"],[["workers:2","run"],"合計 14拍"],[["workers:4","run"],"合計 12拍"]],[[["run"],"全体 16枚"],[["workers:2","run"],"全体 32枚"],[["workers:4","run"],"全体 64枚"]],[[["run"],"合計 12拍"],[["workers:8","run"],"合計 14拍"]],[[["workers:8","run"],"2拍遅れた"],[["workers:4","run"],"約束の時刻に間に合った"]]];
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
