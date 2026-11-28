import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopBidirectionalTransport} from '../src/workshop-connect-light-and-camera-subpaths-and-weight-shared-routes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopBidirectionalTransport;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.join.run([trials.join.answer].flat()).plot.rows.map(r=>r[2]),["A","B","途中で遮られないか調べる"]);
 assert.deepEqual(trials.weights.run([trials.weights.answer].flat()).plot.rows.map(r=>r[2]),["１","１"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["見る側だけでは偏りやばらつきが出ないか","密度を同じ尺度で比べたか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-connect-light-and-camera-subpaths-and-weight-shared-routes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-shading')?.available.includes(id)??false;
 assert.equal(visible(["workshop-estimate-light-transport-from-sampled-paths-and-check-its-guarantees"]),false);
 assert.equal(visible(["workshop-record-photon-hits-and-compare-two-gather-radii"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopBidirectionalTransport).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
