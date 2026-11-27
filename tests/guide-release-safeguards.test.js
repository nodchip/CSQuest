import test from 'node:test';
import assert from 'node:assert/strict';
import {guideReleaseSafeguardsTrials} from '../src/guide-release-safeguards.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideReleaseSafeguardsTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[[1,2,3,0],1,2,0,1,2]);
 assert.equal(trials.lifecycle.run([1,2,0,3]).ok,false);
 assert.match(trials.lifecycle.run([1,2,3,0]).lines[0],/各段階で続け/);
 assert.equal(trials.tradeoff.run([1]).plot.rows.length,3);
 assert.match(trials.tradeoff.run([1]).lines[0],/停止、責任者、戻す条件/);
 assert.equal(trials.prevention.run([2]).plot.rows.length,3);
 assert.match(trials.prevention.run([2]).lines[0],/復旧支援/);
 assert.match(trials.publish.run([0]).lines[0],/今できること/);
 assert.match(trials.retire.run([1]).lines[0],/引き継ぐ責任/);
 assert.match(trials.evaluate.run([2]).lines[0],/互いに関わります/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-release-safeguards';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-66')?.available.includes(id)??false;
 assert.equal(visible(["guide-access-law"]),false);
 assert.equal(visible(["guide-access-law","guide-workplace-safeguards"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideReleaseSafeguardsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
