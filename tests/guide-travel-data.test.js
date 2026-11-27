import test from 'node:test';
import assert from 'node:assert/strict';
import {guidePassRecords,guideTravelDataTrials} from '../src/guide-travel-data.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('継続する番号の記録と地点別の通過回数を区別する',()=>{
 assert.deepEqual(guidePassRecords('linked').filter(row=>row[2]==='R7'),[['川の門','06:10','R7'],['渡し場','07:30','R7']]);
 assert.deepEqual(guidePassRecords('counts'),[['川の門',2],['丘の門',1],['渡し場',1]]);
 assert.throws(()=>guidePassRecords('unknown'),RangeError);
 assert.equal(guideTravelDataTrials.link.run([2]).ok,false);
 assert.equal(guideTravelDataTrials.reduce.run([0]).ok,true);
});

test('資料と引き継ぎを揃えてから開き、六つの場面で判定を照合する',()=>{
 const id='guide-travel-data';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['guide-technical-manual']),false);
 assert.equal(visible(['guide-technical-manual','guide-relay-team']),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideTravelDataTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[2,0,3,1],[2,0,1,3],[2,0,3,0]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});
