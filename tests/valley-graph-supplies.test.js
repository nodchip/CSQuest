import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyGraphSuppliesTrials} from '../src/valley-graph-supplies.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyGraphSuppliesTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,[0,2,3],0,2]);
 assert.equal(trials.paths.run([3,0,2]).ok,true);
 assert.equal(trials.paths.run([0,1,2,3]).ok,false);
 assert.deepEqual(trials.paths.run([0,1,2,3]).plot.rows.map(row=>row[1]),['たどれる','たどれない','たどれる','たどれる']);
 assert.deepEqual(trials.distinct.run([0]).plot.rows,[['冬',3,'アオ、ビオ'],['夏',1,'アオ']]);
 assert.match(trials.select.run([2]).plot.rows[2][1],/関係 DB/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-graph-supplies';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='graph-supplies')?.available.includes(id)??false;
 assert.equal(visible(["valley-archive-storage"]),false);
 assert.equal(visible(["valley-archive-storage","valley-partitioned-storage"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyGraphSuppliesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
