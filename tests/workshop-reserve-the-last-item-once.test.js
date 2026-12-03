import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReserveTheLastItemOnceTrials} from '../src/workshop-reserve-the-last-item-once.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReserveTheLastItemOnceTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.count.run([trials.count.answer].flat()).plot.rows.map(r=>r[0]),["const before = Atomics.load(stock, 0);","Atomics.store(stock, 0, before + 1);","Atomics.add(stock, 0, 1);"]);
 assert.deepEqual(trials.reservation.run([trials.reservation.answer].flat()).plot.rows.map(r=>r[0]),["if (Atomics.load(stock, 0) > 0)","Atomics.sub(stock, 0, 1);","return true;"]);
 assert.deepEqual(trials.fix.run([trials.fix.answer].flat()).plot.rows.map(r=>r[0]),["同じ鍵を使う","比較交換を使う","別々に確認してから原子的に減らす"]);
 assert.deepEqual(trials.test.run([trials.test.answer].flat()).plot.rows.map(r=>r[1]),["修正後は成功1件・失敗1件で、在庫は0","後から確かめる人は失敗し、在庫は0","確認と変更の途中に入り込めないか、変わった状態からやり直す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reserve-the-last-item-once';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='work-together-without-losing-count')?.available.includes(id)??false;
 assert.equal(visible(["workshop-lend-the-tools-in-a-safe-order"]),false);
 assert.equal(visible(["workshop-share-the-workbench-slots"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopReserveTheLastItemOnceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-reserve-the-last-item-once";
 const trials=[[[["run"],"帳面に残った数 5"],[["method:added","run"],"帳面に残った数 6"]],[[["readA","readB","takeA","takeB","run"],"残り −1個"],[["split","readA","takeA","readB","run"],"受け付けた件数 1件"]],[[["readA","readB","takeA","readB","run"],"西の窓口 在庫なし"],[["compare","readA","readB","takeA","takeB","run"],"西の窓口 読み直しが必要"],[["readB","run"],"西の窓口 在庫なし"]],[[["run"],"約束を破った順番 4通り"],[["method:compare","run"],"約束を破った順番 0通り"],[["amount:zero","run"],"最も多く取り置いた件数 0件"],[["amount:two","run"],"最も多く取り置いた件数 2件"]]];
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
