import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {distributePrivateRouteNotices} from '../src/workshop-keep-public-route-notices-readable-without-personal-tracking.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=distributePrivateRouteNotices;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["便、変更内容、日時。読む人の位置や名前は不要","必要な便と送り先。解除にも対応","同じ原本の時刻と更新番号"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["新しい原本と更新時点を表示する","同じ更新番号を読める形で添え、変更を問い合わせられる","受け取れた数と受け取れなかった条件も記録する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-public-route-notices-readable-without-personal-tracking';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-balance-pocket-messages-with-rest-and-an-offline-notice-route"]),false);
 assert.equal(visible(["workshop-compare-pocket-route-recommendations-and-give-travelers-a-correction-route"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(distributePrivateRouteNotices).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-public-route-notices-readable-without-personal-tracking";
 const trials=[[[["public","run"],"登録なしで公開の掲示を読んだ"],[["register","deliver","run"],"個別に送った先 宿の箱"],[["remove","deliver","public","run"],"個別の知らせの控え なし、個別に送った先 なし"]],[[["tablet","run"],"六番は昨日の写しなので今の予定は確認できない"],[["noTablet","paper","run"],"読めた知らせ 7番・今朝八時・西の朝の便は欠航"],[["sync","desk","run"],"案内を受けた場所 係、読めた知らせ 7番"]]];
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
