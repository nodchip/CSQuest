import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopSceneAndClipping} from '../src/workshop-pass-parent-motion-to-a-lamp-and-clip-lines-to-the-window.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopSceneAndClipping;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.tree.run([trials.tree.answer].flat()).plot.rows.map(r=>r[2]),["(3,0)に置く","台座の位置で反時計回りに90°回す","腕の x 方向へ２","台座の x 方向へ１"]);
 assert.deepEqual(trials.clip.run([trials.clip.answer].flat()).plot.rows.map(r=>r[2]),["0から3"]);
 assert.deepEqual(trials.order.run([trials.order.answer].flat()).plot.rows.map(r=>r[2]),["画面の座標で確認","中の部分だけ描く"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-pass-parent-motion-to-a-lamp-and-clip-lines-to-the-window';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-rendering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-two-dimensional-shapes-from-points-and-curve-controls"]),false);
 assert.equal(visible(["workshop-rotate-and-translate-shapes-in-two-and-three-coordinate-dimensions"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopSceneAndClipping).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
