import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {totalFromStoreRoom} from '../src/workshop-send-only-the-total-from-the-store-room.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=totalFromStoreRoom;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.payload.run([trials.payload.answer].flat()).plot.rows.map(r=>r[2]),["256 KiB","256バイト","制御の荷は別に数える"]);
 assert.deepEqual(trials.where.run([trials.where.answer].flat()).plot.rows.map(r=>r[2]),["複雑な命令や別々のデータを扱う","近い場所で多くの値を集約する","使える演算、精度、データの置き方を確認"]);
 assert.deepEqual(trials.conditions.run([trials.conditions.answer].flat()).plot.rows.map(r=>r[2]),["対応する演算と数の範囲","合計から内訳を復元できない","新しい値が記録庫でも見える","結果・時間・消費を確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-only-the-total-from-the-store-room';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='divide-the-workshops-orders-among-different-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-fit-small-calculating-plates-together"]),false);
 assert.equal(visible(["workshop-learn-which-orders-suit-each-design"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(totalFromStoreRoom).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-send-only-the-total-from-the-store-room";
 const trials=[[[["run"],"工房へ届ける印の数 262144"],[["mode:near","run"],"印の数 256、合計 3276228"]],[[["run"],"届けた合計 3276228"],[["mode:inside","run"],"届けた合計 3276228"],[["request:sort","run"],"この棚は足し算だけできる"],[["mode:wide","run"],"札 100、99、98、97、96、95、0"]],[[["run"],"工房へ届く数 3276228"],[["synced:yes","run"],"工房へ届く数 3276329"],[["request:detail","run"],"工房へ届く数 101"]]];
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
