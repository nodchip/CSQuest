import test from 'node:test';
import assert from 'node:assert/strict';
import {waxAreaLight} from '../src/workshop-trace-light-inside-wax-and-check-the-edge-of-a-soft-shadow.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=waxAreaLight;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.wax.run([trials.wax.answer].flat()).plot.rows.map(r=>r[2]),["入口と同じ","入口から少し離れる","出ない"]);
 assert.deepEqual(trials.areaLight.run([trials.areaLight.answer].flat()).plot.rows.map(r=>r[4]),["見える","遮られる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-light-inside-wax-and-check-the-edge-of-a-soft-shadow';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-shading')?.available.includes(id)??false;
 assert.equal(visible(["workshop-skip-only-objects-hidden-by-every-depth-in-a-tile"]),false);
 assert.equal(visible(["workshop-follow-reflected-and-refracted-rays-through-a-glass-ornament"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(waxAreaLight).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
