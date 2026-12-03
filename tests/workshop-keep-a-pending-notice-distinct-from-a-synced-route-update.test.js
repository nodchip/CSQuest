import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {asyncRouteNoticeSynchronization} from '../src/workshop-keep-a-pending-notice-distinct-from-a-synced-route-update.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=asyncRouteNoticeSynchronization;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["両端末が保存済み","この端末だけ","共有記録だけ。東の端末にはまだ届かない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["第11版が既にあり、第10版から送った案と内容が違う","どちらの変更から何が起きたか見える","最終判断をした担当とその時刻を確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-a-pending-notice-distinct-from-a-synced-route-update';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-an-architecture-for-two-views-of-a-lantern-register"]),false);
 assert.equal(visible(["workshop-adapt-the-same-map-notice-to-wide-and-narrow-layouts"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(asyncRouteNoticeSynchronization).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-a-pending-notice-distinct-from-a-synced-route-update";
 const trials=[[[["run"],"読めた共通の版 10版、東門は開いている"],[["time:local","run"],"手元の下書き 東門は閉鎖"],[["time:remote","run"],"読めた共通の版 10版、東門は開いている"],[["desk:west","run"],"読めた共通の版 11版、東門は掃除中"]],[[["run"],"掃除中の知らせが掲示から消えた"],[["steps:read","run"],"下書きは10版が元"],[["steps:confirm","run"],"夕の鐘と担当名を残して12版を出した"]]];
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
