import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {designScreenlessGuide} from '../src/workshop-design-a-screenless-ferry-guide-with-repeat-and-cancel.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=designScreenlessGuide;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["便と時刻を読み上げる。必要な時はもう一度聞く","読み上げた選択を確定する","いつでも選択を取り消す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["現在の案内を止める","選択を取り消し、待機の状態へ戻す","音声が使いづらいとき、同じ内容を読める方法や係を案内する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-design-a-screenless-ferry-guide-with-repeat-and-cancel';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-a-structured-reply-from-a-mock-guild-notice-assistant"]),false);
 assert.equal(visible(["workshop-compare-two-counter-programs-on-duplicate-and-missing-ticket-cases"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(designScreenlessGuide).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-design-a-screenless-ferry-guide-with-repeat-and-cancel";
 const trials=[[[["round","run"],"申し込み なし"],[["advance","round","run"],"丸い押し板で案内を最初から始めた"],[["advance","square","run"],"案内板の状態 申し込み済み"]],[[["round","long","run"],"読んでいる途中で案内を止めた"],[["advance","run"],"続く案内はない"],[["cards","run"],"札でも同じ船と時刻を読める"]]];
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
