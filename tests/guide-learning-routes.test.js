import test from 'node:test';
import assert from 'node:assert/strict';
import {guideLearningRoutesTrials} from '../src/guide-learning-routes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideLearningRoutesTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,0,2,0,1]);
 assert.deepEqual(trials.population.run([1]).plot.rows.at(-1),['合計','150','81','54']);
 assert.match(trials.population.run([1]).lines[0],/20％.*約11％/);
 assert.deepEqual(trials.steps.run([0]).plot.rows,[['川の地域','80％','89％','60％','67％'],['丘の地域','20％','11％','30％','67％']]);
 assert.equal(trials.steps.run([2]).ok,false);
 assert.match(trials.cause.run([2]).lines[0],/少人数の集計/);
 assert.match(trials.professionals.run([0]).lines[0],/予算、選考、研修/);
 assert.match(trials.evaluate.run([1]).lines[0],/数字に出ない|負担や希望/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-learning-routes';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-56')?.available.includes(id)??false;
 assert.equal(visible(["guide-access-workshop","guide-team-review"]),false);
 assert.equal(visible(["guide-access-workshop","guide-team-review","guide-shared-terminology"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(guideLearningRoutesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
