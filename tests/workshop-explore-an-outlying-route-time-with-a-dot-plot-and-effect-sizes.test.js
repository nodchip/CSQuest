import test from 'node:test';
import assert from 'node:assert/strict';
import {routeTimeDotPlotAndEffectSizes} from '../src/workshop-explore-an-outlying-route-time-with-a-dot-plot-and-effect-sizes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=routeTimeDotPlotAndEffectSizes;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[3]),["1.957","0.105"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["範囲をそろえ、単位、０の位置と方向を明記","平均差は秒、dz は平均差を差の標本標準偏差で割った値","含めた場合と、別の条件の場合を明示して比較"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-explore-an-outlying-route-time-with-a-dot-plot-and-effect-sizes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-evaluation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-broad-side-effects-before-choosing-a-route-notice-system"]),false);
 assert.equal(visible(["workshop-verify-paired-route-times-with-a-real-statistics-package"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(routeTimeDotPlotAndEffectSizes).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
