import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {webDataResidencyAndDeletion} from '../src/workshop-trace-data-residency-access-and-deletion-through-web-service-copies.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=webDataResidencyAndDeletion;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["運用中の予約を置く地域と担当","障害時の写しやバックアップが置かれる場所","公開する情報の範囲、どこから記録へ経路があるか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["担当が使え、確定した時刻と予約が対応する","定めた条件で現用・共有の写し・検索表示の扱いも確認","保存期限・保護・復元時に期限切れを再び使わない規則を確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-data-residency-access-and-deletion-through-web-service-copies';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-turn-online-and-offline-traveler-needs-into-testable-web-requirements"]),false);
 assert.equal(visible(["workshop-estimate-hosting-capacity-bottlenecks-and-cost-for-a-ferry-rush"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(webDataResidencyAndDeletion).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-trace-data-residency-access-and-deletion-through-web-service-copies";
 const trials=[[[["local","run"],"置いてある物 港の現用台帳"],[["backup","run"],"置いてある物 山の保管庫の写し"],[["public","run"],"置いてある物 時刻だけの掲示"],[["desk","run"],"閲覧の経路 港の受付係が手元の写しを読む"]],[[["delete","run"],"手元の写し 期限切れが1件残る"],[["clean","run"],"手元の写し 期限切れなし"],[["restore","run"],"復元の返事 期限を照合していないので保留"],[["filter","restore","run"],"復元後の台帳 有効な予約だけ1件"],[["age","run"],"山の写し 保管期限を過ぎて消した"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
