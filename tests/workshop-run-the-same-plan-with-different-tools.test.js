import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRunTheSamePlanWithDifferentToolsTrials} from '../src/workshop-run-the-same-plan-with-different-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRunTheSamePlanWithDifferentToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,0]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[0]),["ハードウェアと受付","ソフトウェアの実行環境","OSの環境","サービス","通信の道"]);
 assert.deepEqual(trials.independent.run([trials.independent.answer].flat()).plot.rows.map(r=>r[2]),["操作を始められない","見える","拒否"]);
 assert.deepEqual(trials.portable.run([trials.portable.answer].flat()).plot.rows.map(r=>r[1]),["2、4、9","2、4、9","この実験では未確認"]);
 assert.deepEqual(trials.select.run([trials.select.answer].flat()).plot.rows.map(r=>r[0]),["別のCPUの命令を動かす","特定のファイルだけを読ませる","実行する部品を複数の実行環境に移す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-run-the-same-plan-with-different-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='share-one-machine-with-many-workrooms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-align-two-maps-before-opening-a-box"]),false);
 assert.equal(visible(["workshop-make-a-workroom-inside-a-workroom"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRunTheSamePlanWithDifferentToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-run-the-same-plan-with-different-tools";
 const trials=[[[["run"],"届いた先 別々に起動する二つの作業部屋"],[["kind:instructions","run"],"届いた先 図案の印を読む台"],[["kind:rooms","run"],"届いた先 見える棚を分けた作業部屋"],[["kind:service","run"],"届いた先 空いた受付の係"],[["kind:road","run"],"届いた先 別々に決めた二つの道"]],[[["run"],"旅の図案 動かない"],[["engine:emulated","wall:open","run"],"隣の箱 見えた"],[["wall:wall","run"],"隣の箱 開けない"]],[[["run"],"部品が返した数 -3"],[["bench:west","run"],"部品が返した数 -3"],[["input:zero","run"],"部品が返した数 1"],[["bench:east","run"],"部品が返した数 1"],[["input:four","run"],"部品が返した数 9"],[["bench:west","run"],"部品が返した数 9"]],[[["run"],"返事 図案の印を読めない"],[["reader:yes","run"],"返事 仕事に要る道具がない"],[["tool:yes","run"],"返事 仕事はできたが隣の箱も開く"],[["wall:wall","run"],"返事 仕事ができ、隣の箱は守られた"]]];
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
