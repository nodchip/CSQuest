import test from 'node:test';
import assert from 'node:assert/strict';
import {guideLicenseChoicesTrials} from '../src/guide-license-choices.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideLicenseChoicesTrials;
 assert.equal(trials.purpose.run([0]).plot.rows.length,4);
 assert.equal(trials.apache.run([0]).ok,false);
 assert.equal(trials.files.run([0]).ok,false);
 assert.equal(trials.copyleft.run([1]).ok,false);
 assert.equal(trials.pictures.run([2]).plot.rows.length,2);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-license-choices';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-42')?.available.includes(id)??false;
 assert.equal(visible(["guide-rights-exhibit"]),false);
 assert.equal(visible(["guide-rights-exhibit","guide-invention-policy"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideLicenseChoicesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
