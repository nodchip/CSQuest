import test from 'node:test';
import assert from 'node:assert/strict';
import {lanternVisualPerception} from '../src/workshop-choose-a-still-lantern-display-that-can-be-read-in-light-and-dark.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=lanternVisualPerception;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.adapt.run([trials.adapt.answer].flat()).plot.rows.map(r=>r[2]),["細い灰色の文字","同じ細い灰色の文字"]);
 assert.deepEqual(trials.noise.run([trials.noise.answer].flat()).plot.rows.map(r=>r[2]),["±10","±2"]);
 assert.deepEqual(trials.flicker.run([trials.flicker.answer].flat()).plot.rows.map(r=>r[2]),["周期が短いと連続した灯りに見えた","連続して見え始める境目が違う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-still-lantern-display-that-can-be-read-in-light-and-dark';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-shading')?.available.includes(id)??false;
 assert.equal(visible(["workshop-paint-a-cel-shaded-ball-with-three-bands-and-an-outline"]),false);
 assert.equal(visible(["workshop-estimate-the-frame-time-and-memory-traffic-of-a-lantern-shader"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(lanternVisualPerception).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
