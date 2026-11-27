import test from 'node:test';
import assert from 'node:assert/strict';
import {guideTechnologyValuesTrials} from '../src/guide-technology-values.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideTechnologyValuesTrials;
 assert.equal(trials.neutrality.run([0,1]).ok,false);
 assert.match(trials.neutrality.run([1,0]).lines[0],/中立性の主張/);
 assert.match(trials.disability.run([2]).lines[0],/決定への参加/);
 assert.match(trials.inquiry.run([1]).lines[0],/経験の中/);
 assert.match(trials.governance.run([0]).lines[0],/当事者がデータを管理/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-technology-values';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-30')?.available.includes(id)??false;
 assert.equal(visible(["guide-mentored-work"]),false);
 assert.equal(visible(["guide-mentored-work","guide-credentials-codes"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideTechnologyValuesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
