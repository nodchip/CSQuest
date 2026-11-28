import test from 'node:test';
import assert from 'node:assert/strict';
import {threeWeatherMarkovCases} from '../src/workshop-follow-three-weather-states-through-two-ferry-days.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=threeWeatherMarkovCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.steps.run([trials.steps.answer].flat()).plot.rows.map(r=>r[3]),[0,"1/4","1/2"]);
 assert.deepEqual(trials.multiply.run([trials.multiply.answer].flat()).plot.rows.map(r=>r[3]),[0,"1/8",0]);
 assert.deepEqual(trials.stationary.run([trials.stationary.answer].flat()).plot.rows.map(r=>r[2]),["分布が変わる","分布が同じ","必要なら模型の状態に記録を加える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-three-weather-states-through-two-ferry-days';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-how-to-represent-and-update-knowledge')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-shared-coin-outcomes-only-once"]),false);
 assert.equal(visible(["workshop-combine-the-bell-and-dew-using-the-fog-as-a-common-cause"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(threeWeatherMarkovCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
