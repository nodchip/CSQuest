import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reportingRuleControls} from '../src/workshop-turn-incident-reporting-rules-into-controls-and-check-missing-evidence.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reportingRuleControls;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["対象に当たるデータか、人数・発見時刻・保護措置を確認する","所定の報告先と担当、作成に必要な項目を定める","該当時に本人へ届く連絡方法と担当を定める"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["日本の個人情報取扱事業者に当たる私営窓口","本人1,500人。保護措置による例外はない","期限内の報告と本人への通知が必要な設定。委任先の例外もない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-turn-incident-reporting-rules-into-controls-and-check-missing-evidence';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-society')?.available.includes(id)??false;
 assert.equal(visible(["workshop-collect-only-the-contact-data-needed-for-a-ferry-cancellation"]),false);
 assert.equal(visible(["workshop-count-the-people-affected-by-a-harbor-outage-without-double-counting"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reportingRuleControls).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-turn-incident-reporting-rules-into-controls-and-check-missing-evidence";
 const trials=[[[["run"],"誰の控えか分からない"],[["notes:partial","run"],"人数は調査中"],[["notes:known","run"],"分かった範囲を届け"],[["purpose:people","run"],"控えに名があった人"]],[[["run"],"評議会への知らせ まだ届いていない"],[["deliver:council","run"],"控えに名がある人にはまだ届いていない"],[["deliver:both","run"],"本人向けの知らせも届いた"]]];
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
