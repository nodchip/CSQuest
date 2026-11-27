import test from 'node:test';
import assert from 'node:assert/strict';
import {guideWorkplaceSafeguardsTrials} from '../src/guide-workplace-safeguards.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideWorkplaceSafeguardsTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,0,2,1,[0,1,2,4],0,2]);
 assert.equal(trials.roles.run([1]).plot.rows.length,3);
 assert.match(trials.password.run([0]).lines[0],/15文字以上/);
 assert.match(trials.compromise.run([2]).lines[0],/利用の回復/);
 assert.match(trials.monitoring.run([1]).lines[0],/必要性/);
 assert.equal(trials.logs.run([0,1,2,3]).ok,false);
 assert.equal(trials.logs.run([0,1,2,4,6]).ok,false);
 assert.equal(trials.logs.run([0,1,2,5]).ok,false);
 assert.equal(trials.logs.run([0,1,2,4,5]).ok,false);
 assert.equal(trials.logs.run([0,2,4]).ok,false);
 assert.equal(trials.logs.run([4,2,0,1]).ok,true);
 assert.match(trials.logs.run([0,1,2,4]).lines[1],/不正をしたことは別/);
 assert.equal(trials.logs.run([0,1,2,4]).plot.rows[1][1],'5 件');
 assert.match(trials.rollout.run([0]).lines[0],/小さく試して/);
 assert.match(trials.review.run([2]).lines[0],/守りやすい環境/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-workplace-safeguards';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-64')?.available.includes(id)??false;
 assert.equal(visible(["guide-service-continuity","guide-incident-evidence"]),false);
 assert.equal(visible(["guide-service-continuity","guide-incident-evidence","guide-access-law"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideWorkplaceSafeguardsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
