import test from 'node:test';
import assert from 'node:assert/strict';
import {historicalDesignBiasEvidence} from '../src/workshop-trace-historical-exclusion-to-choices-in-data-and-media-design.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=historicalDesignBiasEvidence;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["2012年に米国の字幕を巡る事件の同意判決で、配信の字幕提供と用意する手順が定められた","2019年の研究は医療費を健康上の必要の代理にした一例で、人種間の差を報告した","2018年の研究が３製品で、肌の色と性別を組み合わせた群で異なる誤りを報告した"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["字幕などの代替を設計段階から同じ品質で用意する","利用者の必要と、データから測れる量が合うか比較する","全体の平均のほか、参加できた人と複数の条件を分ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-historical-exclusion-to-choices-in-data-and-media-design';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accessibility')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-rights-settings-and-participation-across-villages"]),false);
 assert.equal(visible(["workshop-plan-user-research-and-co-design-a-gate-grip"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(historicalDesignBiasEvidence).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
