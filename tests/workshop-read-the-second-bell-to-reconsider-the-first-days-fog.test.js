import test from 'node:test';
import assert from 'node:assert/strict';
import {twoDayHiddenWeatherCases} from '../src/workshop-read-the-second-bell-to-reconsider-the-first-days-fog.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=twoDayHiddenWeatherCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.model.run([trials.model.answer].flat()).plot.rows.map(r=>r[1]),["1/2","今日が霧なら3/4、霧でなければ1/4","今日が霧なら4/5、霧でなければ1/5"]);
 assert.deepEqual(trials.filter.run([trials.filter.answer].flat()).plot.rows.map(r=>r[2]),["鐘が出る率から一日目を更新","4/5×3/4 + 1/5×1/4","(13/20×1/5) を、鐘なしの全確率41/100で割る"]);
 assert.deepEqual(trials.smoothing.run([trials.smoothing.answer].flat()).plot.rows.map(r=>r[2]),["一日目に鐘が鳴ったこと","一日目の鐘と二日目に鐘が鳴らなかったこと","すべての K^T 通りの経路を並べず、状態ごとに前の確率をまとめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-second-bell-to-reconsider-the-first-days-fog';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reason-about-uncertainty-over-time-and-between-people')?.available.includes(id)??false;
 assert.equal(visible(["workshop-draw-one-lantern-color-at-a-time-from-its-neighbors"]),false);
 assert.equal(visible(["workshop-share-one-mountain-weather-record-between-the-travelers"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(twoDayHiddenWeatherCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
