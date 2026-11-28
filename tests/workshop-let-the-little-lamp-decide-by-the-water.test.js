import test from 'node:test';
import assert from 'node:assert/strict';
import {littleLampByTheWater} from '../src/workshop-let-the-little-lamp-decide-by-the-water.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=littleLampByTheWater;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.senses.run([trials.senses.answer].flat()).plot.rows.map(r=>r[2]),["高さと観測した時刻","進めるかを示す命令","模型の案内灯"]);
 assert.deepEqual(trials.threshold.run([trials.threshold.answer].flat()).plot.rows.map(r=>r[5]),["消灯"]);
 assert.deepEqual(trials.deadline.run([trials.deadline.answer].flat()).plot.rows.map(r=>r[2]),["12 ms","60 ms","案内は12 ms"]);
 assert.deepEqual(trials.fault.run([trials.fault.answer].flat()).plot.rows.map(r=>r[2]),["点灯","消灯","消灯","点灯"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-let-the-little-lamp-decide-by-the-water';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='divide-the-workshops-orders-among-different-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-each-number-through-the-multiply-grid"]),false);
 assert.equal(visible(["workshop-collect-the-reports-at-the-relay"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(littleLampByTheWater).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
