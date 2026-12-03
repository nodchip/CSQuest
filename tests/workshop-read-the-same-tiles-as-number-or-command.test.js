import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {sameTilesAsNumberOrCommand} from '../src/workshop-read-the-same-tiles-as-number-or-command.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=sameTilesAsNumberOrCommand;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.machines.run([trials.machines.answer].flat()).plot.rows.map(r=>r[1]),["人が接続や設定で手順を伝える","命令を電子的な記憶から読む","PCが示す場所から命令を読む"]);
 assert.deepEqual(trials.read.run([trials.read.answer].flat()).plot.rows.map(r=>r[2]),["addi x5, x0, 13","13,632,147","同じ4バイト"]);
 assert.deepEqual(trials.execute.run([trials.execute.answer].flat()).plot.rows.map(r=>r[1]),["addi x5, x0, 13","addi x6, x5, 5","sw x6, 0(x10)"]);
 assert.deepEqual(trials.boundary.run([trials.boundary.answer].flat()).plot.rows.map(r=>r[2]),["規則に従って演算や読み書きを指示","整数の値として演算に使う","実行可否を設定できる場合がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-same-tiles-as-number-or-command';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-the-codes-inside-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-the-machines-through-the-ages"]),false);
 assert.equal(visible(["workshop-let-different-machines-share-the-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(sameTilesAsNumberOrCommand).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-read-the-same-tiles-as-number-or-command";
 const trials=[[[["run"],"数字の札の変化 3 → 6 → 7"],[["job:raise","run"],"数字の札の変化 3 → 4 → 8"],[["bench:stored","run"],"棚の札を取り替える"],[["job:scale","run"],"数字の札の変化 3 → 6 → 7"]],[[["run"],"空の受け皿の数に13を足して左の受け皿へ置く"],[["mouth:number","run"],"読み取ったもの 13,632,147"],[["mouth:look","run"],"棚に並んだ印 93 02 D0 00"]],[[["letter","run"],"左の受け皿 13"],[["letter","run"],"右の受け皿 18"],[["letter","run"],"24番の書き付け 18"]],[[["run"],"台の返事 数として読めた"],[["mouth:tool","run"],"台の返事 この棚からは指図できない"],[["shelf:script","run"],"台の返事 指図として受け取った"],[["mouth:number","run"],"台の返事 数として読めた"]]];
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
