import test from 'node:test';
import assert from 'node:assert/strict';
import {cadInstancesAndAffinePlacement} from '../src/workshop-rotate-and-place-an-instance-without-copying-its-cad-shape.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=cadInstancesAndAffinePlacement;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.affine.run([trials.affine.answer].flat()).plot.rows.map(r=>r[2]),["（14,12,4）","回転したあとに足す","高さは変えない"]);
 assert.deepEqual(trials.linked.run([trials.linked.answer].flat()).plot.rows.map(r=>r[2]),["x=0〜40、y=0〜30","x=50〜90、y=0〜30","x=30〜60、y=0〜40"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-rotate-and-place-an-instance-without-copying-its-cad-shape';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-physical')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-a-sensor-reading-to-a-servo-and-check-when-it-reaches-the-target"]),false);
 assert.equal(visible(["workshop-model-a-token-tray-with-a-pocket-and-reopen-it-in-a-cad-package"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(cadInstancesAndAffinePlacement).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
