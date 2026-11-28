import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopPhotonDensity} from '../src/workshop-record-photon-hits-and-compare-two-gather-radii.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopPhotonDensity;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.record.run([trials.record.answer].flat()).plot.rows.map(r=>r[2]),["面での位置、方向、光の寄与を蓄える","見える点の近くの記録から間接光を推定する"]);
 assert.deepEqual(trials.density.run([trials.density.answer].flat()).plot.rows.map(r=>r[2]),["２と１","２、１、１、１"]);
 assert.deepEqual(trials.radius.run([trials.radius.answer].flat()).plot.rows.map(r=>r[2]),["記録が少なく、ばらつくことがある","鋭い光の模様がぼけることがある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-record-photon-hits-and-compare-two-gather-radii';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-shading')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-a-small-surface-from-real-laser-scan-points"]),false);
 assert.equal(visible(["workshop-estimate-light-transport-from-sampled-paths-and-check-its-guarantees"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopPhotonDensity).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
