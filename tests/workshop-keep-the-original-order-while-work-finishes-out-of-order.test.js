import test from 'node:test';
import assert from 'node:assert/strict';
import {parallelSpecAndRealTime} from '../src/workshop-keep-the-original-order-while-work-finishes-out-of-order.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=parallelSpecAndRealTime;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.overlap.run([trials.overlap.answer].flat()).plot.rows.map(r=>r[3]),["確定","1を返す","1を返す"]);
 assert.deepEqual(trials.rewrite.run([trials.rewrite.answer].flat()).plot.rows.map(r=>r[1]),["元の依頼IDで結果を照合する","終了の速さに関係なく、元の順に結果を揃える","作業の分担は自由にする"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["A、B、C（各IDは1件ずつ）","Cを待つ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-original-order-while-work-finishes-out-of-order';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-measure-waiting-and-throughput-at-a-busy-counter"]),false);
 assert.equal(visible(["workshop-compare-the-time-and-energy-of-many-calculating-benches"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(parallelSpecAndRealTime).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
