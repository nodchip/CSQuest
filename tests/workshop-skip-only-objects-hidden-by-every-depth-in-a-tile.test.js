import test from 'node:test';
import assert from 'node:assert/strict';
import {depthTileOcclusion} from '../src/workshop-skip-only-objects-hidden-by-every-depth-in-a-tile.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=depthTileOcclusion;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.occlusion.run([trials.occlusion.answer].flat()).plot.rows.map(r=>r[2]),["0.2, 0.3, 0.4, 0.7","0.2, 0.3, 0.4, 0.7"]);
 assert.deepEqual(trials.hierarchy.run([trials.hierarchy.answer].flat()).plot.rows.map(r=>r[2]),["全画素に面あり","全画素に面あり","全画素に面あり","未描画の画素あり"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-skip-only-objects-hidden-by-every-depth-in-a-tile';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-shading')?.available.includes(id)??false;
 assert.equal(visible(["workshop-see-what-exposure-focus-and-wavelength-change-in-a-picture"]),false);
 assert.equal(visible(["workshop-check-shadow-map-depths-with-a-bias-that-does-not-erase-real-shadow"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(depthTileOcclusion).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
