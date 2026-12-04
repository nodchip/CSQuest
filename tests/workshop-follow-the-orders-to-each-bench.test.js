import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ordersToEachBench} from '../src/workshop-follow-the-orders-to-each-bench.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ordersToEachBench;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,1,2]);
 assert.deepEqual(trials.routes.run([trials.routes.answer].flat()).plot.rows.map(r=>r[1]),["制御1 → レーンA・B・C・Dへ同じ加算","制御A → 台Aで合計、制御B → 台Bで最大","制御1 → 台Aで一つの加算"]);
 assert.deepEqual(trials.width.run([trials.width.answer].flat()).plot.rows.map(r=>r[2]),["10,003個","2,500組","3個","不一致0件"]);
 assert.deepEqual(trials.engines.run([trials.engines.answer].flat()).plot.rows.map(r=>r[1]),["計算係にはそれぞれ別の指示を渡す。その中に、値をまとめて扱う指示も置ける","各スレッドに状態があり、近いまとまりで命令を発行","行列やニューラルネットの演算に特化した部分を使う"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["端の処理と全出力","合計 −194・最大43","計算しないレーン、転送時間"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-the-orders-to-each-bench';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='divide-the-workshops-orders-among-different-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-light-only-the-cores-the-forge-can-feed"]),false);
 assert.equal(visible(["workshop-compare-wide-and-narrow-number-slips"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(ordersToEachBench).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-follow-the-orders-to-each-bench";
 const trials=[[[["bench:single","run"],"一度に使った札 1"],[["bench:same","run"],"3を足した札 4、8、12、5"],[["job:mix","run"],"合計と最大がそろった まだそろわない"],[["bench:own","run"],"右の札に出た数 43"]],[[["run"],"空いた場所を書こうとした回数 0"],[["tail:extra","run"],"空いた場所を書こうとした回数 1"]],[[["run"],"使わなかった場所の延べ数 0"],[["path:split","run"],"使わなかった場所の延べ数 4"]],[[["run"],"指図の数 1"],[["job:separate","bench:free","run"],"右の最大 43"],[["job:matrix","bench:multiply","run"],"積の合計 4、10"]]];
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
