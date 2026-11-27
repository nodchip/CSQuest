import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReusedRecordsTrials} from '../src/workshop-reused-records.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReusedRecordsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.copy.run([1]).plot.rows[2],['4','8','2']);
 assert.deepEqual(trials.reuse.run([0]).plot.rows.map(r=>r.slice(1)),[['5','15','30','0'],['5','6','6','6']]);
 const rows=trials.pruned.run([2]).plot.rows;
 assert.equal(rows[0][3],rows[1][3]);
 assert.equal(rows[0][1],'14');
 assert.ok(Number(rows[1][1])<Number(rows[0][1]));
 assert.equal(rows[1][3],'1 + 3 + 1、1 + 1 + 2、1 + 1 + 1');
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reused-records';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='logic-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-copper-route"]),false);
 assert.equal(visible(["workshop-stamped-routes"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopReusedRecordsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
