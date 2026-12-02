import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {webRequestsEventsServerless} from '../src/workshop-choose-between-resource-requests-events-and-on-demand-processing-for-harbor-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=webRequestsEventsServerless;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["その問い合わせに対し確認した時刻を返す","欠航の出来事を保管し、後に担当が届ける","同じ通知が複数回届く例では、知らせの番号を確かめ重複を避ける"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["動かす機器の運用を提供者が担う場合も、構成や処理内容は確認","処理の場所に前の結果が残ると仮定せず、必要な通知の状態を別に保管","初回の開始時間、長時間の実行の上限と、呼び出しや保存の料金を比べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-between-resource-requests-events-and-on-demand-processing-for-harbor-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trace-data-residency-access-and-deletion-through-web-service-copies"]),false);
 assert.equal(visible(["workshop-compose-independent-timetable-and-booking-services-and-check-failure-isolation"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(webRequestsEventsServerless).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-between-resource-requests-events-and-on-demand-processing-for-harbor-work";
 const trials=[[[["ask","run"],"時刻の問い 09:10、その場で返した"],[["receive","repeat","dispatch","run"],"届けた知らせ 2通"],[["reset","ledger","receive","repeat","dispatch","run"],"届けた知らせ 1通"]],[[["start","run"],"かかった時間 5拍"],[["reset","prepare","start","run"],"かかった時間 2拍"],[["reset","prepare","store","start","move","start","run"],"引き継いだ結果 記録を読んで配らなかった"],[["reset","many","prepare","start","run"],"処理の返事 長すぎて途中で止まった"]]];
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
