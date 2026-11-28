import test from 'node:test';
import assert from 'node:assert/strict';
import {forecastSystemImpactCases} from '../src/workshop-decide-how-to-rely-on-an-ai-forecast-at-the-port.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=forecastSystemImpactCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.growth.run([trials.growth.answer].flat()).plot.rows.map(r=>r[1]),["機械学習の単独予報を物理モデルの予報と並行して運用開始","機械学習で複数の予報を出す運用を開始","予報の時間や解像度に加え、地域の観測と知らせの届き方を確認"]);
 assert.deepEqual(trials.effects.run([trials.effects.answer].flat()).plot.rows.map(r=>r[1]),["予報に使う計算、地域の観測、確認する係の時間","早い知らせで備えられた時間、回避できた不要な作業","谷での誤り、つながる端末や代替の伝達方法、早く届いた割合"]);
 assert.deepEqual(trials.governance.run([trials.governance.answer].flat()).plot.rows.map(r=>r[1]),["情報源を照合し、変更できる担当を限り、更新の来歴を残す","別の観測と比べ、確認担当と判断を一時保留する条件を決める","誰が異常を止める権限を持つか、実際に介入できるか確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-decide-how-to-rely-on-an-ai-forecast-at-the-port';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='recognize-where-intelligent-tools-can-help')?.available.includes(id)??false;
 assert.equal(visible(["workshop-share-the-route-decision-and-learn-from-deliveries"]),false);
 assert.equal(visible(["workshop-leave-enough-room-for-the-little-cart-to-stop"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(forecastSystemImpactCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
