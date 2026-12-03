import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {privatePassRecovery} from '../src/workshop-restore-a-lost-pass-with-an-accessible-private-help-desk.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=privatePassRecovery;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["受付の前で名前と行き先を読み上げる","なくした道具へ確認を送る","静かに予約番号と別の確認情報を照合し、必要な内容だけを扱う"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["手順ごとの合計件数、待ち時間と完了・失敗の数","必要な理由がある個別記録にのみ短い期限と閲覧権限","本人確認に不要な紙は返すか回収する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-restore-a-lost-pass-with-an-accessible-private-help-desk';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-foundations')?.available.includes(id)??false;
 assert.equal(visible(["workshop-separate-web-cloud-and-mobile-duties-for-a-harbor-service"]),false);
 assert.equal(visible(["workshop-keep-a-model-floodgate-in-a-safe-state-when-sensors-disagree"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(privatePassRecovery).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-restore-a-lost-pass-with-an-accessible-private-help-desk";
 const trials=[[[["run"],"列に並んでいる人にも名前と行き先"],[["help:device","run"],"案内箱がないため確認できない"],[["condition:present","run"],"係と用件を確認できる"],[["help:clerk","condition:lost","run"],"本人と確認する係"]],[[["run"],"必要ない確認の紙も残る"],[["record:totals","run"],"旅人の名前は載せない"],[["record:limited","run"],"期限が来るまで必要な控え"]]];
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
