import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopLaserReconstruction} from '../src/workshop-build-a-small-surface-from-real-laser-scan-points.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopLaserReconstruction;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.acquire.run([trials.acquire.answer].flat()).plot.rows.map(r=>r[2]),["見えなかった裏側は別に測る","重なる場所を使って位置と向きをそろえる","画像を撮った位置と点の奥行きを推定"]);
 assert.deepEqual(trials.mesh.run([trials.mesh.answer].flat()).plot.rows.map(r=>r[2]),["一角度の測定記録","局所の平面でデローニー分割","各三角形に元の奥行きを戻せる"]);
 assert.deepEqual(trials.holes.run([trials.holes.answer].flat()).plot.rows.map(r=>r[2]),["隣の面とひびがないか","別方向の走査、面を張ってよい範囲","奥行きで分け、誤って結ばない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-a-small-surface-from-real-laser-scan-points';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-modeling')?.available.includes(id)??false;
 assert.equal(visible(["workshop-grow-a-finite-fractal-and-restore-branch-positions-in-an-l-system"]),false);
 assert.equal(visible(["workshop-choose-mesh-detail-from-screen-error-and-compare-modeling-costs"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopLaserReconstruction).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
