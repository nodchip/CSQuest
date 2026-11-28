import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopBoundingHierarchy} from '../src/workshop-skip-enclosed-objects-that-cannot-be-the-first-ray-hit.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopBoundingHierarchy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.boxes.run([trials.boxes.answer].flat()).plot.rows.map(r=>r[2]),["2から3","−1から1","常に y=0"]);
 assert.deepEqual(trials.prune.run([trials.prune.answer].flat()).plot.rows.map(r=>r[2]),["中の形と距離３で当たった","形はまだ調べていない"]);
 assert.deepEqual(trials.cost.run([trials.cost.answer].flat()).plot.rows.map(r=>r[2]),["木や境界の記録を持つ","箱の移動や木の作り直しが必要な場合"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-skip-enclosed-objects-that-cannot-be-the-first-ray-hit';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-rendering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-the-first-ray-hit-and-compare-rendering-directions"]),false);
 assert.equal(visible(["workshop-sample-a-texture-up-close-and-blend-mipmap-levels-at-a-distance"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopBoundingHierarchy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
