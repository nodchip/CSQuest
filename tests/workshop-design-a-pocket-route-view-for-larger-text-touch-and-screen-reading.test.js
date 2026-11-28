import test from 'node:test';
import assert from 'node:assert/strict';
import {makeAccessiblePocketRoute} from '../src/workshop-design-a-pocket-route-view-for-larger-text-touch-and-screen-reading.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=makeAccessiblePocketRoute;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["押せる範囲と隣との間隔","港名と操作が折り返せて読める","港名、操作の名前、選択中の状態が分かる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["入力方法を変えて対象を特定して押せる","選ばれた港と時刻を文字や音で確認できる","訂正の操作を見つけやり直せる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-design-a-pocket-route-view-for-larger-text-touch-and-screen-reading';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-separate-known-tones-from-a-sampled-signal-with-fourier-analysis"]),false);
 assert.equal(visible(["workshop-design-a-mobile-location-data-lifecycle-with-a-manual-route"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(makeAccessiblePocketRoute).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
