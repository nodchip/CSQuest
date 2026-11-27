import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyFurtherNormalFormsTrials} from '../src/valley-further-normal-forms.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyFurtherNormalFormsTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,0,2,0]);
 assert.deepEqual(trials.independent.run([1]).plot.rows.map(row=>row.slice(1)),[[4,4,0],[2,4,2]]);
 assert.deepEqual(trials.fifth.run([2]).plot.rows.map(row=>row.slice(1)),[[4,5,1],[4,5,1],[4,5,1],[4,4,0]]);
 assert.deepEqual(trials.evidence.run([0]).plot.rows.map(row=>row.slice(1)),[[4,4],[7,8]]);
 assert.match(trials.fourth.run([0]).lines[0],/スーパーキー/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-further-normal-forms';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='normal-forms-review')?.available.includes(id)??false;
 assert.equal(visible([]),false);
 assert.equal(visible(["valley-spatial-shelves"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyFurtherNormalFormsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
