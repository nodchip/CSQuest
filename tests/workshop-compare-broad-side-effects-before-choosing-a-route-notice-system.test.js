import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateBroaderRouteSystemEffects} from '../src/workshop-compare-broad-side-effects-before-choosing-a-route-notice-system.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=evaluateBroaderRouteSystemEffects;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["到達するが、紙を替えに行く人が必要","電力に加え、印刷と交換の負荷がある","紙で位置を記録せず閲覧可。古い掲示は連絡先で訂正"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["職員の訪問と廃材を一月計測する","見え方と共有先を異なる場所で試す","目的と記録を見直し、本人が選べるか確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-broad-side-effects-before-choosing-a-route-notice-system';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-evaluation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-whom-a-signup-design-excludes-and-what-people-consented-to"]),false);
 assert.equal(visible(["workshop-test-who-can-view-shared-kiosk-information-after-a-visit"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(evaluateBroaderRouteSystemEffects).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
