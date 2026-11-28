import test from 'node:test';
import assert from 'node:assert/strict';
import {contextForBridgeReportsCases} from '../src/workshop-check-when-and-where-the-bridge-report-was-made.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=contextForBridgeReportsCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.reports.run([trials.reports.answer].flat()).plot.rows.map(r=>r[3]),["通れる","通行止め","向かう人はまだ川橋の手前"]);
 assert.deepEqual(trials.uncertain.run([trials.uncertain.answer].flat()).plot.rows.map(r=>r[1]),["通れると決めつけず、係に確認を頼む","必要なら本人に目印を確かめ、位置の精度に合わせて案内","確認がとれるまで通行の確かな迂回路を示せる"]);
 assert.deepEqual(trials.minimum.run([trials.minimum.answer].flat()).plot.rows.map(r=>r[1]),["現在の案内を選ぶ","古い道の記録に頼らず条件を確かめる","今いる区画から迂回を選ぶだけなら使わない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-when-and-where-the-bridge-report-was-made';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-algorithms-for-the-people-who-use-them')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-the-votes-without-revealing-an-individual-answer"]),false);
 assert.equal(visible(["workshop-compare-the-energy-of-two-ways-to-sort-the-same-parcels"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(contextForBridgeReportsCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
