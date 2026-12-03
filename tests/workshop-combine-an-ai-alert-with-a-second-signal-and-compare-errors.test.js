import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {assistFogAlert} from '../src/workshop-combine-an-ai-alert-with-a-second-signal-and-compare-errors.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=assistFogAlert;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["４件","25件","11件"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["雪の日の成績と機器の状態","別の観測との不一致と出所","確認の待ち時間と、重要な警報が先に届くか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-combine-an-ai-alert-with-a-second-signal-and-compare-errors';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-foundations')?.available.includes(id)??false;
 assert.equal(visible(["workshop-protect-the-archive-with-independent-guards-and-safe-defaults"]),false);
 assert.equal(visible(["workshop-choose-a-private-ferry-counter-that-meets-the-wait-time-limit"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(assistFogAlert).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-combine-an-ai-alert-with-a-second-signal-and-compare-errors";
 const trials=[[[["run"],"危ない日20回のうち知らせた回数 14"],[["method:bell","run"],"安全な日80回のうち鳴った回数 25"],[["method:both","run"],"安全な日80回のうち鳴った回数 11"]],[[["run"],"危ないのに気づかない回数も数える"],[["event:conflict","run"],"時刻と出所を読む"],[["event:queue","run"],"急ぎの知らせを先に渡せたか"]]];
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
