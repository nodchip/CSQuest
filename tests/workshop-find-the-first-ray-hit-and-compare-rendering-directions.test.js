import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopRayAndRasterMethods} from '../src/workshop-find-the-first-ray-hit-and-compare-rendering-directions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopRayAndRasterMethods;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.hit.run([trials.hit.answer].flat()).plot.rows.map(r=>r[2]),["視線が先に当たる","Aがなければ見える","カメラの後ろ"]);
 assert.deepEqual(trials.directions.run([trials.directions.answer].flat()).plot.rows.map(r=>r[2]),["光が面にどう届くかを調べる","目に入る光に関わる経路を調べる"]);
 assert.deepEqual(trials.methods.run([trials.methods.answer].flat()).plot.rows.map(r=>r[2]),["多くの三角形を速く描きやすい","影や反射にさらに視線を使える","間接光も表せ、標本が少ないと粒状の誤差が出る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-the-first-ray-hit-and-compare-rendering-directions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-rendering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-add-emission-and-two-reflected-light-directions"]),false);
 assert.equal(visible(["workshop-assemble-webgl-buffers-and-shaders-and-rotate-a-model"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopRayAndRasterMethods).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
