import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopNavigationChoices} from '../src/workshop-choose-between-reflex-shortest-route-and-expected-travel-cost.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopNavigationChoices;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["箱を見たところで止まり、迂回は選ばない","近道 1 歩を選ぶ","遠回り 3 を選ぶ（近道の平均は 5）"]);
 assert.deepEqual(trials.risk.run([trials.risk.answer].flat()).plot.rows.map(r=>r[2]),["8、確率 1/2","0"]);
 assert.deepEqual(trials.change.run([trials.change.answer].flat()).plot.rows.map(r=>r[2]),["3、通れる","地図が更新されていない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-between-reflex-shortest-route-and-expected-travel-cost';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-tell-measurement-noise-from-a-slip-before-moving"]),false);
 assert.equal(visible(["workshop-update-a-map-and-position-together-when-landmarks-are-uncertain"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopNavigationChoices).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
