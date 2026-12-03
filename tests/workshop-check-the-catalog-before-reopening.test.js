import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCheckTheCatalogBeforeReopeningTrials} from '../src/workshop-check-the-catalog-before-reopening.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCheckTheCatalogBeforeReopeningTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[3]),["一致","使っている区画が空きになっている","共有を許さない設定で二重に割り当てられた","どのファイルからも参照されない"]);
 assert.deepEqual(trials.order.run([trials.order.answer].flat()).plot.rows.map(r=>r[1]),["途中の状態","古い状態","新しい状態"]);
 assert.deepEqual(trials.log.run([trials.log.answer].flat()).plot.rows.map(r=>r[0]),["ジャーナリング","ログ構造","整合性の点検"]);
 assert.deepEqual(trials.recover.run([trials.recover.answer].flat()).plot.rows.map(r=>r[0]),["書込みを止めるか、整合した写しを用意する","確定したログと構造を点検する","復元の結果を読み直す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-catalog-before-reopening';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running-through-trouble')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-the-same-order-without-doubling-it"]),false);
 assert.equal(visible(["workshop-check-the-memory-before-the-next-error"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopCheckTheCatalogBeforeReopeningTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-the-catalog-before-reopening";
 const trials=[[[["run"],"棚の照合 一致"],[["shelf:one","run"],"棚の照合 台帳が使っているのに空き"],[["shelf:two","run"],"棚の照合 二つの台帳が同じ棚を指す"],[["shelf:three","run"],"棚の照合 使用中だが持ち主がない"]],[[["run"],"開いた状態 途中の状態"],[["mode:before","run"],"開いた状態 古い状態"],[["mode:after","run"],"開いた状態 新しい状態"]],[[["run"],"しおりで開いた版 古い版"],[["marker:new","run"],"しおりで開いた版 新しい版"],[["content:changed","run"],"棚の表 合っている、本文の照合 必要な行がない"]],[[["check","run"],"返事 先に書込みを止めよう"],[["freeze","restore","check","read","reopen","run"],"返事 本文まで確かめたので書庫を開いた"]]];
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
