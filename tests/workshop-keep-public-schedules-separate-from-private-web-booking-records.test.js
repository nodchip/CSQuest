import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {secureHarborWebPrivacy} from '../src/workshop-keep-public-schedules-separate-from-private-web-booking-records.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=secureHarborWebPrivacy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["どの旅人にも同じ。公開用の保管へ置ける","受付で現在の本人と予約の関係を確認する","封をして身元を確かめた相手に届け、個別の記録を公開の棚に置かない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["用途に合うセッションを用い、有効期限・取消と受付側の認可を確かめる","必要な処理の番号や時刻だけで調べられるかを考える","旅人に目的を示し、不要になった記録は保管の方針に従う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-public-schedules-separate-from-private-web-booking-records';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-semantic-document-structure-and-a-native-control-for-a-notice"]),false);
 assert.equal(visible(["workshop-review-a-web-notice-for-text-contrast-keyboard-focus-and-control-names"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(secureHarborWebPrivacy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-public-schedules-separate-from-private-web-booking-records";
 const trials=[[[["public","run"],"広場の案内 出航09:10"],[["owner","book","run"],"受付の返事 宛先の確認が済むまで渡せない"],[["seal","guest","book","run"],"受付の返事 持ち主にだけ渡す"],[["owner","book","run"],"受付の返事 本人に控えを渡した"]],[[["check","run"],"受付の印 有効"],[["cancel","check","run"],"受付の印 取り消し済み"],[["reset","minimal","log","run"],"点検の控え 番号と時刻だけ"],[["cancel","next","check","run"],"点検の控え 期限を過ぎて消した"],[["reset","next","check","run"],"受付の印 期限切れ"]]];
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
