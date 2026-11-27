import test from 'node:test';
import assert from 'node:assert/strict';
import {guidePrivacyContextTrials} from '../src/guide-privacy-context.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('三つの理由、二地区の希望、二種類の法文書を区別する',()=>{
 assert.equal(guidePrivacyContextTrials.meanings.run([1,2,0]).ok,true);
 assert.equal(guidePrivacyContextTrials.meanings.run([0,2,1]).ok,false);
 assert.equal(guidePrivacyContextTrials.cultures.run([1]).ok,false);
 assert.deepEqual(guidePrivacyContextTrials.charter.run([2]).plot.rows.map(row=>row[0]),[
  'EU 基本権憲章 7 条','EU 基本権憲章 8 条','自由権規約 17 条','自由権規約 21 条',
 ]);
 assert.equal(guidePrivacyContextTrials.assembly.run([0]).ok,true);
 assert.equal(guidePrivacyContextTrials.assembly.run([1]).ok,false);
});

test('通過記録と伝言の後に開き、六場面の判断を照合する',()=>{
 const id='guide-privacy-context';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['guide-travel-data']),false);
 assert.equal(visible(['guide-travel-data','guide-private-reports']),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guidePrivacyContextTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[1,0,2],[1,1,2]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});
