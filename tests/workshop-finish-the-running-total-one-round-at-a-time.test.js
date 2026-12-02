import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {prefixScanSynchronization} from '../src/workshop-finish-the-running-total-one-round-at-a-time.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=prefixScanSynchronization;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.level.run([trials.level.answer].flat()).plot.rows.map(r=>r[2]),["3","4","5","6"]);
 assert.deepEqual(trials.join.run([trials.join.answer].flat()).plot.rows.map(r=>r[2]),["1","2","終了"]);
 assert.deepEqual(trials.correct.run([trials.correct.answer].flat()).plot.rows.map(r=>r[1]),["前の段階の値を使う","この段階の新しい場所へ書く","必要な段階の結果がそろうまで待つ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-finish-the-running-total-one-round-at-a-time';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-parallel-and-distributed-algorithms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-judge-the-fastest-open-route-before-advising-travelers"]),false);
 assert.equal(visible(["workshop-start-a-calculation-when-a-message-reaches-the-workshop"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(prefixScanSynchronization).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-finish-the-running-total-one-round-at-a-time";
 const trials=[[[["forward","run"],"書いた数 3、4、8、10"],[["separate","forward","run"],"書いた数 3、4、5、6"]],[[["advance","run"],"四枚そろうまで次へ進めない"],[["forward","advance","forward","advance","run"],"前の段の札 3、4、8、10"]],[[["reverse","advance","run"],"前の段の札 2、7、6、4、7、6、8、7"],[["forward","advance","reverse","advance","run"],"前の段の札 2、7、8、11、15、17、23、24"]]];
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
