import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {webFrameworkHostingChoices} from '../src/workshop-select-a-web-framework-and-hosting-boundary-for-two-notice-services.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=webFrameworkHostingChoices;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["公開前に文書を作り、同じ内容を配る","部品や状態を再利用する","経路、認可、データ取得、ページを作る場所を決める"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["作った文書・画像を配る","受付のロジックを動かす場所と、利用者が設定する権限がある","基盤の保守を任せられる場合も、共有範囲とデータの使用は確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-select-a-web-framework-and-hosting-boundary-for-two-notice-services';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-the-benefits-and-responsibility-of-outsourcing-a-harbor-archive"]),false);
 assert.equal(visible(["workshop-assign-document-style-interaction-and-server-processing-to-the-right-web-layer"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(webFrameworkHostingChoices).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-select-a-web-framework-and-hosting-boundary-for-two-notice-services";
 const trials=[[[["check","run"],"見直す書式 1枚分"],[["counters","check","run"],"見直す書式 3枚分"],[["reuse","check","run"],"見直す書式 1枚分"]],[[["test","run"],"受付の処理 動かない"],[["work","test","run"],"受付の処理 動く、控えはまだ残らない"],[["store","roles","test","run"],"予約の控え 記録できる"]]];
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
