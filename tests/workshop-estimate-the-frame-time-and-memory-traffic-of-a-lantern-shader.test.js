import test from 'node:test';
import assert from 'node:assert/strict';
import {shaderFrameBudget} from '../src/workshop-estimate-the-frame-time-and-memory-traffic-of-a-lantern-shader.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=shaderFrameBudget;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.traffic.run([trials.traffic.answer].flat()).plot.rows.map(r=>r[2]),["毎秒60枚"]);
 assert.deepEqual(trials.compute.run([trials.compute.answer].flat()).plot.rows.map(r=>r[2]),["毎秒60枚"]);
 assert.deepEqual(trials.gpu.run([trials.gpu.answer].flat()).plot.rows.map(r=>r[2]),["別の模様、別の取得条件","別の模様、別の取得条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-estimate-the-frame-time-and-memory-traffic-of-a-lantern-shader';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-shading')?.available.includes(id)??false;
 assert.equal(visible(["workshop-synthesize-a-view-and-mark-places-absent-from-both-images"]),false);
 assert.equal(visible(["workshop-paint-a-cel-shaded-ball-with-three-bands-and-an-outline"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(shaderFrameBudget).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
