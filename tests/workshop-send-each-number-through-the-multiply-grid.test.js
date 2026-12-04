import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {numberThroughMultiplyGrid} from '../src/workshop-send-each-number-through-the-multiply-grid.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=numberThroughMultiplyGrid;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.multiply.run([trials.multiply.answer].flat()).plot.rows.map(r=>r[3]),["19","22","43","50"]);
 assert.deepEqual(trials.reuse.run([trials.reuse.answer].flat()).plot.rows.map(r=>r[2]),["同じ入力値を使う出力がそろうか","端で使わない積和器、送り直す量","小さい計算、分岐、入力の準備"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["19、22、43、50","−30、10、24、46","TPUの実機時間は未測定"]);
 assert.deepEqual(trials.choice.run([trials.choice.answer].flat()).plot.rows.map(r=>r[2]),["8 µs＋1 µs＝9 µs","8 µs＋18 µs＝26 µs","8 µs＋180 µs＝188 µs"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-each-number-through-the-multiply-grid';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='divide-the-workshops-orders-among-different-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-record-after-the-lamps-go-out"]),false);
 assert.equal(visible(["workshop-trade-an-old-copy-for-the-current-one"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(numberThroughMultiplyGrid).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-send-each-number-through-the-multiply-grid";
 const trials=[[[["tick","tick","tick","run"],"右下 18"],[["tick","run"],"右下 50"]],[[["run"],"棚から取り出した数 16"],[["use:share","run"],"棚から取り出した数 8"],[["rows:single","run"],"四人が待った刻の延べ数 12"]],[[["run"],"照合した答え 4、違った答え 0"],[["shape:edge","run"],"四隅の答え -12、-268、-29、-81"]],[[["run"],"全部の刻 2"],[["table:special","run"],"全部の刻 9"],[["job:large","run"],"全部の刻 26"],[["table:near","run"],"全部の刻 90"],[["job:batch","run"],"全部の刻 900"],[["table:special","run"],"全部の刻 188"]]];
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
