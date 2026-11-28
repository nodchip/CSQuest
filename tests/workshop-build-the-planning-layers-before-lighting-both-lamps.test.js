import test from 'node:test';
import assert from 'node:assert/strict';
import {lampPlanningGraphCases} from '../src/workshop-build-the-planning-layers-before-lighting-both-lamps.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=lampPlanningGraphCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[2]),["AとBはまだ点灯していない","充電済みが前提。点灯し、放電済みになり、充電済みは消える","使わず充電済みを次へ残す候補"]);
 assert.deepEqual(trials.mutex.run([trials.mutex.answer].flat()).plot.rows.map(r=>r[2]),["一方が、もう一方の前提である充電済みを消す","それぞれ候補に現れても、それを作る行動が互いに排他的","充電済みを維持する動作とAを点灯する動作が同時にできない"]);
 assert.deepEqual(trials.extract.run([trials.extract.answer].flat()).plot.rows.map(r=>r[2]),["放電済みになり、Aの灯りは以後維持できる","充電済みとA点灯済みが同時に成立","二つの目標を同じ段で支えられる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-the-planning-layers-before-lighting-both-lamps';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-a-plan-and-adjust-it-in-use')?.available.includes(id)??false;
 assert.equal(visible(["workshop-describe-the-key-door-and-lamp-so-a-planner-can-order-them"]),false);
 assert.equal(visible(["workshop-protect-the-cleared-path-without-ordering-every-job"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(lampPlanningGraphCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
