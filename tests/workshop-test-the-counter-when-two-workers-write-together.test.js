import test from 'node:test';
import assert from 'node:assert/strict';
import {parallelCounterTraceRepair} from '../src/workshop-test-the-counter-when-two-workers-write-together.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=parallelCounterTraceRepair;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.replay.run([trials.replay.answer].flat()).plot.rows.map(r=>r[3]),["2","1"]);
 assert.deepEqual(trials.race.run([trials.race.answer].flat()).plot.rows.map(r=>r[2]),["いいえ","はい","はい"]);
 assert.deepEqual(trials.fix.run([trials.fix.answer].flat()).plot.rows.map(r=>r[1]),["書く前に値を変えられるか","二人が同じ古い値を使わないか","同じ失敗の順が繰り返されていないか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-test-the-counter-when-two-workers-write-together';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-end-the-other-calculations-after-a-number-error"]),false);
 assert.equal(visible(["workshop-test-whether-every-waiting-visitor-can-enter"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(parallelCounterTraceRepair).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
