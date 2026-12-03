import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {threeWayMergeForGateReports} from '../src/workshop-merge-two-gate-reports-and-verify-the-common-base.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=threeWayMergeForGateReports;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["西門は開いている","日没に開ける予定","点検の後も閉鎖中"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["西門閉鎖。再び開く時刻は点検待ち","二つを親に持ち、確かめた現在の案内がある","未解決のファイルなし。記録の内容と状態を検査"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-merge-two-gate-reports-and-verify-the-common-base';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-teamwork')?.available.includes(id)??false;
 assert.equal(visible(["workshop-switch-driver-and-reviewer-roles-during-pair-or-swarm-work"]),false);
 assert.equal(visible(["workshop-review-a-reservation-change-with-an-inventory-boundary-test"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(threeWayMergeForGateReports).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-merge-two-gate-reports-and-verify-the-common-base";
 const trials=[[[["run"],"日暮れに開く予定"],[["right:inspect","run"],"照合が必要"]],[[["records:both","run"],"日暮れに開くと思って西門へ来る"],[["gate:confirm","records:one","run"],"どちらの控えから札を直したか分からない"],[["records:both","run"],"二人の控えと、掲示した札が残った"]]];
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
