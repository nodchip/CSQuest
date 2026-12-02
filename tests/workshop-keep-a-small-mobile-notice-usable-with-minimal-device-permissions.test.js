import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mobileUiAndSecurityLimits} from '../src/workshop-keep-a-small-mobile-notice-usable-with-minimal-device-permissions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mobileUiAndSecurityLimits;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["よく使う時刻の一覧と、見分けられる大きさのボタン","必要な内容を折返し、操作が読める順に並ぶ","再開後に選んだ便や確認が必要な状態を区別"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["位置への許可は不要","使う時に目的を伝え、必要な精度・時間の位置だけ求める","手動の選択を残し、保存した情報の範囲と期限を限る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-a-small-mobile-notice-usable-with-minimal-device-permissions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-a-relational-join-and-a-keyed-notice-document-for-a-web-service"]),false);
 assert.equal(visible(["workshop-match-a-mobile-language-toolchain-and-device-test-to-a-harbor-app"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(mobileUiAndSecurityLimits).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-a-small-mobile-notice-usable-with-minimal-device-permissions";
 const trials=[[[["inspect","run"],"便の名前 途中で切れる"],[["stack","inspect","run"],"便の名前 最後まで読める"],[["select","close","reopen","run"],"手元に残った選択 昼の便、まだ申し込んでいない"]],[[["manual","run"],"時刻 東の港 09:10"],[["near","deny","run"],"近くの港 場所を使わず手で選べる"],[["near","allow","run"],"近くの港 北の港"],[["revoke","manual","run"],"位置の控え 残っていない"]]];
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
