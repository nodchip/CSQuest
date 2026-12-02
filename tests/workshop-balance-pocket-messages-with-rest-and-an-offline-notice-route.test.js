import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewPocketSocialEffects} from '../src/workshop-balance-pocket-messages-with-rest-and-an-offline-notice-route.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reviewPocketSocialEffects;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["すぐに返事を期待される","急がない知らせでも眠りを妨げられる","掲示や係からも重要な便の変更を知りたい"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["夜に送った通知の数が減った","参加した人の実感は分かる","設定を使わない人や札を持たない人にも重要な知らせが届くか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-balance-pocket-messages-with-rest-and-an-offline-notice-route';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-a-pocket-route-view-for-larger-text-touch-and-screen-reading"]),false);
 assert.equal(visible(["workshop-protect-a-mobile-ferry-booking-with-server-side-authorization"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reviewPocketSocialEffects).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-balance-pocket-messages-with-rest-and-an-offline-notice-route";
 const trials=[[[["policy:all","connection:online","run"],"明朝の船の支度・祭りの会場のお知らせ"],[["policy:urgent","run"],"夜に携帯札で鳴った知らせ 今夜の西行きの欠航"],[["policy:silent","run"],"夜に携帯札で鳴った知らせ なし"],[["policy:urgent","connection:offline","run"],"港の掲示板と係 今夜の西行きの欠航"]],[[["check:delivery","run"],"夜に鳴った知らせ 3件から1件"],[["check:interview","run"],"携帯札を持ち、協力してくれた旅人"],[["check:notice","run"],"掲示板と同じ知らせを聞けた"]]];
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
