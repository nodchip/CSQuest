import test from 'node:test';
import assert from 'node:assert/strict';
import {guideMarketServicesTrials} from '../src/guide-market-services.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideMarketServicesTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,0,2,1,0,2]);
 assert.equal(trials.compare.run([1]).plot.caption,'書き出しを毎月使う場合の料金の比較');
 assert.deepEqual(trials.compare.run([1]).plot.rows.map(row=>row.slice(1,3)),[['12 枚','32 枚'],['18 枚','48 枚'],['20 枚','20 枚']]);
 assert.equal(trials.compare.run([0]).ok,false);
 assert.equal(trials.access.run([0]).plot.rows.length,4);
 assert.match(trials.rights.run([2]).lines[0],/改変や再配布/);
 assert.match(trials.incentives.run([1]).lines[0],/共同負担/);
 assert.match(trials.lifetime.run([0]).lines[0],/故障だけで意図は決まらず/);
 assert.match(trials.decide.run([2]).lines[0],/誰が費用を負担/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-market-services';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-48')?.available.includes(id)??false;
 assert.equal(visible(["guide-training-sources","guide-cross-border-rights"]),false);
 assert.equal(visible(["guide-training-sources","guide-cross-border-rights","guide-reading-controls"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideMarketServicesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
