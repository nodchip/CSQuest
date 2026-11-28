import test from 'node:test';
import assert from 'node:assert/strict';
import {adjacencyRepresentations} from '../src/workshop-read-the-same-routes-from-a-list-and-a-grid.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=adjacencyRepresentations;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.direction.run([trials.direction.answer].flat()).plot.rows.map(r=>r[2]),["0","2","5","道なし"]);
 assert.deepEqual(trials.persist.run([trials.persist.answer].flat()).plot.rows.map(r=>r[2]),["空の並び","四欄とも無し"]);
 assert.deepEqual(trials.cost.run([trials.cost.answer].flat()).plot.rows.map(r=>r[2]),["ある地点から出る道をたどる","二地点の間に辺があるか、一欄を調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-same-routes-from-a-list-and-a-grid';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-unhook-a-card-without-breaking-its-neighbors"]),false);
 assert.equal(visible(["workshop-keep-finding-keys-after-two-records-choose-the-same-slot"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(adjacencyRepresentations).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
