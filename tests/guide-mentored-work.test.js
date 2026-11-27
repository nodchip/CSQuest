import test from 'node:test';
import assert from 'node:assert/strict';
import {guideMentoringTrials} from '../src/guide-mentored-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideMentoringTrials;
 assert.match(trials.care.run([2]).lines[0],/注意や規律/);
 assert.match(trials.trust.run([0]).lines[0],/信認の関係/);
 assert.match(trials.mentor.run([1]).lines[0],/公開前の確認/);
 assert.equal(trials.learn.run([0,1,2]).ok,false);
 assert.equal(trials.learn.run([2,1,0]).plot.rows.length,2);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-mentored-work';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-28')?.available.includes(id)??false;
 assert.equal(visible(["guide-safety-dissent"]),false);
 assert.equal(visible(["guide-safety-dissent","guide-work-conditions"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideMentoringTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
