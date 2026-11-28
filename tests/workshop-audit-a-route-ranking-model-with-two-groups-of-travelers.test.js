import test from 'node:test';
import assert from 'node:assert/strict';
import {auditRouteRankingImpact} from '../src/workshop-audit-a-route-ranking-model-with-two-groups-of-travelers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=auditRouteRankingImpact;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["5","6","合計11件の誤り"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["自動案内になった場合に通れないと誤判定して困る人","誤りの報告、修正、別情報での案内","変更後の試験、合格の目安、運用後の再確認"]);
 assert.deepEqual(trials.retake.run([trials.retake.answer].flat()).plot.rows.map(r=>r[1]),["誤案内で、荷の大きい人が暗い道へ行く可能性","旅人を追跡しなくても、門の状況と場面別の誤りを確認できる","水晶が止まったときの紙の案内と、新旧の道具の維持が必要"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-audit-a-route-ranking-model-with-two-groups-of-travelers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accountability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-who-can-use-the-guilds-new-trail-map"]),false);
 assert.equal(visible(["workshop-keep-a-library-token-useful-without-publishing-reader-records"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(auditRouteRankingImpact).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
