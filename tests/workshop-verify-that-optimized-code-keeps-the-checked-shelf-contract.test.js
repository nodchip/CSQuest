import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {safeCompilationReview} from '../src/workshop-verify-that-optimized-code-keeps-the-checked-shelf-contract.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=safeCompilationReview;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["在庫と残りの結果、呼び手に返す成功","領域を読まず、決められた失敗を返す","呼出しの型、領域の大きさと責任を合わせる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["実際の六入力の観測結果が同じ","どの条件で意味が保存されるか検証できる","試した集合と異なる条件が入る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-verify-that-optimized-code-keeps-the-checked-shelf-contract';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-test-bounded-reservation-inputs-and-state-what-the-tests-guarantee"]),false);
 assert.equal(visible(["workshop-compare-a-clang-static-finding-and-three-dynamic-observations"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(safeCompilationReview).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-verify-that-optimized-code-keeps-the-checked-shelf-contract";
 const trials=[[[["run"],"前の返事 4個残る、0個残る"],[["set:positions","run"],"新しい返事 断る、断る"],[["set:counts","run"],"すべて前と同じ"]],[[["run"],"速さや他の札まで確かめた根拠がない"],[["record:tested","run"],"六枚の返事が一致したと確認できる"]]];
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
