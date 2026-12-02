import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewMobileBookingSafety} from '../src/workshop-protect-a-mobile-ferry-booking-with-server-side-authorization.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reviewMobileBookingSafety;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["公開の応答にして控えを混ぜない","受付が現在の本人と予約の関係を要求ごとに確認する","通信を保護し、控えや認証情報を診断の出力に残さない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["必要な控えだけ返す","控えを返さない。診断にも控えを書かない","規定の応答と状態を保つ。重複予約を作らない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-protect-a-mobile-ferry-booking-with-server-side-authorization';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-a-mobile-location-data-lifecycle-with-a-manual-route"]),false);
 assert.equal(visible(["workshop-design-a-pocket-route-view-for-larger-text-touch-and-screen-reading"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reviewMobileBookingSafety).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-protect-a-mobile-ferry-booking-with-server-side-authorization";
 const trials=[[[["public","run"],"返事 時刻だけを知らせた"],[["private","run"],"返事 持ち主にだけ控えを渡す"],[["owner","private","run"],"返事 本人に控えを渡した"]],[[["expire","update","run"],"返事 印の期限が切れている"],[["valid","blank","update","run"],"返事 掛け札の番号を確かめてください"],[["filled","update","run"],"帳面の変更 1件"],[["update","run"],"返事 同じ札で済んだ変更を返した"]]];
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
