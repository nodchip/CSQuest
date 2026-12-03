import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {tripApiDataStructuresAndPersistentIndex} from '../src/workshop-choose-data-structures-and-a-storage-index-for-a-trip-api.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=tripApiDataStructuresAndPersistentIndex;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["一意のIDをキーにする表、または番号で参照する辞書","門を先、時刻を次にする索引を検討","一時のメモリーと永続保存を区別"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["東：便3 14時、便4 16時、便1 18時","同じ便3、4、1を返した","同じ便と時刻を返した"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-data-structures-and-a-storage-index-for-a-trip-api';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-clear-errors-and-recover-internally-when-the-contract-allows-it"]),false);
 assert.equal(visible(["workshop-choose-class-entity-and-sequence-diagrams-for-a-ferry-reservation"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(tripApiDataStructuresAndPersistentIndex).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-data-structures-and-a-storage-index-for-a-trip-api";
 const trials=[[[["run"],"読めた便 4番 16時"],[["mode:ordered","run"],"番号から一枚の札"],[["mode:plain","view:east","run"],"全札を調べ、東の札を時刻順"],[["mode:ordered","run"],"3番 14時、4番 16時、1番 18時"]],[[["run"],"3番 14時、4番 16時、1番 18時"],[["when:cold","run"],"読めた便 なし"],[["mode:ordered","run"],"3番 14時、4番 16時、1番 18時"]]];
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
