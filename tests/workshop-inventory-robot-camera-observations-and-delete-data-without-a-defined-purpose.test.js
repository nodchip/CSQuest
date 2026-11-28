import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewRobotDataRetention} from '../src/workshop-inventory-robot-camera-observations-and-delete-data-without-a-defined-purpose.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reviewRobotDataRetention;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["目の前の人を検知するあいだ、端末で使う","異常の件数など、個人が分からない形を使えるか調べる","必要性と期間を定め、保存先、閲覧と削除を管理する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["利用者への案内、現在許される使い方","適用される法令、関係者、必要な根拠や手続","利用できる会社や期間を確認し、不要な情報は渡さない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-inventory-robot-camera-observations-and-delete-data-without-a-defined-purpose';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-condition-specific-robot-tests-and-interpret-a-published-bias-audit"]),false);
 assert.equal(visible(["workshop-review-clearances-stopping-margins-and-a-safe-pause-for-a-public-service-cart"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reviewRobotDataRetention).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
