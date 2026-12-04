import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {measureAndAlertOnFailureWindows} from '../src/workshop-monitor-failure-windows-and-alert-only-when-the-sample-and-duration-match.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=measureAndAlertOnFailureWindows;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["7.5％だが試行100未満","2％で閾値超過の1窓","3％で閾値超過の2窓目"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["通信、入力、処理、不明な結果のどれかを確認","何の時刻・指標・期間かを知らせ、誰が調べるか決める","異常が終わったか、記録が欠けて判定できないかを分ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-monitor-failure-windows-and-alert-only-when-the-sample-and-duration-match';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-reliability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-combine-reviews-executable-tests-and-model-checking-to-assess-reliability"]),false);
 assert.equal(visible(["workshop-find-a-shared-point-of-failure-before-counting-two-paths-as-independent"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(measureAndAlertOnFailureWindows).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-monitor-failure-windows-and-alert-only-when-the-sample-and-duration-match";
 const trials=[[[["min:100","run"],"最初に知らせたのは 鐘2"],[["period:2","run"],"最初に知らせたのは 鐘3"],[["min:40","run"],"最初に知らせたのは 鐘2"]],[[["run"],"回復したかも分からない"],[["read:later","run"],"二回とも1%以下だった"]]];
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
