import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopImplicitMesh} from '../src/workshop-mesh-an-implicit-surface-and-smooth-the-result-without-losing-its-border.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopImplicitMesh;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.generate.run([trials.generate.answer].flat()).plot.rows.map(r=>r[2]),["細長い三角形を避ける方向に働く","必要なら境界の条件も加える"]);
 assert.deepEqual(trials.iso.run([trials.iso.answer].flat()).plot.rows.map(r=>r[2]),["−1","+1","+1","+1"]);
 assert.deepEqual(trials.stitch.run([trials.stitch.answer].flat()).plot.rows.map(r=>r[2]),["符号だけではつなぎ方が複数になる配置","共有する辺や面で同じ交点を使う"]);
 assert.deepEqual(trials.smooth.run([trials.smooth.answer].flat()).plot.rows.map(r=>r[2]),["隣の平均は１","動かさずに形を保つ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-mesh-an-implicit-surface-and-smooth-the-result-without-losing-its-border';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-modeling')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-segment-crossings-and-nearest-points-on-the-workshop-floor"]),false);
 assert.equal(visible(["workshop-tessellate-six-faces-and-orient-the-triangles-outwards"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(WorkshopImplicitMesh).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
