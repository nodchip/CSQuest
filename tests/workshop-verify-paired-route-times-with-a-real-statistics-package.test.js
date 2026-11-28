import test from 'node:test';
import assert from 'node:assert/strict';
import {pairedRouteTimeStatistics} from '../src/workshop-verify-paired-route-times-with-a-real-statistics-package.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=pairedRouteTimeStatistics;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["34","44","37","46","46","36"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["5.167秒","4.795 ／ 5","0.00491 ／ 2.397〜7.937秒"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-verify-paired-route-times-with-a-real-statistics-package';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-evaluation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-test-who-can-view-shared-kiosk-information-after-a-visit"]),false);
 assert.equal(visible(["workshop-compare-broad-side-effects-before-choosing-a-route-notice-system"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(pairedRouteTimeStatistics).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
