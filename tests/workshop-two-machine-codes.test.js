import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTwoMachineCodesTrials} from '../src/workshop-two-machine-codes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTwoMachineCodesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0]);
 assert.deepEqual(trials.linked.run([0]).plot.rows.map(r=>r[2]),['0','0','7']);
 assert.match(trials.paths.run([2]).plot.rows[1][1],/b\.gt/);
 assert.match(trials.stages.run([1]).plot.rows[2][2],/条件分岐/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-two-machine-codes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='machine-code')?.available.includes(id)??false;
 assert.equal(visible(["workshop-joined-definitions"]),false);
 assert.equal(visible(["workshop-branching-machine","workshop-travelling-code"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopTwoMachineCodesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-two-machine-codes";
 const trials=[[[["fold","run"],"先に札の名前を数字に直す"],[["replace","fold","branch","etch","join","run"],"仕上がった指示 仕掛けを試せる"]],[[["run"],"返した数 7"],[["machine:turn","run"],"返した数 7"],[["input:zero","run"],"返した数 0"],[["machine:straight","run"],"返した数 0"]],[[["run"],"部品 つながっていない"],[["part:wrong","run"],"返した数 6"],[["part:add","run"],"返した数 7"],[["input:zero","run"],"返した数 0"],[["input:below","run"],"返した数 0"]]];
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
