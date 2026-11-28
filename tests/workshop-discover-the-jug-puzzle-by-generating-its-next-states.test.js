import test from 'node:test';
import assert from 'node:assert/strict';
import {jugPuzzleStateSpaceCases} from '../src/workshop-discover-the-jug-puzzle-by-generating-its-next-states.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=jugPuzzleStateSpaceCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.state.run([trials.state.answer].flat()).plot.rows.map(r=>r[1]),["(8, 0, 0)","(4, 4, 0)","三つの量の合計は8、各容器の容量を越えない","容器を選び、一方が空か、もう一方が満杯になるまで注ぐ"]);
 assert.deepEqual(trials.operators.run([trials.operators.answer].flat()).plot.rows.map(r=>r[2]),["(3, 5, 0)","(5, 0, 3)","変わらないので候補から外す"]);
 assert.deepEqual(trials.graph.run([trials.graph.answer].flat()).plot.rows.map(r=>r[1]),["状態を頂点、注げる操作を辺として、同じ状態は一つに扱う","どの道筋で来たかに従い、同じ状態も違う枝に現れ得る","同じ状態から先を何度も広げないように記録"]);
 assert.deepEqual(trials.change.run([trials.change.answer].flat()).plot.rows.map(r=>r[1]),["目の前にある三つの量","故障した注ぎ口を使う操作を除く","対応する操作がまだ使えるか調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-discover-the-jug-puzzle-by-generating-its-next-states';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='find-a-solution-in-a-space-of-possibilities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-ask-what-it-means-for-the-letter-room-to-understand"]),false);
 assert.equal(visible(["workshop-arrange-the-archive-of-ideas-about-intelligent-machines"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(jugPuzzleStateSpaceCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
