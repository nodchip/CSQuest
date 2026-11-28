import test from 'node:test';
import assert from 'node:assert/strict';
import {buffersPermitsPredicates} from '../src/workshop-keep-the-incoming-work-within-two-open-slots.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=buffersPermitsPredicates;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.slots.run([trials.slots.answer].flat()).plot.rows.map(r=>r[2]),["新しい仕事を受け付ける","続くCの受付は待つ","Cが空きを確保できる"]);
 assert.deepEqual(trials.consumer.run([trials.consumer.answer].flat()).plot.rows.map(r=>r[1]),["いったん待つ","使える札があるか確認する","先着の札を取る"]);
 assert.deepEqual(trials.control.run([trials.control.answer].flat()).plot.rows.map(r=>r[1]),["使ってよい空きの数","条件が変わったかもしれないという通知","実際の札と先着の順"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-incoming-work-within-two-open-slots';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-warehouse-map-after-the-leader-stops"]),false);
 assert.equal(visible(["workshop-close-only-after-the-last-bench-has-finished"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(buffersPermitsPredicates).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
