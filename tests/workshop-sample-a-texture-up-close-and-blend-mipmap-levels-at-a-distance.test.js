import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopTextureSampling} from '../src/workshop-sample-a-texture-up-close-and-blend-mipmap-levels-at-a-distance.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopTextureSampling;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.magnify.run([trials.magnify.answer].flat()).plot.rows.map(r=>r[2]),["1","0"]);
 assert.deepEqual(trials.minify.run([trials.minify.answer].flat()).plot.rows.map(r=>r[2]),["0.5を候補とする","０か１。動くと値が急に変わり得る"]);
 assert.deepEqual(trials.levels.run([trials.levels.answer].flat()).plot.rows.map(r=>r[2]),["3/4","1/4"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-sample-a-texture-up-close-and-blend-mipmap-levels-at-a-distance';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-rendering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-assemble-webgl-buffers-and-shaders-and-rotate-a-model"]),false);
 assert.equal(visible(["workshop-find-the-first-ray-hit-and-compare-rendering-directions"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopTextureSampling).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
