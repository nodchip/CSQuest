import test from 'node:test';
import assert from 'node:assert/strict';
import {clinicSupplyRoutingCases} from '../src/workshop-dispatch-a-supply-cart-using-times-and-open-roads.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=clinicSupplyRoutingCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.route.run([trials.route.answer].flat()).plot.rows.map(r=>r[2]),[9,5,7]);
 assert.deepEqual(trials.records.run([trials.records.answer].flat()).plot.rows.map(r=>r[1]),["行き先と移動時間を持つ隣接リスト","見つかった時間が短いものから出す優先度付きキュー","移動時間はすべて0以上、通行止めの道は候補から除く"]);
 assert.deepEqual(trials.report.run([trials.report.answer].flat()).plot.rows.map(r=>r[2]),["通れる","通れる","途中の道が閉じた"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-dispatch-a-supply-cart-using-times-and-open-roads';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-algorithms-for-the-people-who-use-them')?.available.includes(id)??false;
 assert.equal(visible(["workshop-rename-the-tied-mark-before-substituting"]),false);
 assert.equal(visible(["workshop-step-through-the-counting-stones-until-a-rule-returns"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(clinicSupplyRoutingCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
