import test from 'node:test';
import assert from 'node:assert/strict';
import {whenRequestsArrive} from '../src/workshop-start-the-right-work-when-a-request-arrives.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=whenRequestsArrive;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.start.run([trials.start.answer].flat()).plot.rows.map(r=>r[2]),["二つの点検活動を作る","依頼IDと荷物の数を渡す"]);
 assert.deepEqual(trials.limit.run([trials.limit.answer].flat()).plot.rows.map(r=>r[2]),["到着済み","到着済み","到着済み"]);
 assert.deepEqual(trials.reply.run([trials.reply.answer].flat()).plot.rows.map(r=>r[2]),["4","2","3"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-start-the-right-work-when-a-request-arrives';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='split-and-coordinate-work-in-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-the-count-to-another-workshop"]),false);
 assert.equal(visible(["workshop-prepare-the-benches-before-calling-more-workers"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(whenRequestsArrive).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
