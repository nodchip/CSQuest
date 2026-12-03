import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopKeepTheHostAndEachGuestProtectedTrials} from '../src/workshop-keep-the-host-and-each-guest-protected.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopKeepTheHostAndEachGuestProtectedTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.surface.run([trials.surface.answer].flat()).plot.rows.map(r=>r[0]),["作業場と、それらが共用する管理の土台","仮想機械と仮想装置・ハイパーバイザー","仮想化する側の管理と共有の場所"]);
 assert.deepEqual(trials.capability.run([trials.capability.answer].flat()).plot.rows.map(r=>r[0]),["指定した記録を読む","他の工房から作業を受け付ける","装置で入力を受け取る"]);
 assert.deepEqual(trials.assessment.run([trials.assessment.answer].flat()).plot.rows.map(r=>r[0]),["予定どおりの依頼","管理用の接続や別の工房の資料は渡さない","ホストなどの状態に問題が見つかる"]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[2]),["共用する管理の土台と、使ってよい働きを手入れする","ハイパーバイザー、装置、ホストの保守","装置の操作を許す側や、状態を共有する範囲も確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-host-and-each-guest-protected';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='share-one-machine-with-many-workrooms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-run-the-same-plan-with-different-tools"]),false);
 assert.equal(visible(["workshop-measure-what-the-virtual-workroom-adds"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopKeepTheHostAndEachGuestProtectedTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-the-host-and-each-guest-protected";
 const trials=[[[["run"],"当番が手入れする所 共用の土台"],[["room:separate","run"],"当番が手入れする所 台と道具を貸す仕掛け"],[["room:office","run"],"当番が手入れする所 管理と受付の通り道"]],[[["run"],"返事 注文を読めた"],[["task:edit","run"],"返事 台帳を書き替える鍵がない"],[["task:deliver","run"],"返事 荷を受け取る鍵がない"],[["key:intake","run"],"返事 荷を受け取れた"]],[[["office","run"],"管理室 開けた"],[["restrict","office","neighbor","read","run"],"管理室 開けない、隣の工房 開けない、注文の台帳 読めた"]],[[["run"],"用意した棚 動く"],[["shelf:other","run"],"隣の棚 道具を動かせない"],[["grant:both","run"],"隣の棚 道具が届いた"]]];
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
