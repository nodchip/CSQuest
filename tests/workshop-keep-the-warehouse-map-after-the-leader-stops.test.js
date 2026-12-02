import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {replicatedStoreAfterFailure} from '../src/workshop-keep-the-warehouse-map-after-the-leader-stops.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=replicatedStoreAfterFailure;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0]);
 assert.deepEqual(trials.layout.run([trials.layout.answer].flat()).plot.rows.map(r=>r[2]),["読む相手がいなくなる","残る二つで過半数を作れる場合がある"]);
 assert.deepEqual(trials.leader.run([trials.leader.answer].flat()).plot.rows.map(r=>r[1]),["青の値7を読む","青を9に更新する","それぞれで9"]);
 assert.deepEqual(trials.loss.run([trials.loss.answer].flat()).plot.rows.map(r=>r[1]),["過半数を確認できない","期限内に確定が分からない","新しい状態を読み直して確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-warehouse-map-after-the-leader-stops';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-confirmations-when-replies-may-disagree"]),false);
 assert.equal(visible(["workshop-decide-when-to-wait-and-when-to-retry-an-update"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(replicatedStoreAfterFailure).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-the-warehouse-map-after-the-leader-stops";
 const trials=[[[["single","stop","read","run"],"帳面を開ける記録所がない"],[["triple","stop","read","run"],"二か所で確かめ、7を読んだ"]],[[["stop","read","run"],"二か所で確かめ、7を読んだ"],[["write","read","run"],"残った二か所とも9を読めた"]],[[["stopHill","write","run"],"11に変わったかは期限内に確かめられない"],[["restore","read","run"],"復旧後に照合すると、帳面の数は9"]]];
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
