import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopAdversarialShapes} from '../src/workshop-train-a-shape-generator-and-check-its-variety.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopAdversarialShapes;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.roles.run([trials.roles.answer].flat()).plot.rows.map(r=>r[2]),["本物に似た新しい幾何学模様を作る","どちらから来たかを判断する"]);
 assert.deepEqual(trials.collapse.run([trials.collapse.answer].flat()).plot.rows.map(r=>r[2]),["三角や四角が出ない","一部の輪郭はまだ粗い"]);
 assert.deepEqual(trials.robust.run([trials.robust.answer].flat()).plot.rows.map(r=>r[2]),["通常の例","意味を保つ難しい例","学習には使わず評価する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-train-a-shape-generator-and-check-its-variety';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-a-frozen-neural-tangent-with-a-changing-training-path"]),false);
 assert.equal(visible(["workshop-compress-two-values-and-see-what-an-autoencoder-cannot-reconstruct"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopAdversarialShapes).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
