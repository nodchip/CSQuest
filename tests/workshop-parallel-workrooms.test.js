import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopParallelWorkroomsTrials} from '../src/workshop-parallel-workrooms.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopParallelWorkroomsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.round.run([trials.round.answer].flat()).plot.rows.map(r=>r[2]),["30","174","204"]);
 assert.deepEqual(trials.networks.run([trials.networks.answer].flat()).plot.rows.map(r=>r[1]),["7段階","3段階"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-parallel-workrooms';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='advanced-constructs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-checked-stock-rules"]),false);
 assert.equal(visible(["workshop-task-languages"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopParallelWorkroomsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-parallel-workrooms";
 const trials=[[[["left","run"],"左の台 30、右の台 まだ"],[["merge","run"],"全体の合計 まだ"],[["right","merge","run"],"全体の合計 204"]],[[["run"],"合計 204"],[["place:rooms","run"],"合計 札が届くまで待つ"],[["courier:send","run"],"合計 204"]],[[["run"],"かかった段 7、足し算 7回、合計 204"],[["plan:pairs","run"],"かかった段 3、足し算 7回、合計 204"]],[[["run"],"仕事の数 16、分けて進める刻 8"],[["tables:four","run"],"仕事の数 16、分けて進める刻 4"],[["load:grow","run"],"仕事の数 32、分けて進める刻 8"]]];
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
