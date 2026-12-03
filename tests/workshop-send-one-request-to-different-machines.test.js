import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSendOneRequestToDifferentMachinesTrials} from '../src/workshop-send-one-request-to-different-machines.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSendOneRequestToDifferentMachinesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,1,2]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[0]),["アプリと共通の入出力窓口","OSの装置管理や共通化する層","ドライバー","装置の制御回路"]);
 assert.deepEqual(trials.bridge.run([trials.bridge.answer].flat()).plot.rows.map(r=>r[1]),["点灯","ドライバーなし","権限で拒否","点灯"]);
 assert.deepEqual(trials.lifetime.run([trials.lifetime.answer].flat()).plot.rows.map(r=>r[0]),["新しい仕事を止める","進行中の依頼を中止する","終わったことをそろえる","箱を片付ける"]);
 assert.deepEqual(trials.testing.run([trials.testing.answer].flat()).plot.rows.map(r=>r[0]),["正常、非対応、権限なし","実行途中の切断と完了が前後","実機と制御回路の模型"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-one-request-to-different-machines';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guide-the-workshop-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-deliveries-moving"]),false);
 assert.equal(visible(["workshop-choose-the-shelf-behind-the-storage"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSendOneRequestToDifferentMachinesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-send-one-request-to-different-machines";
 const trials=[[[["run"],"返事 灯りが点いた"],[["crystal:west","run"],"届いた印 月の印"]],[[["run"],"止まった場所 西の水晶を扱う係"],[["staff:yes","permit:no","run"],"止まった場所 窓口の許し"],[["permit:yes","run"],"止まった場所 なし"]],[[["send","disconnect","cancel","return","run"],"返事 まだ札を返せない"],[["notice","return","run"],"返事 札を返した"]],[[["run"],"結果 灯りが点いた"],[["timing:late","run"],"結果 点灯の途中で止まった"]]];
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
