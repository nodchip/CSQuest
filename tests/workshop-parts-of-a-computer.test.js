import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopPartsOfAComputerTrials} from '../src/workshop-parts-of-a-computer.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopPartsOfAComputerTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[2]),["0","3","3","5","5","5"]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[3]),["3","3","3","3","5","5"]);
 assert.deepEqual(trials.storage.run([trials.storage.answer].flat()).plot.rows.map(r=>r[3]),["0","1","1"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-parts-of-a-computer';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='computer-building-blocks')?.available.includes(id)??false;
 assert.equal(visible(["workshop-letters-in-shared-records"]),false);
 assert.equal(visible(["workshop-branching-machine","workshop-tile-addresses"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopPartsOfAComputerTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-parts-of-a-computer";
 const trials=[[[["run"],"箱に残った数 3"],[["route:store","run"],"箱に残った数 5"]],[[["advance","run"],"途中の数 3、箱の数 3"],[["advance","advance","run"],"途中の数 5、箱の数 3"],[["advance","advance","run"],"途中の数 5、箱の数 5"]],[[["high","run"],"今の入力 1、残した数 0"],[["tick","run"],"今の入力 1、残した数 1"],[["low","lock","tick","run"],"今の入力 0、残した数 1"]],[[["run"],"計算の答え 5"],[["design:stored","run"],"計算の答え 5"],[["design:compact","run"],"計算の答え 5"]]];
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
