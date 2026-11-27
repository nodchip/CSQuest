import test from 'node:test';
import assert from 'node:assert/strict';
import {guideStructuralRoutesTrials} from '../src/guide-structural-routes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideStructuralRoutesTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,0,[0,1],2,1]);
 assert.match(trials.history.run([1]).lines[0],/西地区の計算部門/);
 assert.match(trials.power.run([0]).lines[0],/決まりの基準/);
 assert.match(trials.plan.run([0,2]).lines[0],/3 人/);
 assert.equal(trials.plan.run([0,2]).ok,false);
 assert.match(trials.plan.run([0,1,2]).lines[1],/予算を超え/);
 assert.equal(trials.plan.run([1,0]).ok,true);
 assert.match(trials.plan.run([1,0]).lines[0],/4 人/);
 assert.match(trials.unfamiliar.run([2]).lines[0],/現地の人/);
 assert.match(trials.followup.run([1]).lines[0],/決定の方法/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-structural-routes';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-58')?.available.includes(id)??false;
 assert.equal(visible(["guide-shared-terminology"]),false);
 assert.equal(visible(["guide-shared-terminology","guide-learning-routes"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(guideStructuralRoutesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
