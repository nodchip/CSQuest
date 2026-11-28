import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopThreeWaysAServiceCanFailTrials} from '../src/workshop-three-ways-a-service-can-fail.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopThreeWaysAServiceCanFailTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.programs.run([trials.programs.answer].flat()).plot.rows.map(r=>r[1]),["ウイルス","ワーム","トロイの木馬"]);
 assert.deepEqual(trials.load.run([trials.load.answer].flat()).plot.rows.map(r=>r[2]),["3","2","0"]);
 assert.deepEqual(trials.messages.run([trials.messages.answer].flat()).plot.rows.map(r=>r[2]),["機密性","機密性","完全性"]);
 assert.deepEqual(trials.triad.run([trials.triad.answer].flat()).plot.rows.map(r=>r[2]),["完全性","可用性","機密性"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-three-ways-a-service-can-fail';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='protect-the-workshop-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-record-before-moving-the-shelf"]),false);
 assert.equal(visible(["workshop-choose-which-check-to-pay-for"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopThreeWaysAServiceCanFailTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
