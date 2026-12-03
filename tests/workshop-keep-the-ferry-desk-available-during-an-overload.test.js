import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ferryDeskAvailability} from '../src/workshop-keep-the-ferry-desk-available-during-an-overload.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ferryDeskAvailability;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["入口の一地点に負荷が偏った","複数地点から負荷が届き、受付の手前の回線も飽和","共有地点の内訳に、まとめて来た普通の旅人も含む"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["窓口単位の制限と正当な利用の監視","提供元と連絡し上流で流量の軽減を依頼","別の系統で時刻を掲示して窓口の負担を減らす"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-ferry-desk-available-during-an-overload';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-foundations')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-reservation-states-with-tlc-and-find-valid-assignments-with-z-three"]),false);
 assert.equal(visible(["workshop-protect-a-ferry-manifest-by-tracing-assets-and-trust-boundaries"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(ferryDeskAvailability).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-the-ferry-desk-available-during-an-overload";
 const trials=[[[["run"],"超えている場所 港の入口"],[["day:wide","run"],"超えている場所 外から来る便"],[["day:fair","run"],"数を確認した旅人 47人"]],[[["run"],"窓口へ通れる"],[["day:wide","run"],"窓口の詰まりが残る"],[["plan:carrier","run"],"窓口へ通れる"],[["plan:notice","run"],"別の掲示で読める"]]];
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
