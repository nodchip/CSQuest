import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRestoreTheArchiveFromACheckedCopyTrials} from '../src/workshop-restore-the-archive-from-a-checked-copy.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRestoreTheArchiveFromACheckedCopyTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.failures.run([trials.failures.answer].flat()).plot.rows.map(r=>r[0]),["装置の一台が使えない","内容が途中で変わった","誤って変更した記録を保存してしまった"]);
 assert.deepEqual(trials.restore.run([trials.restore.answer].flat()).plot.rows.map(r=>r[1]),["以前とは異なる値になった","copper:4、ink:2を確認","保存前に確認した値と一致"]);
 assert.deepEqual(trials.goals.run([trials.goals.answer].flat()).plot.rows.map(r=>r[2]),["80分","35分"]);
 assert.deepEqual(trials.plan.run([trials.plan.answer].flat()).plot.rows.map(r=>r[0]),["最後の操作を途中から復旧","同じ装置の故障や場所の災害に備える","仕事を再開する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-restore-the-archive-from-a-checked-copy';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-the-archive-reliable')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-new-ledger-from-across-the-valley"]),false);
 assert.equal(visible(["workshop-keep-the-spare-ledger-encrypted"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRestoreTheArchiveFromACheckedCopyTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-restore-the-archive-from-a-checked-copy";
 const trials=[[[["run"],"返事 もう片方の写しを開けた"],[["fault:change","method:check","run"],"返事 印が合わない。正しい写しが必要"],[["fault:mistake","method:mirror","run"],"返事 間違いも写しに移っていた"],[["method:older","run"],"返事 前の版の台帳を開けた"]],[[["compare","run"],"印の照合 合わない"],[["restore","verify","run"],"戻した本文 銅4、墨2、印の照合 合った"]],[[["run"],"戻せない更新の範囲 80分、仕事を止めた時間 35分"],[["copy:late","run"],"戻せない更新の範囲 20分、仕事を止めた時間 35分"],[["crew:early","run"],"戻せない更新の範囲 20分、仕事を止めた時間 15分"]],[[["fail","near","run"],"返事 同じ蔵の控えは使えない"],[["far","verify","reopen","run"],"返事 注文を受けられるようになった"]]];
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
