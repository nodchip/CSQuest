import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {counterTradeoff} from '../src/workshop-choose-a-private-ferry-counter-that-meets-the-wait-time-limit.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=counterTradeoff;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["30日","2日","1日"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["2日を越えない","不要な名前の写しを新しく作らない","作業の列を分け、同様の混雑で時間と誤照会を測る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-private-ferry-counter-that-meets-the-wait-time-limit';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-foundations')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-ferry-desk-available-during-an-overload"]),false);
 assert.equal(visible(["workshop-protect-the-archive-with-independent-guards-and-safe-defaults"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(counterTradeoff).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-a-private-ferry-counter-that-meets-the-wait-time-limit";
 const trials=[[[["run"],"札を残す期間 30日"],[["plan:minimal","run"],"両方を満たす"],[["plan:source","run"],"遅い方から二番目の待ち時間 90秒"]],[[["run"],"二番目の待ち時間 55秒"],[["flow:split","run"],"二番目の待ち時間 51秒"]]];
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
