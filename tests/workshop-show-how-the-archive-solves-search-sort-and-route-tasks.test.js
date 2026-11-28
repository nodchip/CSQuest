import test from 'node:test';
import assert from 'node:assert/strict';
import {algorithmStepReview} from '../src/workshop-show-how-the-archive-solves-search-sort-and-route-tasks.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=algorithmStepReview;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.search.run([trials.search.answer].flat()).plot.rows.map(r=>r[2]),["一つずつ値を確かめる","真ん中の値と比べ、候補を半分に減らす","訪れる順を決める"]);
 assert.deepEqual(trials.sort.run([trials.sort.answer].flat()).plot.rows.map(r=>r[1]),["すでに並べた範囲へ次の札を入れる","それぞれ並べてから、両方の先頭を比べてまとめる","元の順を保つ必要があるか確かめる"]);
 assert.deepEqual(trials.graph.run([trials.graph.answer].flat()).plot.rows.map(r=>r[2]),["二地点をつなぐ辺","AからCまで経由すると合計3","AからCまで直接なら合計2"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-show-how-the-archive-solves-search-sort-and-route-tasks';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-a-tree-path-or-check-every-branch"]),false);
 assert.equal(visible(["workshop-choose-a-structure-and-follow-what-its-operations-change"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(algorithmStepReview).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
