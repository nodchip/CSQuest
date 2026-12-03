import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReturnTheLedgerThroughTheGateTrials} from '../src/workshop-return-the-ledger-through-the-gate.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReturnTheLedgerThroughTheGateTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.modes.run([trials.modes.answer].flat()).plot.rows.map(r=>r[0]),["利用者モードのアプリ","管理役だけに許された作業","OSへ頼む窓口"]);
 assert.deepEqual(trials.arguments.run([trials.arguments.answer].flat()).plot.rows.map(r=>r[1]),["a0、a1、a2","a7","保存されたレジスタと入口の原因","a0"]);
 assert.deepEqual(trials.branches.run([trials.branches.answer].flat()).plot.rows.map(r=>r[1]),["システムコール","ハードウェア割込み","スケジューラが実行を切り替える"]);
 assert.deepEqual(trials.tradeoff.run([trials.tradeoff.answer].flat()).plot.rows.map(r=>r[0]),["台帳を一行分ずつ、個々にOSへ依頼する","必要な量をまとめて依頼し、結果を手元で分ける","利用者へ装置そのものの制御を広く渡す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-return-the-ledger-through-the-gate';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inside-the-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-guard-the-tools-and-their-maps"]),false);
 assert.equal(visible(["workshop-let-the-bell-return-the-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopReturnTheLedgerThroughTheGateTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-return-the-ledger-through-the-gate";
 const trials=[[[["run"],"窓口の受付 0回"],[["way:reach","run"],"返事 柵の外からは取れません"],[["way:window","run"],"窓口の受付 1回"]],[[["run"],"受け取った写し 1行"],[["amount:4","run"],"受け取った写し 3行"],[["destination:other","run"],"受け取った写し 0行"],[["destination:own","source:locked","run"],"返事 その台帳を読む許しがありません"]],[[["order","run"],"次の仕事 仕分けの続き"],[["reset","lend","order","run"],"次の仕事 荷造り"],[["return","resume","run"],"次の仕事 仕分けの続き"],[["clock","run"],"窓口の受付 0回"]],[[["run"],"窓口の往復 6回"],[["size:3","run"],"窓口の往復 2回"],[["permit:missing","run"],"写せた行 0行"]]];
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
