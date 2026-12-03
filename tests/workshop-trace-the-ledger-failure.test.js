import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTraceTheLedgerFailureTrials} from '../src/workshop-trace-the-ledger-failure.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTraceTheLedgerFailureTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.errors.run([trials.errors.answer].flat()).plot.rows.map(r=>r[2]),["コードENOENTで失敗","形式が不正","在庫0"]);
 assert.deepEqual(trials.propagation.run([trials.propagation.answer].flat()).plot.rows.map(r=>r[1]),["読取り失敗を返す","失敗を返す","失敗を知らせる"]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[2]),["まだない","まだない","9"]);
 assert.deepEqual(trials.repairs.run([trials.repairs.answer].flat()).plot.rows.map(r=>r[2]),["9","0","4","書式エラーの案内を保つ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-the-ledger-failure';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='computer-building-blocks')?.available.includes(id)??false;
 assert.equal(visible(["workshop-layers-of-a-tool"]),false);
 assert.equal(visible(["workshop-requests-across-a-bridge"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTraceTheLedgerFailureTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-trace-the-ledger-failure";
 const trials=[[[["run"],"置き場所を確かめる"],[["sheet:broken","run"],"油の欄を直す"],[["sheet:zero","run"],"在庫0"]],[[["run"],"不正な値を使う"],[["policy:report","run"],"失敗を知らせる"]],[[["advance","run"],"帳面で読んだ数 0"],[["advance","run"],"窓に渡す数 9"]],[[["run"],"窓に渡す内容 9"],[["rule:missing","run"],"窓に渡す内容 0"],[["sheet:missing","run"],"窓に渡す内容 9"],[["sheet:four","run"],"窓に渡す内容 4"],[["sheet:broken","run"],"油の欄を直す"]]];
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
