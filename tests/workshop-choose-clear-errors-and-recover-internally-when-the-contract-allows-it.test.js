import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {apiActionableErrorsAndReliableRecovery} from '../src/workshop-choose-clear-errors-and-recover-internally-when-the-contract-allows-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=apiActionableErrorsAndReliableRecovery;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["正の整数が必要。予約は作らない","入力の形式は正しいが席がない。残りを変えない","同じ内容では、確定済みの同じ結果を返す約束"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["二重に受付せず、同じ結果を返せる","確定と表示せず、状態の照会や必要な連絡を示す","内部調査用の情報と、利用者に必要な説明を分ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-clear-errors-and-recover-internally-when-the-contract-allows-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-write-an-operation-contract-and-check-data-and-time-invariants"]),false);
 assert.equal(visible(["workshop-extend-a-reservation-api-without-changing-older-callers"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(apiActionableErrorsAndReliableRecovery).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-clear-errors-and-recover-internally-when-the-contract-allows-it";
 const trials=[[[["run"],"人数を1以上"],[["request:one","run"],"希望の席数が空いていない"],[["request:replay","run"],"最初と同じ受け付けの印"],[["request:one","free:some","run"],"残席 1席"]],[[["run"],"前と同じ印を渡す"],[["evidence:unknown","run"],"受付済みか確認中"],[["evidence:fault","run"],"どの作業中だったかを点検用に記す"]]];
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
