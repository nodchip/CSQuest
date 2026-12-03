import test from 'node:test';
import assert from 'node:assert/strict';
import {guideNetworkAccessTrials,accessEstimates} from '../src/guide-network-access.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideNetworkAccessTrials;
 assert.deepEqual(accessEstimates.map(({urban,rural})=>urban-rural),[27,25,6]);
 assert.deepEqual(trials.use.run([0]).plot.rows[0].slice(1),['82％','56％','26']);
 assert.match(newEntrances['guide-network-access'].lesson,/85％.*58％.*27ポイント/);
 assert.equal(trials.use.run([1]).ok,false);
 assert.equal(trials.control.run([0]).plot.rows.length,3);
 assert.equal(trials.resilience.run([2]).ok,false);
 assert.match(trials.rights.run([2]).lines[0],/意見を届けられない/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-network-access';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-38')?.available.includes(id)??false;
 assert.equal(visible(["guide-notice-exposure","guide-accessible-services"]),false);
 assert.equal(visible(["guide-notice-exposure","guide-accessible-services","guide-civic-review"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideNetworkAccessTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
