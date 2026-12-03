import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {defensiveReviewFindings} from '../src/workshop-classify-three-code-review-findings-by-their-defensive-fix.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=defensiveReviewFindings;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["依頼が来るたびに今の許可を確かめるか","書き手の入力が画面の構造として扱われるか","範囲の確認より先に数量の演算をしているか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["名前や案内を文字として扱う","範囲外の量は状態を変えずに断る","認められた操作と有効な数量は使える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-classify-three-code-review-findings-by-their-defensive-fix';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-verify-an-urgent-ferry-message-through-a-known-independent-channel"]),false);
 assert.equal(visible(["workshop-keep-a-public-lantern-working-locally-with-limited-sensor-data"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(defensiveReviewFindings).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-classify-three-code-review-findings-by-their-defensive-fix";
 const trials=[[[["run"],"元の当番は帳面を直せない"],[["finding:page","run"],"ひな形が混ざる問題が残った"],[["repair:page","run"],"小なりの印を文字のまま読めた"],[["finding:count","repair:count","run"],"在庫は変わらなかった"]],[[["run"],"今の当番の札を受け付けた"],[["sample:note","run"],"小なりの印は手書きのまま出た"],[["sample:count","run"],"空きが2つ減った"]]];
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
