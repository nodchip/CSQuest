import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMachineRunesTrials} from '../src/workshop-machine-runes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMachineRunesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.code.run([1]).plot.rows.map(r=>r[2]),['20 00 41 05 6c 0b','8d 04 89 c3']);
 assert.match(trials.code.run([1]).plot.rows[0][3],/01101100/);
 assert.deepEqual(trials.stack.run([0]).plot.rows.map(r=>r[2]),['3','3 ／ 5','15','15']);
 assert.equal(trials.native.run([2]).plot.rows[2][2],'15');
 assert.deepEqual(trials.execution.run([1]).plot.rows.at(-1),['4294967295','4294967291','4294967291']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-machine-runes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='machine-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-program-tools"]),false);
 assert.equal(visible(["workshop-program-tools","workshop-lantern-meanings"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMachineRunesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-machine-runes";
 const trials=[[[["run"],"20 00 41 05 6c 0b"],[["model:shelf","run"],"8d 04 89 c3"]],[[["run"],"積み重ねた札 3"],[["stage:forFive","run"],"3 ／ 5"],[["stage:multiply","run"],"積み重ねた札 15"],[["number:larger","run"],"積み重ねた札 35"]],[[["run"],"まだ入っていない"],[["step:action","run"],"答えを返す小棚 15"],[["step:result","run"],"受け取った人の手 15"]],[[["run"],"積み札の台の答え 15"],[["value:larger","run"],"小棚の台の答え 35"],[["value:brim","run"],"4294967291"]]];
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
