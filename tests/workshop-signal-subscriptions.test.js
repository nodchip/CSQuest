import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSignalSubscriptionsTrials} from '../src/workshop-signal-subscriptions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSignalSubscriptionsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.wiring.run([0]).plot.rows.map(r=>r[1]),['fromEvent','map','filter','scan']);
 assert.deepEqual(trials.values.run([2]).plot.rows.map(r=>r[2]),['2','—','—','3','—']);
 assert.deepEqual(trials.lifecycle.run([1]).plot.rows.map(r=>r[2]),['2 → 3','3','1 → 5']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-signal-subscriptions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='event-signals')?.available.includes(id)??false;
 assert.equal(visible(["workshop-two-news-sources"]),false);
 assert.equal(visible(["workshop-cistern-views"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSignalSubscriptionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
