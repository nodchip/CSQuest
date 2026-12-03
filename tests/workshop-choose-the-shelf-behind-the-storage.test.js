import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopChooseTheShelfBehindTheStorageTrials} from '../src/workshop-choose-the-shelf-behind-the-storage.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopChooseTheShelfBehindTheStorageTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,0]);
 assert.deepEqual(trials.history.run([trials.history.answer].flat()).plot.rows.map(r=>r[0]),["順番に送る記録媒体","1956年のIBM 305 RAMACに用いられた磁気ディスク","フラッシュメモリを使うSSD"]);
 assert.deepEqual(trials.order.run([trials.order.answer].flat()).plot.rows.map(r=>r[1]),["254刻","40刻"]);
 assert.deepEqual(trials.flash.run([trials.flash.answer].flat()).plot.rows.map(r=>r[1]),["新しい空きページへ書き、現在の記録への対応を変える","有効な一ページを別の場所へ写す","区画をまとめて消去し、空きに戻す","依頼2回、装置内の複製1回"]);
 assert.deepEqual(trials.virtual.run([trials.virtual.answer].flat()).plot.rows.map(r=>r[1]),["0","4","範囲外","AとBの両方"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-the-shelf-behind-the-storage';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guide-the-workshop-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-copy-a-page-only-when-it-changes"]),false);
 assert.equal(visible(["workshop-keep-the-deliveries-moving"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopChooseTheShelfBehindTheStorageTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-the-shelf-behind-the-storage";
 const trials=[[[["run"],"帯を送った長さ 7目盛り"],[["tool:wheel","run"],"読み取り口の移動 5目盛り"],[["tool:stone","run"],"読み取り口の移動 なし"]],[[["run"],"かかった時間 254刻"],[["mode:near","run"],"かかった時間 144刻"],[["device:stone","run"],"かかった時間 40刻"],[["mode:fifo","run"],"かかった時間 40刻"]],[[["red","blue","erase","run"],"直前の結果 使っている印があるため消せなかった"],[["move","erase","run"],"片づけた棚 1つ"]],[[["run"],"水晶の置き場 0番"],[["desk:west","run"],"水晶の置き場 4番"],[["desk:east","number:4","run"],"返事 窓口が扱う番号の外"],[["number:0","stone:offline","run"],"返事 水晶が使えない"],[["desk:west","run"],"返事 水晶が使えない"]]];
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
