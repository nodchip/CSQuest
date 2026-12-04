import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {checkRoomBeforeKey} from '../src/workshop-check-the-room-before-sending-the-key.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=checkRoomBeforeKey;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.boundary.run([trials.boundary.answer].flat()).plot.rows.map(r=>r[2]),["秘密を扱うゲスト内の部品、設定","対応する機能、版、更新方針","信頼している発行元、基準と失効","管理側と保護範囲の対応、停止時の運用"]);
 assert.deepEqual(trials.report.run([trials.report.answer].flat()).plot.rows.map(r=>r[2]),["署名・照会・起動値・版・受取先が合う","信頼する発行元との署名照合","今回の照会と一致","期待する構成","許可した最低の版","方針で決めた部屋と鍵"]);
 assert.deepEqual(trials.release.run([trials.release.answer].flat()).plot.rows.map(r=>r[2]),["今回の照会に結び付いた報告を返す","信頼の起点と方針で、受け入れる範囲を決める","合格した部屋の鍵と通信先を結び付けて渡す"]);
 assert.deepEqual(trials.life.run([trials.life.answer].flat()).plot.rows.map(r=>r[1]),["新しい基準の承認、古い版の扱い","移動先の信頼範囲、確認と鍵の扱い","必要な出力だけ、記録と期間","停止・復元と監査、保護と別の条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-room-before-sending-the-key';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guard-the-workshops-calculating-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-measure-the-whole-record-before-moving-it"]),false);
 assert.equal(visible(["workshop-keep-the-quiet-work-on-a-separate-bench"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(checkRoomBeforeKey).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-the-room-before-sending-the-key";
 const trials=[[[["run"],"鍵を用意して仕事を頼める"],[["case:paused","run"],"部屋に入れる いいえ"],[["case:unclear","run"],"証拠がそろうまで鍵を保留"]],[[["run"],"鍵の受け渡し 月の部屋へ渡す"],[["report:origin","run"],"合わないところ 報告の発行元"],[["report:query","run"],"合わないところ 今回の照会の印"],[["report:config","run"],"合わないところ 部屋と道具の記録"],[["report:revision","run"],"合わないところ 部品の版"],[["report:recipient","run"],"合わないところ 鍵を受け取る部屋"]],[[["run"],"鍵の受け渡し 月の部屋へ渡す"],[["room:different","run"],"鍵の受け渡し 保留"]],[[["run"],"鍵の受け渡し 月の部屋へ渡す"],[["evidence:old","run"],"今回の照会の印"],[["evidence:moved","run"],"部屋と道具の記録"]]];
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
