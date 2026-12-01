import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFitThePiecesOfAnOperatingSystemTrials} from '../src/workshop-fit-the-pieces-of-an-operating-system.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFitThePiecesOfAnOperatingSystemTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.designs.run([trials.designs.answer].flat()).plot.rows.map(r=>r[0]),["一体型","階層型","モジュール型","小さな土台と、外で動く係","道具と必要な管理を一組にする"]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[2]),["2","8"]);
 assert.deepEqual(trials.repair.run([trials.repair.answer].flat()).plot.rows.map(r=>r[0]),["同じ管理の土台の中","別の利用者空間","同じ権限のモジュール"]);
 assert.deepEqual(trials.operation.run([trials.operation.answer].flat()).plot.rows.map(r=>r[0]),["装置担当を別の人が作る","記録を読む担当を別々に戻せるようにする","一定の仕事だけをする機器を配る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-fit-the-pieces-of-an-operating-system';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inside-the-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-protect-the-layer-under-the-system"]),false);
 assert.equal(visible(["workshop-work-from-the-command-line"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopFitThePiecesOfAnOperatingSystemTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
