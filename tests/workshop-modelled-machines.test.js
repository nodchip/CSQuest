import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopModelledMachinesTrials} from '../src/workshop-modelled-machines.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopModelledMachinesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.test.run([trials.test.answer].flat()).plot.rows.map(r=>r[3]),["閉じた","開いた","下りた","準備済み"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-modelled-machines';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='advanced-constructs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-restarted-routes"]),false);
 assert.equal(visible(["workshop-two-character-tools"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopModelledMachinesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-modelled-machines";
 const trials=[[[["run"],"動いた順 何も動かなかった"],[["ready:yes","run"],"動いた順 開ける → 点灯する"]],[[["run"],"次に動かす操作 回す"],[["machine:bridge","run"],"次に動かす操作 下ろす"]],[[["turn","run"],"扉 閉じた、橋 上がった"],[["inspect","turn","run"],"扉 開いた、橋 上がった"],[["safe","wrong","run"],"扉 開いた、橋 準備済み"],[["lower","run"],"扉 開いた、橋 下りた"]],[[["run"],"橋の状態 準備済み"],[["rule:full","run"],"橋の状態 下りた"]]];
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
