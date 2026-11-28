import test from 'node:test';
import assert from 'node:assert/strict';
import {tokenTrayPrototypePlan} from '../src/workshop-plan-a-token-tray-prototype-and-reconcile-its-cost-and-time.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=tokenTrayPrototypePlan;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.prototype.run([trials.prototype.answer].flat()).plot.rows.map(r=>r[2]),["40×25 mmの大きさと机の範囲","幅、深さ、角、手に取れる間隔","材料量、やり直し、機械と人の時間"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["準備５分＋作業18分","準備７分＋作業20分","どの段階で違ったか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-plan-a-token-tray-prototype-and-reconcile-its-cost-and-time';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-physical')?.available.includes(id)??false;
 assert.equal(visible(["workshop-model-a-token-tray-with-a-pocket-and-reopen-it-in-a-cad-package"]),false);
 assert.equal(visible(["workshop-rotate-and-place-an-instance-without-copying-its-cad-shape"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(tokenTrayPrototypePlan).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
