import test from 'node:test';
import assert from 'node:assert/strict';
import {boundedStorageAndCheckedArithmetic} from '../src/workshop-use-bounded-storage-and-checked-arithmetic-in-a-collection.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=boundedStorageAndCheckedArithmetic;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["長さと指した場所が使える範囲にある","足した結果を保てることを更新前に確かめる","使用できる数を示し、元の記録は保つ"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["期待どおり保存できる","上限ちょうどで、決めた範囲だけ使う","受付を行わず、記録や次の処理を壊さない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-use-bounded-storage-and-checked-arithmetic-in-a-collection';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-construction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-substitute-workshop-components-and-compare-three-integration-orders"]),false);
 assert.equal(visible(["workshop-order-dependent-build-work-around-a-useful-milestone-and-risk-check"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(boundedStorageAndCheckedArithmetic).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
