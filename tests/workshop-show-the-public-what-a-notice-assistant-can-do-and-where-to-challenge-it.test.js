import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {communicateAiLimitsAndSafeguards} from '../src/workshop-show-the-public-what-a-notice-assistant-can-do-and-where-to-challenge-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=communicateAiLimitsAndSafeguards;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["出典がある便を要点にまとめ、係が原本と照合する","新しい資料が届かないと古い時刻を出す場合。公式の掲示を確かめる","目の前で使えない人にも届く窓口と、担当が返す方法"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["初めての人に古い時刻が出た例を示し、原本と相談先を見つけられるか","報告と訂正が行われたことを伝え、知らせの版と日付を更新する","別の使い方や言葉、読める形式でも同じ条件が分かるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-show-the-public-what-a-notice-assistant-can-do-and-where-to-challenge-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trace-an-assisted-news-draft-to-evidence-and-assign-editorial-accountability"]),false);
 assert.equal(visible(["workshop-assign-professional-duties-to-prompt-authors-and-developers-of-a-notice-helper"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(communicateAiLimitsAndSafeguards).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-show-the-public-what-a-notice-assistant-can-do-and-where-to-challenge-it";
 const trials=[[[["run"],"どの時刻を使うか分からない"],[["post:example","run"],"正式な掲示を探して確かめられる"],[["post:route","run"],"違いは係の窓口へ知らせられる"]],[[["run"],"朝の鐘と確認できた"],[["reader:voice","run"],"窓口ではまだ古い時刻が聞こえた"],[["correction:version","run"],"新しい日付と返事を残した"],[["correction:readable","run"],"朝の鐘と確認できた"]]];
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
