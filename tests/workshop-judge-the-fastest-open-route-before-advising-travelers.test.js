import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateRealRouteObjectives} from '../src/workshop-judge-the-fastest-open-route-before-advising-travelers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=evaluateRealRouteObjectives;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.route.run([trials.route.answer].flat()).plot.rows.map(r=>r[2]),["16刻み","6刻み","到着時刻を短くする"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["最短コスト141","最短コスト137","最短コスト126"]);
 assert.deepEqual(trials.speed.run([trials.speed.answer].flat()).plot.rows.map(r=>r[2]),["619","149,331","未測定"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-judge-the-fastest-open-route-before-advising-travelers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reuse-a-workbench-instead-of-setting-it-up-for-each-order"]),false);
 assert.equal(visible(["workshop-find-why-the-guild-ledger-stops-answering"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(evaluateRealRouteObjectives).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
