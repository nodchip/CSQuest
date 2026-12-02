import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSameChoiceAfterMappingTrials} from '../src/workshop-same-choice-after-mapping.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSameChoiceAfterMappingTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.mappings.run([trials.mappings.answer].flat()).plot.rows.map(r=>r[1]),["100","100"]);
 assert.deepEqual(trials.mappings.run([trials.mappings.answer].flat()).plot.rows.map(r=>r[2]),["100","200"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-same-choice-after-mapping';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-types-along-a-step"]),false);
 assert.equal(visible(["workshop-proofs-and-sized-rows"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSameChoiceAfterMappingTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-same-choice-after-mapping";
 const trials=[[[["run"],"返った側 左"],[["size:large","run"],"返った側 左"],[["tool:size","run"],"返った側 右"]],[[["run"],"先に選ぶと 100、先に写すと 100"],[["tool:size","run"],"先に選ぶと 100、先に写すと 200"]],[[["run"],"返った札 灯り"],[["side:right","run"],"返った札 地図"]],[[["run"],"大きい札でも同じ側 はい"],[["tool:size","run"],"大きい札でも同じ側 いいえ"]]];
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
