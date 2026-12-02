import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {harborWebRequirements} from '../src/workshop-turn-online-and-offline-traveler-needs-into-testable-web-requirements.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=harborWebRequirements;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["指定した端末と回線で、当日の時刻と最終更新を表示","確認済みの写しがある場合は時点を明示し、現在の時刻は未確認と伝える","本人でない場合は拒否し、目の前の受付番号と保存結果は別に確かめる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["Tabで予定を探して操作する","試す速度や失敗状態を決めて、案内と控えを表示する","画面と保存の両方で、他の人に余分な情報が出ないか確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-turn-online-and-offline-traveler-needs-into-testable-web-requirements';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-review-a-web-notice-for-text-contrast-keyboard-focus-and-control-names"]),false);
 assert.equal(visible(["workshop-keep-public-schedules-separate-from-private-web-booking-records"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(harborWebRequirements).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-turn-online-and-offline-traveler-needs-into-testable-web-requirements";
 const trials=[[[["open","run"],"案内 今朝の時刻 09:10"],[["cut","open","run"],"案内 昨日の写し 08:50、今の時刻は未確認"],[["empty","open","run"],"案内 控えがなく、今の時刻は未確認"]],[[["present","run"],"予約の案内 この旅人には見せられない"],[["change","run"],"台帳 朝の便のまま"],[["owner","change","run"],"台帳 昼の便に変更した"]]];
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
