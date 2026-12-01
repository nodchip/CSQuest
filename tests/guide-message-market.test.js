import test from 'node:test';
import assert from 'node:assert/strict';
import {guideMessageMarketTrials} from '../src/guide-message-market.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideMessageMarketTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,2,0,1,2]);
 assert.deepEqual(trials.reach.run([0]).plot.rows.map(row=>row.slice(1)),[['2','1'],['3','0'],['6','3'],['6','3']]);
 assert.equal(trials.reach.run([1]).ok,false);
 assert.match(trials.network.run([1]).lines[0],/仲間を見つけやすく.*連絡を続けられます/);
 assert.match(trials.market.run([2]).lines[0],/守る費用/);
 assert.match(trials.concentration.run([0]).lines[0],/切り替える費用/);
 assert.match(trials.knowledge.run([1]).lines[0],/誘因/);
 assert.equal(trials.council.run([2]).plot.rows.length,4);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-message-market';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-50')?.available.includes(id)??false;
 assert.equal(visible(["guide-reading-controls"]),false);
 assert.equal(visible(["guide-reading-controls","guide-market-services"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideMessageMarketTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
