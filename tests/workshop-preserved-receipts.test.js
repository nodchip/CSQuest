import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopPreservedReceiptsTrials} from '../src/workshop-preserved-receipts.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopPreservedReceiptsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.preserving.run([trials.preserving.answer].flat()).plot.rows.map(r=>r[3]),["3","3","4"]);
 assert.deepEqual(trials.executions.run([trials.executions.answer].flat()).plot.rows.map(r=>r[1]),["0","3","2","1","0"]);
 assert.deepEqual(trials.executions.run([trials.executions.answer].flat()).plot.rows.map(r=>r[2]),["0","0","1","2","3"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-preserved-receipts';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-rules-and-storage"]),false);
 assert.equal(visible(["workshop-four-views-of-rules"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopPreservedReceiptsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-preserved-receipts";
 const trials=[[[["run"],"残り 3、運んだ数 0、帳面の合計 3"],[["moment:middle","run"],"残り 2、運んだ数 1、帳面の合計 3"]],[[["run"],"帳面の合計 4、最初の数と合う いいえ"],[["update:good","run"],"帳面の合計 3、最初の数と合う はい"]],[[["empty","run"],"残り 0、運んだ数 0"],[["full","move","run"],"残り 2、運んだ数 1"],[["move","move","run"],"仕事は終わり はい"]],[[["run"],"最初の数と合う はい、残りが減った いいえ"],[["update:move","run"],"最初の数と合う はい、残りが減った はい"]]];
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
