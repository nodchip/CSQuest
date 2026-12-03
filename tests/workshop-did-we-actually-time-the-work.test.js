import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopDidWeActuallyTimeTheWorkTrials} from '../src/workshop-did-we-actually-time-the-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopDidWeActuallyTimeTheWorkTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.optimized.run([trials.optimized.answer].flat()).plot.rows.map(r=>r[1]),["1","0"]);
 assert.deepEqual(trials.optimized.run([trials.optimized.answer].flat()).plot.rows.map(r=>r[2]),["1","8"]);
 assert.deepEqual(trials.clock.run([trials.clock.answer].flat()).plot.rows.map(r=>r[3]),["3拍","1.2拍"]);
 assert.deepEqual(trials.warm.run([trials.warm.answer].flat()).plot.rows.map(r=>r[0]),["最初に読み込んだり、実行時に変換されたりする","目的のデータが既に近くにある","後から測る方法だけが有利","時間が時計の細かさより短い"]);
 assert.deepEqual(trials.checking.run([trials.checking.answer].flat()).plot.rows.map(r=>r[0]),["計算が本当に行われたか","たまたま速かったか","利用者の待ちが短くなるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-did-we-actually-time-the-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='trust-the-workshop-copy')?.available.includes(id)??false;
 assert.equal(visible(["workshop-listen-for-the-busy-step"]),false);
 assert.equal(visible(["workshop-test-one-ledger-setting"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopDidWeActuallyTimeTheWorkTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-did-we-actually-time-the-work";
 const trials=[[[["run"],"進めた計算 8拍"],[["machine:optimized","run"],"進めた計算 0拍"],[["use:consume","run"],"進めた計算 8拍"]],[[["run"],"一回あたり 3拍"],[["count:10","run"],"一回あたり 1.2拍"]],[[["run"],"甲 5拍"],[["order:b","run"],"乙 5拍"],[["start:warm","run"],"甲 2拍"]],[[["run"],"時計の時間 2拍"],[["span:visitor","run"],"時計の時間 9拍"]]];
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
