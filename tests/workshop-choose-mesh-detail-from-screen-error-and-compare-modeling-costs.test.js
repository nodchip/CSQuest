import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopModelDetailTradeoffs} from '../src/workshop-choose-mesh-detail-from-screen-error-and-compare-modeling-costs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopModelDetailTradeoffs;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.distance.run([trials.distance.answer].flat()).plot.rows.map(r=>r[2]),["5画素","0.7画素"]);
 assert.deepEqual(trials.count.run([trials.count.answer].flat()).plot.rows.map(r=>r[2]),["32³＝32,768値","2×32²＝2,048面"]);
 assert.deepEqual(trials.choice.run([trials.choice.answer].flat()).plot.rows.map(r=>r[2]),["境界を描きやすい。内部の値はモデルにない","内部まで扱えるが、多く保存し、解像度で境界が変わる","小さく保存できることがある。表示前に生成の時間がかかる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-mesh-detail-from-screen-error-and-compare-modeling-costs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-modeling')?.available.includes(id)??false;
 assert.equal(visible(["workshop-classify-points-by-signed-distance-and-combine-solid-shapes"]),false);
 assert.equal(visible(["workshop-grow-a-finite-fractal-and-restore-branch-positions-in-an-l-system"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopModelDetailTradeoffs).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
