import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyParcelIndexesTrials} from '../src/valley-parcel-indexes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyParcelIndexesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1,0]);
 assert.deepEqual(trials.tree.run([1]).plot.rows.map(r=>r[2]),['20','20・30・40・50','30']);
 assert.deepEqual(trials.skips.run([0]).plot.rows[1],['5以上',1,'C・D・E・F','D・F']);
 assert.deepEqual(trials.upkeep.run([2]).plot.rows.map(r=>r[2]),['F','B・F']);
 assert.deepEqual(trials.bloom.run([1]).plot.rows.map(r=>r.slice(2)),[['あるかもしれない','登録あり'],['あるかもしれない','登録なし'],['ない','登録なし']]);
 assert.deepEqual(trials.inverted.run([0]).plot.rows.map(r=>r[2]),['1100','1010','1000','1110']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-parcel-indexes';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='nested-indexes')?.available.includes(id)??false;
 assert.equal(visible(["valley-scroll-meaning"]),false);
 assert.equal(visible(["valley-scroll-meaning","valley-array-and-lists"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(valleyParcelIndexesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
