import test from 'node:test';
import assert from 'node:assert/strict';
import {roundCargoImpact} from '../src/workshop-judge-when-round-cargo-touches-and-predict-its-rebound.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=roundCargoImpact;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.distance.run([trials.distance.answer].flat()).plot.rows.map(r=>r[2]),["2","2"]);
 assert.deepEqual(trials.contact.run([trials.contact.answer].flat()).plot.rows.map(r=>r[2]),["1","2"]);
 assert.deepEqual(trials.impulse.run([trials.impulse.answer].flat()).plot.rows.map(r=>r[2]),["0","運動量の保存","反発係数0.5×近づく速さ2"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-judge-when-round-cargo-touches-and-predict-its-rebound';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-simulation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-line-up-two-step-recordings-and-add-a-keyframed-flourish"]),false);
 assert.equal(visible(["workshop-plan-a-motion-recording-that-can-include-each-performer"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(roundCargoImpact).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
