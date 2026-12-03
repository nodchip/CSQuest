import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyDocumentationAndInstructionalArtifacts} from '../src/workshop-verify-a-ferry-guide-against-its-interface-and-validate-it-by-following-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=verifyDocumentationAndInstructionalArtifacts;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["同じ版で表示名を確かめる","満員の条件も運ぶ","古い手順と新しい版の違い"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["手引きで予約と満員の戻りをたどれるか","内容と作業、できたことが一致しているか","表示名、説明、試した内容と版を記録"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-verify-a-ferry-guide-against-its-interface-and-validate-it-by-following-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-measure-elapsed-time-with-a-monotonic-clock-and-repeat-small-operations"]),false);
 assert.equal(visible(["workshop-plan-tests-for-out-of-order-duplicate-and-missing-route-updates"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(verifyDocumentationAndInstructionalArtifacts).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-verify-a-ferry-guide-against-its-interface-and-validate-it-by-following-it";
 const trials=[[[["run"],"手引きから読めたこと 予約を確かめる"],[["book:new","run"],"手引きから読めたこと 申込みを確認"],[["case:full","run"],"満員。次の便を選ぶ"],[["case:resume","run"],"前の日と同じ申込の番号"]],[[["run"],"次の便を選べた"],[["reader:guest","run"],"手引きでは次の便へ進む札が分からない"],[["book:new","run"],"どの版の手引きを試したか控える"]]];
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
