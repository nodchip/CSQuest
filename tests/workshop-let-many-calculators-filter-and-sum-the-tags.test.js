import test from 'node:test';
import assert from 'node:assert/strict';
import {parallelSelectionAndSum} from '../src/workshop-let-many-calculators-filter-and-sum-the-tags.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=parallelSelectionAndSum;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0]);
 assert.deepEqual(trials.scalar.run([trials.scalar.answer].flat()).plot.rows.map(r=>r[1]),["−2、1、4、7、8","4、7、8","8、14、16"]);
 assert.deepEqual(trials.lanes.run([trials.lanes.answer].flat()).plot.rows.map(r=>r[2]),["0","8","14","0"]);
 assert.deepEqual(trials.reduce.run([trials.reduce.answer].flat()).plot.rows.map(r=>r[1]),["138","140","22","300"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-let-many-calculators-filter-and-sum-the-tags';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='split-and-coordinate-work-in-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-both-ledgers-correct-when-a-room-closes"]),false);
 assert.equal(visible(["workshop-count-many-signals-with-fewer-shared-updates"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(parallelSelectionAndSum).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
