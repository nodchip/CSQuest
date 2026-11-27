import test from 'node:test';
import assert from 'node:assert/strict';
import {valleySpatialShelvesTrials} from '../src/valley-spatial-shelves.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleySpatialShelvesTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,0,2,1]);
 assert.deepEqual(trials.nearby.run([0]).plot.rows.map(row=>row.slice(2)),[['候補','内（500m）'],['候補','外（約566m）'],['範囲外','外（約600m）'],['候補','内（499m）']]);
 assert.deepEqual(trials.boundary.run([2]).plot.rows.map(row=>row.slice(2)),[['含む','含む'],['含まない','含む'],['含まない','含まない']]);
 assert.match(trials.format.run([0]).lines[0],/角度/);
 assert.match(trials.index.run([1]).lines[0],/索引の効果は変わります/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-spatial-shelves';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='spatial-shelves')?.available.includes(id)??false;
 assert.equal(visible(["valley-timed-prices"]),false);
 assert.equal(visible(["valley-timed-prices","valley-materialized-counts"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleySpatialShelvesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
