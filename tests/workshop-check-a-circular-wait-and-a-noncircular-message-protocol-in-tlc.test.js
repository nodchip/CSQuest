import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {modelCheckAsynchronousCircularWait} from '../src/workshop-check-a-circular-wait-and-a-noncircular-message-protocol-in-tlc.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=modelCheckAsynchronousCircularWait;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["初めの一状態でデッドロック","異なる3状態、デッドロックなし","終了と、途中の停止を区別"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["この模型は遅れ、紛失や再起動を加えていない","どの条件で相手へ伝わるか。待ち続ける場合も検査","モデルに入れた動きと実際の仕組みを対応させる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-a-circular-wait-and-a-noncircular-message-protocol-in-tlc';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-formal')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-natural-language-with-a-precise-reservation-model"]),false);
 assert.equal(visible(["workshop-reason-about-shared-state-and-progress-in-a-lock-free-design"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(modelCheckAsynchronousCircularWait).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-a-circular-wait-and-a-noncircular-message-protocol-in-tlc";
 const trials=[[[["north","run"],"どちらも進めない"],[["begin","north","run"],"準備を知らせた係 北"],[["south","run"],"両方の準備がそろった"]],[[["usual","run"],"終わった状態のまま"],[["late","run"],"待つ時間を試す"],[["lost","run"],"別の知らせが必要か"]]];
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
