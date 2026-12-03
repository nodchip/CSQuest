import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRestoreTheRecordAndResumeSafelyTrials} from '../src/workshop-restore-the-record-and-resume-safely.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRestoreTheRecordAndResumeSafelyTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,0]);
 assert.deepEqual(trials.database.run([trials.database.answer].flat()).plot.rows.map(r=>r[2]),["0","3"]);
 assert.deepEqual(trials.safe.run([trials.safe.answer].flat()).plot.rows.map(r=>r[0]),["装置の状態が分からない","通常の作業が進んだ知らせが届く","故障から戻った"]);
 assert.deepEqual(trials.watch.run([trials.watch.answer].flat()).plot.rows.map(r=>r[2]),["正常だが3刻で異常と判断","試行中に異常と判断しない"]);
 assert.deepEqual(trials.difference.run([trials.difference.answer].flat()).plot.rows.map(r=>r[0]),["台帳の取引","物を動かす道具","どちらの仕事でも必要"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-restore-the-record-and-resume-safely';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running-through-trouble')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-memory-before-the-next-error"]),false);
 assert.equal(visible(["workshop-check-the-catalog-before-reopening"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRestoreTheRecordAndResumeSafelyTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-restore-the-record-and-resume-safely";
 const trials=[[[["run"],"空き 4、予約済み 0"],[["stop:after","run"],"空き 1、予約済み 3"]],[[["open","run"],"返事 現場の様子が分からないので止めた"],[["inspect","open","run"],"返事 前に舟がいるので止めた"],[["clear","inspect","open","run"],"返事 水門を開いた"]],[[["run"],"見張りの判定 3刻で止めた"],[["wait:five","run"],"見張りの判定 5刻で止めた"],[["job:slow","run"],"見張りの判定 進んだ合図を受け取った"],[["wait:three","run"],"見張りの判定 3刻で止めた"]],[[["run"],"台帳の仕事 予約を再開できる、水門の仕事 現場の合図を待つ"],[["field:clear","run"],"台帳の仕事 予約を再開できる、水門の仕事 水門を開けられる"],[["record:unchecked","run"],"台帳の仕事 数を照合してから受付を開く"]]];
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
