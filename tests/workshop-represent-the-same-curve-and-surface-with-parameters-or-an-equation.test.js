import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopParametricAndImplicit} from '../src/workshop-represent-the-same-curve-and-surface-with-parameters-or-an-equation.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopParametricAndImplicit;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.curve.run([trials.curve.answer].flat()).plot.rows.map(r=>r[2]),["(x,y)=(t,t²)","x²−y=0"]);
 assert.deepEqual(trials.surface.run([trials.surface.answer].flat()).plot.rows.map(r=>r[2]),["u,vは０から１","x,yも０から１に制限","等式は満たす"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[2]),["同じ間隔の値を式へ渡す","陰的な式や符号で判断する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-represent-the-same-curve-and-surface-with-parameters-or-an-equation';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-modeling')?.available.includes(id)??false;
 assert.equal(visible(["workshop-tessellate-six-faces-and-orient-the-triangles-outwards"]),false);
 assert.equal(visible(["workshop-mesh-an-implicit-surface-and-smooth-the-result-without-losing-its-border"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopParametricAndImplicit).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
