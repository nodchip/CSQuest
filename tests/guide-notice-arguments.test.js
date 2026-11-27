import test from 'node:test';
import assert from 'node:assert/strict';
import {guideArgumentTrials} from '../src/guide-notice-arguments.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

test('事実・判断の基準・結論を順に並べ、観察の表から因果を決めない',()=>{
 assert.equal(guideArgumentTrials.premises.run([1,3,0]).ok,true);
 assert.equal(guideArgumentTrials.premises.run([3,1,0]).ok,false);
 assert.equal(guideArgumentTrials.revise.run([2,3,0]).ok,false);
 assert.deepEqual(guideArgumentTrials.sample.run([2]).plot.rows,[['昼',10,8],['夜',10,2]]);
 assert.deepEqual(guideArgumentTrials.cause.run([1]).plot.rows,[['初日','従来',1,'12 分'],['二日目','新しい',2,'6 分']]);
 assert.equal(guideArgumentTrials.cause.run([0]).ok,false);
});

test('調査の依頼のあとに入り、七場面で試行と進行の判定が一致する',()=>{
 const id='guide-notice-arguments';
 const available=done=>lateRegionQuestGroups('guide',done,false).find(group=>group.id==='local-12').available.includes(id);
 assert.equal(available([]),false);
 assert.equal(available(['guide-study-plan']),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideArgumentTrials).forEach((trial,stage)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  assert.equal(checkNewEntrance(id,stage,answer),true);
  const choices=[[],[0],[1],[2],[3],[0,1,3],[3,1,0],[1,2,0],[1,3,0],[1,1,0]];
  for(const selection of choices)assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 });
});
