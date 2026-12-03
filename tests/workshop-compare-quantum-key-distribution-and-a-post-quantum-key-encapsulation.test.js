import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {quantumAndPostQuantum} from '../src/workshop-compare-quantum-key-distribution-and-a-post-quantum-key-encapsulation.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=quantumAndPostQuantum;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["鍵の候補にし、公開する一部で誤りを評価する","この模型では候補から除く","誰と話しているかを確かめる。調べた誤りが大きければ止める"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["1088バイトのカプセルから双方が同じ32バイトを得た","鍵合意とは別に署名と検証に用いる","十分な規模の量子計算が可能になると、前提の問題が影響を受ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-quantum-key-distribution-and-a-post-quantum-key-encapsulation';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-private-computation-tools-and-reconstruct-a-toy-secret-from-two-shares"]),false);
 assert.equal(visible(["workshop-evaluate-cryptographic-failure-records-and-hold-unverified-results"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(quantumAndPostQuantum).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-quantum-key-distribution-and-a-post-quantum-key-encapsulation";
 const trials=[[[["run"],"比べられる印 6個"],[["way:mixed","run"],"比べられる印 4個"],[["way:noisy","run"],"合わなかった印 2個"]],[[["run"],"相手の確認は別に"],[["tool:tools","run"],"共有する鍵の扱い"]]];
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
