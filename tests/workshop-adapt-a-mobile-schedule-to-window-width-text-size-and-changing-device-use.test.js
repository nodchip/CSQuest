import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mobileAdaptiveLayout} from '../src/workshop-adapt-a-mobile-schedule-to-window-width-text-size-and-changing-device-use.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mobileAdaptiveLayout;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["時刻、説明、操作を一列にして折り返す","一覧と詳細を並べられる。読める順は残す","端末の種類や向きだけで広さを決めない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["選んだ便とスクロールの状態、読める順を保てるか","同じ必要な操作へたどれるか","保存した案内と現在の状況、つながらない時の伝え方"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-adapt-a-mobile-schedule-to-window-width-text-size-and-changing-device-use';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-evaluate-native-and-shared-mobile-development-for-ordinary-and-device-specific-work"]),false);
 assert.equal(visible(["workshop-separate-screen-state-and-persistent-repository-data-in-a-mobile-notice"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(mobileAdaptiveLayout).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-adapt-a-mobile-schedule-to-window-width-text-size-and-changing-device-use";
 const trials=[[[["layout","run"],"並び方 上から順に一列"],[["wide","layout","run"],"並び方 一覧と詳細を横に並べた"],[["half","layout","run"],"並び方 上から順に一列"]],[[["pick","tap","run"],"詳しい時刻 昼の便 12:20、今日の知らせ"],[["rotate","key","run"],"選んだ便 昼の便"],[["disconnect","key","run"],"詳しい時刻 昼の便 12:00、昨日の写し"]]];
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
