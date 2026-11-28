import test from 'node:test';
import assert from 'node:assert/strict';
import {closeAfterAllTasks} from '../src/workshop-close-only-after-the-last-bench-has-finished.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=closeAfterAllTasks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.join.run([trials.join.answer].flat()).plot.rows.map(r=>r[2]),["確定","確定","確定"]);
 assert.deepEqual(trials.failure.run([trials.failure.answer].flat()).plot.rows.map(r=>r[2]),["戻した","片づけ済み","調査中"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[1]),["各人が区切りを通過した","すべての仕事が終了し、必要な片づけも済んだ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-close-only-after-the-last-bench-has-finished';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-decide-when-to-wait-and-when-to-retry-an-update"]),false);
 assert.equal(visible(["workshop-keep-the-warehouse-map-after-the-leader-stops"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(closeAfterAllTasks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
