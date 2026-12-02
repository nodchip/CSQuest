import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopAgreedCallSlotsTrials} from '../src/workshop-agreed-call-slots.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopAgreedCallSlotsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.agreement.run([0]).plot.rows.map(r=>r[3]),['47','74']);
 assert.deepEqual(trials.dispatch.run([2]).plot.rows.map(r=>r[2]),['15','25']);
 assert.match(trials.memory.run([1]).plot.rows[2][1],/malloc と free/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-agreed-call-slots';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='machine-code')?.available.includes(id)??false;
 assert.equal(visible(["workshop-travelling-code"]),false);
 assert.equal(visible(["workshop-two-machine-codes"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopAgreedCallSlotsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-agreed-call-slots";
 const trials=[[[["run"],"答えが出る口 星"],[["device:wind","run"],"答えが出る口 羽"]],[[["run"],"答え 74"],[["route:aligned","run"],"答え 47"],[["device:wind","run"],"答え 47"]],[[["run"],"返った数 15"],[["tool:tall","run"],"返った数 25"]],[[["begin","run"],"仕事の控え 4、借りた箱 あり"],[["return","run"],"仕事の控え なし、借りた箱 あり"],[["clear","run"],"仕事の控え なし、借りた箱 なし"]]];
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
