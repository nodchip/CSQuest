import test from 'node:test';
import assert from 'node:assert/strict';
import {emblemOperationOrder} from '../src/workshop-clean-a-speck-or-fill-a-hole-by-changing-the-order-of-binary-filters.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=emblemOperationOrder;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.order.run([trials.order.answer].flat()).plot.rows.map(r=>r[2]),["紋章の中心を残す","小さな紋章を残す"]);
 assert.deepEqual(trials.structure.run([trials.structure.answer].flat()).plot.rows.map(r=>r[2]),["全部が1","全部が1","途中の結果も同じ画像範囲"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-clean-a-speck-or-fill-a-hole-by-changing-the-order-of-binary-filters';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-image')?.available.includes(id)??false;
 assert.equal(visible(["workshop-clarify-what-a-visitor-means-and-check-the-whole-dialogue-result"]),false);
 assert.equal(visible(["workshop-label-the-patches-of-a-cloth-and-measure-their-shapes"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(emblemOperationOrder).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
