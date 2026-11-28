import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopShadowDepthBias} from '../src/workshop-check-shadow-map-depths-with-a-bias-that-does-not-erase-real-shadow.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopShadowDepthBias;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.map.run([trials.map.answer].flat()).plot.rows.map(r=>r[2]),["光源に最初に見える面の深さ","同じ場所を光源の座標に直す","光までの間に別の面があるか"]);
 assert.deepEqual(trials.depth.run([trials.depth.answer].flat()).plot.rows.map(r=>r[2]),["0.0010","0.0010"]);
 assert.deepEqual(trials.tune.run([trials.tune.answer].flat()).plot.rows.map(r=>r[2]),["影になる","明るいと判定される"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-shadow-map-depths-with-a-bias-that-does-not-erase-real-shadow';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-shading')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-a-metropolis-chain-of-light-paths-and-count-rejections"]),false);
 assert.equal(visible(["workshop-see-what-exposure-focus-and-wavelength-change-in-a-picture"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopShadowDepthBias).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
