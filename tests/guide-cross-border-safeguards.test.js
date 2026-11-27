import test from 'node:test';
import assert from 'node:assert/strict';
import {guideCrossBorderSafeguardsTrials} from '../src/guide-cross-border-safeguards.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideCrossBorderSafeguardsTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,0,2,1,0]);
 assert.equal(trials.territory.run([1]).plot.rows.length,4);
 assert.equal(trials.territory.run([0]).ok,false);
 assert.match(trials.territory.run([1]).lines[0],/第3条1項.*第3条2項/);
 assert.match(trials.examples.run([2]).lines[0],/支払を求める場合だけ/);
 assert.match(trials.transfers.run([2]).lines[0],/十分性認定/);
 assert.equal(trials.transfers.run([0]).ok,false);
 assert.match(trials.cooperation.run([1]).lines[0],/ブダペスト条約/);
 assert.equal(trials.action.run([0]).plot.rows.length,3);
 assert.match(trials.action.run([0]).lines[0],/通知、保全、移転、捜査/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-cross-border-safeguards';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-66')?.available.includes(id)??false;
 assert.equal(visible(["guide-access-law","guide-workplace-safeguards"]),false);
 assert.equal(visible(["guide-access-law","guide-workplace-safeguards","guide-release-safeguards"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(guideCrossBorderSafeguardsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
