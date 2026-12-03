import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopChooseWhoRunsTheVirtualMachineTrials} from '../src/workshop-choose-who-runs-the-virtual-machine.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopChooseWhoRunsTheVirtualMachineTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.roles.run([trials.roles.answer].flat()).plot.rows.map(r=>r[0]),["仮想CPUの設定と切替え","記憶と装置の割当て","管理が必要な操作を扱う"]);
 assert.deepEqual(trials.architectures.run([trials.architectures.answer].flat()).plot.rows.map(r=>r[0]),["ハードウェア上に仮想化の層を置く構成","既存のOS上のアプリから起動する構成","LinuxのKVMとQEMUを組み合わせる例"]);
 assert.deepEqual(trials.qemu.run([trials.qemu.answer].flat()).plot.rows.map(r=>r[0]),["ソフトウェアの命令変換","KVMを使う構成"]);
 assert.deepEqual(trials.host.run([trials.host.answer].flat()).plot.rows.map(r=>r[1]),["この実行環境では利用可と報告されなかった","この実行環境では有効と報告されなかった","この試行では未実施"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-who-runs-the-virtual-machine';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='share-one-machine-with-many-workrooms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-measure-what-the-virtual-workroom-adds"]),false);
 assert.equal(visible(["workshop-keep-the-host-and-each-guest-protected"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopChooseWhoRunsTheVirtualMachineTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-who-runs-the-virtual-machine";
 const trials=[[[["work","switch","work","run"],"琥珀の控え 1、青の控え 2"],[["switch","work","run"],"琥珀の控え 2、青の控え 2"]],[[["run"],"台の割当て 台のそばの管理人"],[["layout:host","run"],"台の割当て 建物を管理する係"],[["layout:parts","run"],"道具の仕事 離れた道具係"]],[[["run"],"返事 図案の印を読めない"],[["engine:translate","run"],"返事 印を読み替えて動いた"],[["plan:local","engine:assisted","run"],"返事 台の助けを借りて動いた"]],[[["run"],"返事 今の工房では使えると確認できない"],[["support:shown","run"],"返事 台の助けは使えると確認できた"],[["tool:yes","run"],"返事 この模型の条件で仕事を始められた"]]];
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
