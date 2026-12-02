import test from 'node:test';
import assert from 'node:assert/strict';
import {manualAndManagedEmbeddedMemory} from '../src/workshop-choose-a-memory-allocation-method-with-a-known-capacity-and-pause-budget.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=manualAndManagedEmbeddedMemory;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["一つだけ取り、誰が使うかを記録","必要な間だけ持ち、他の仕事が読まなくなったら返す","保留や拒否を明示し、既に使う箱を上書きしない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["参照を調べて使い終わったものを見つける。動作中の時間やメモリを使う場合がある","回収による停止や追加処理が締切へ与える影響","固定の箱、回収する時間を分ける方式などを比較"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-memory-allocation-method-with-a-known-capacity-and-pause-budget';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reserve-real-time-resources-and-limit-blocking-from-a-shared-record"]),false);
 assert.equal(visible(["workshop-distinguish-variable-lifetime-and-protect-shared-measurement-memory"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(manualAndManagedEmbeddedMemory).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('the player operates and compares results before continuing',()=>{
 const id="workshop-choose-a-memory-allocation-method-with-a-known-capacity-and-pause-budget";
 const trials=[[[["request","run"],"5枚目は空くまで待つ"],[["release","run"],"まだ読んでいるので箱は返せない"],[["finish","release","request","run"],"棚の箱 5・2・3・4"]],[[["quiet","reclaim","run"],"札が来てから置くまで 3拍"],[["busy","reclaim","run"],"四拍の約束 間に合わなかった"],[["reserve","run"],"札が来てから置くまで 1拍"]]];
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
