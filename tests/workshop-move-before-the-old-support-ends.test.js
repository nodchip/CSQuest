import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMoveBeforeTheOldSupportEndsTrials} from '../src/workshop-move-before-the-old-support-ends.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMoveBeforeTheOldSupportEndsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,0]);
 assert.deepEqual(trials.lifecycle.run([trials.lifecycle.answer].flat()).plot.rows.map(r=>r[0]),["製品、版、提供元のサポート情報","Windows 10 Home/Pro 22H2の例","延長して提供する仕組み"]);
 assert.deepEqual(trials.dependencies.run([trials.dependencies.answer].flat()).plot.rows.map(r=>r[0]),["受付のアプリ","道具をつなぐ装置","台帳や控え","他の工房との通信"]);
 assert.deepEqual(trials.move.run([trials.move.answer].flat()).plot.rows.map(r=>r[0]),["使う機能と責任者を確かめる","写しを用意して、新しい環境で仕事を試す","問題が分かったら止めて、戻す","別の環境で同じ仕事ができる"]);
 assert.deepEqual(trials.privacy.run([trials.privacy.answer].flat()).plot.rows.map(r=>r[0]),["診断情報の送信や機器内の調査","案内や広告の設定","クラウドで保存や同期"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-move-before-the-old-support-ends';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-how-to-maintain-the-workshops-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-maintain-the-host-and-each-guest"]),false);
 assert.equal(visible(["workshop-decide-what-maintenance-to-pay-for"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMoveBeforeTheOldSupportEndsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-move-before-the-old-support-ends";
 const trials=[[[["run"],"道具の仕事 動く、貸し手の修理の知らせ 届く"],[["date:after","run"],"道具の仕事 動く、貸し手の修理の知らせ 届かない"]],[[["run"],"試した仕事 受付を始められた"],[["check:tool","run"],"試した仕事 針を動かす台が合わない"],[["check:ledger","run"],"試した仕事 古い台帳の印を読めない"],[["check:road","run"],"試した仕事 前の工房にしか伝言が届かない"]],[[["save","bring","read","run"],"台帳の照合 古い印を読めない、受付の場所 前の工房"],[["adapt","read","switch","run"],"台帳の照合 同じ数を読めた、受付の場所 次の工房"]],[[["run"],"送り先 だれにも送らない"],[["sharing:checks","run"],"送り先 道具の当番"],[["sharing:copy","run"],"送り先 離れた蔵の担当"]]];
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
