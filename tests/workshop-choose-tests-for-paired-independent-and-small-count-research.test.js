import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseAmongThreeStatisticalTests} from '../src/workshop-choose-tests-for-paired-independent-and-small-count-research.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=chooseAmongThreeStatisticalTests;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["秒の平均差","秒の平均の差","小さい2×2表で偏りを比べる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["同じ人ごとの差、組同士の独立性","独立の観測、群の分散を同じと仮定しない","独立の区分、2×2表の条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-tests-for-paired-independent-and-small-count-research';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-evaluation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-verify-paired-route-times-with-a-real-statistics-package"]),false);
 assert.equal(visible(["workshop-explore-an-outlying-route-time-with-a-dot-plot-and-effect-sizes"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(chooseAmongThreeStatisticalTests).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
