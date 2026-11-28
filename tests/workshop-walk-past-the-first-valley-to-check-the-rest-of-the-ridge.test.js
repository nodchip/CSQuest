import test from 'node:test';
import assert from 'node:assert/strict';
import {ridgeLocalSearchCases} from '../src/workshop-walk-past-the-first-valley-to-check-the-rest-of-the-ridge.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ridgeLocalSearchCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.valley.run([trials.valley.answer].flat()).plot.rows.map(r=>r[2]),["B","A、C","B、D","C"]);
 assert.deepEqual(trials.topology.run([trials.topology.answer].flat()).plot.rows.map(r=>r[3]),[3,-1,1]);
 assert.deepEqual(trials.tabu.run([trials.tabu.answer].flat()).plot.rows.map(r=>r[1]),["必要なら負担が2から3になるCへ進む","一手前のBへの戻りを一手だけ禁止し、Dの候補も見る","更新する場合だけ禁止を解く特例を使える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-walk-past-the-first-valley-to-check-the-rest-of-the-ridge';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='find-a-solution-in-a-space-of-possibilities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-distance-estimate-that-will-not-hide-a-cheaper-path"]),false);
 assert.equal(visible(["workshop-keep-two-route-candidates-until-the-searches-meet"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(ridgeLocalSearchCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
