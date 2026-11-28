import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyBoidSteering} from '../src/workshop-guide-a-flock-with-three-local-steering-rules.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyBoidSteering;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.neighbors.run([trials.neighbors.answer].flat()).plot.rows.map(r=>r[2]),["（1,0）","（0,1）","周囲の二羽とも見える"]);
 assert.deepEqual(trials.limit.run([trials.limit.answer].flat()).plot.rows.map(r=>r[2]),["2","1","1"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-guide-a-flock-with-three-local-steering-rules';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-simulation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-calculate-a-moving-particle-with-three-update-orders"]),false);
 assert.equal(visible(["workshop-balance-spring-forces-and-restore-the-distance-between-cloth-pins"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(valleyBoidSteering).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
