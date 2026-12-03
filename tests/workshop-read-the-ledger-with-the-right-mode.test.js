import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReadTheLedgerWithTheRightModeTrials} from '../src/workshop-read-the-ledger-with-the-right-mode.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReadTheLedgerWithTheRightModeTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.parts.run([trials.parts.answer].flat()).plot.rows.map(r=>r[0]),["ファイルの内容","メタデータ","ディレクトリの項目","開いたときの状態"]);
 assert.deepEqual(trials.modes.run([trials.modes.answer].flat()).plot.rows.map(r=>r[0]),["rb（読み取り）","ab（追記）","wb（書き込み）","xb（新規作成）"]);
 assert.deepEqual(trials.actual.run([trials.actual.answer].flat()).plot.rows.map(r=>r[1]),["同じファイルの識別子、同じ大きさと更新時刻","AB","ABCDE","Z","FileExistsError"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[0]),["読むだけの仕事","日ごとの新しい報告を作る","古い台帳で新しい注文を残す","使い終えたファイル"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-ledger-with-the-right-mode';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='organize-the-workshop-files')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-one-request-to-different-machines"]),false);
 assert.equal(visible(["workshop-recover-a-delivery-without-duplicating-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopReadTheLedgerWithTheRightModeTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-read-the-ledger-with-the-right-mode";
 const trials=[[[["open","read","run"],"次に読む位置 二行目"],[["rename","run"],"台帳の名前 冬の荷、台帳の印 若葉"]],[[["run"],"開いた直後の本文 木の実、麦"],[["mode:append","run"],"書いた後の本文 木の実、麦、蜂蜜"],[["mode:write","run"],"開いた直後の本文 空"],[["mode:create","run"],"返事 同じ名があるので作れない"]],[[["rename","read","run"],"読み取った行 木の実"],[["append","run"],"本文 木の実、麦、蜂蜜"],[["replace","run"],"本文 薪"]],[[["run"],"返事 本文を変えずに閉じた"],[["job:append","mode:append","run"],"返事 前の記録を残して書き足し、閉じた"],[["job:new","mode:create","run"],"返事 新しい報告を作り、閉じた"]]];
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
