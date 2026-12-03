import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {checkGameAssetOwnership} from '../src/workshop-check-the-rights-and-provenance-of-original-game-stage-assets.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=checkGameAssetOwnership;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["作者あり。最初の上演だけ使える契約","配布・改変の許可や演奏者の扱いを確かめる資料がある","道具の条件、使った指示・入力資料、人の制作過程と既存の作品との関係を確かめる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["誰が何を作ったか、いつ届いたか","配った版、表示と配布・改変の許可","窓口が資料を確認し、必要なら当該素材の使用を止めて解決する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-rights-and-provenance-of-original-game-stage-assets';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-respond-privately-to-a-harassment-report-and-improve-community-practices"]),false);
 assert.equal(visible(["workshop-separate-paid-offers-from-route-controls-and-make-rewards-optional"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(checkGameAssetOwnership).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-the-rights-and-provenance-of-original-game-stage-assets";
 const trials=[[[["run"],"借りた木版を最初の上演で見せられる"],[["use:give","run"],"木版の写しを配る了承はまだない"],[["work:song","run"],"録音を配る条件を確認する"],[["work:draft","run"],"台に渡した見本と出来た絵"]],[[["run"],"どの人からどの版を受け取ったか分からない"],[["records:history","run"],"問い合わせ先と配った版を辿れる"],[["action:hold","run"],"照合が済むまでは出ない"]]];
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
