import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {gamePlatformConstraints} from '../src/workshop-compare-game-platforms-by-memory-heat-display-and-network-budgets.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gamePlatformConstraints;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["容量、電池、熱、小さな画面と指の入力を確認","画面や周辺機器、保存、性能と入出力の違い","場や環境で入力、追跡や安全に使える範囲が変わる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["端末と閲覧の道具が提供する機能、入力と保存を検査","端末は表示と入力。通信帯域や往復時間が操作へ影響","形式、バイトの並び、保存・転送の速度などを移す先で確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-game-platforms-by-memory-heat-display-and-network-budgets';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-a-portable-alarm-from-traveler-needs-clock-state-and-recovery-tests"]),false);
 assert.equal(visible(["workshop-compare-early-television-games-portable-devices-and-shared-virtual-spaces"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(gamePlatformConstraints).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-game-platforms-by-memory-heat-display-and-network-budgets";
 const trials=[[[["run"],"100目盛り"],[["art:small","run"],"78目盛り"],[["art:medium","buffer:compact","run"],"余った場所 0目盛り"]],[[["run"],"5刻"],[["scheme:remote","run"],"4刻"],[["channel:slow","run"],"10刻"]]];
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
