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
