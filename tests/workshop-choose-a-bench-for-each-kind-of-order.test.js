import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {benchForKindOfOrder} from '../src/workshop-choose-a-bench-for-each-kind-of-order.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=benchForKindOfOrder;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.packets.run([trials.packets.answer].flat()).plot.rows.map(r=>r[2]),["XOR・戻る","XOR"]);
 assert.deepEqual(trials.design.run([trials.design.answer].flat()).plot.rows.map(r=>r[2]),["空き枠、依存、演算器の制約","束と命令群の境界が一致するとは限らない","待ちが変わる場面、実行を調整する回路"]);
 assert.deepEqual(trials.accelerator.run([trials.accelerator.answer].flat()).plot.rows.map(r=>r[4]),["4.5 ms","12 ms"]);
 assert.deepEqual(trials.proposal.run([trials.proposal.answer].flat()).plot.rows.map(r=>r[2]),["束、使わない枠、完了時間","待ち時間、結果の一致","転送込みの時間と消費エネルギー"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-bench-for-each-kind-of-order';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-workshops-machines-under-real-limits')?.available.includes(id)??false;
 assert.equal(visible(["workshop-wait-for-everyone-before-opening-the-gate"]),false);
 assert.equal(visible(["workshop-find-how-many-benches-to-open"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(benchForKindOfOrder).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-a-bench-for-each-kind-of-order";
 const trials=[[[["run"],"最後の小計 14"],[["job:chain","run"],"最後の小計 16"],[["method:early","run"],"B の値がそろわない"]],[[["run"],"第1刻 A・B"],[["wait:delayed","run"],"第1刻 待つ"],[["method:ready","run"],"第1刻 B"]],[[["run"],"全部の時間 3"],[["bench:special","run"],"全部の時間 4.5"],[["size:80","run"],"全部の時間 12"],[["bench:usual","run"],"全部の時間 40"]],[[["run"],"期限 過ぎた"],[["large:special","run"],"期限 間に合った"]]];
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
