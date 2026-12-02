import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mobileOfflinePatterns} from '../src/workshop-separate-screen-state-and-persistent-repository-data-in-a-mobile-notice.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mobileOfflinePatterns;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["確認した時刻、読込み中、失敗を状態に応じて表示","選んだ便とどの表示が必要かを持つ","端末の写しと遠隔の台帳を扱い、保存時点や更新の結果も渡す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["同じ時刻と、古い写しの表示を使えるようにできる","通知、端末の機能、オフライン保管はOSや閲覧の道具、選んだ実装で変わる","保存した状態と、予約の受付が終わったかを別に確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-separate-screen-state-and-persistent-repository-data-in-a-mobile-notice';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-request-a-bounded-page-of-ferry-times-and-handle-an-interrupted-mobile-connection"]),false);
 assert.equal(visible(["workshop-evaluate-native-and-shared-mobile-development-for-ordinary-and-device-specific-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(mobileOfflinePatterns).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-separate-screen-state-and-persistent-repository-data-in-a-mobile-notice";
 const trials=[[[["ask","run"],"時刻 問い合わせ中"],[["fetch","run"],"時刻 今朝の時刻 09:10"],[["choose","send","close","run"],"申し込み 返事を待っている"],[["reopen","run"],"送った申し込み 1件"],[["confirm","run"],"申し込み 受け付けられた"]],[[["cut","read","run"],"時刻 連絡がなく、写しもない"],[["second","read","run"],"時刻 昨日の写し 08:50"],[["first","cache","read","run"],"時刻 昨日の写し 08:50"],[["connect","read","run"],"時刻 今朝の時刻 09:10"]]];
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
