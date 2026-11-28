import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopMetropolisPathSampling} from '../src/workshop-follow-a-metropolis-chain-of-light-paths-and-count-rejections.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopMetropolisPathSampling;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.propose.run([trials.propose.answer].flat()).plot.rows.map(r=>r[2]),["4","2"]);
 assert.deepEqual(trials.stay.run([trials.stay.answer].flat()).plot.rows.map(r=>r[2]),["寄与４","不採用","今の道をもう一度数える"]);
 assert.deepEqual(trials.limit.run([trials.limit.answer].flat()).plot.rows.map(r=>r[2]),["1/7","2/7","4/7"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-a-metropolis-chain-of-light-paths-and-count-rejections';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-shading')?.available.includes(id)??false;
 assert.equal(visible(["workshop-record-photon-hits-and-compare-two-gather-radii"]),false);
 assert.equal(visible(["workshop-connect-light-and-camera-subpaths-and-weight-shared-routes"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopMetropolisPathSampling).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
