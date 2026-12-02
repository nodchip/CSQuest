import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {accessibleMotionSession} from '../src/workshop-plan-a-motion-recording-that-can-include-each-performer.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=accessibleMotionSession;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.variation.run([trials.variation.answer].flat()).plot.rows.map(r=>r[2]),["一人の歩行見本に近い","見本にない車輪と腕の動き","見本と歩幅が異なる"]);
 assert.deepEqual(trials.access.run([trials.access.answer].flat()).plot.rows.map(r=>r[2]),["撮影範囲と移動スペースを本人と確認","カメラだけの試し撮りか、合意した原画制作を選べる","二次利用の希望を別に尋ねる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-plan-a-motion-recording-that-can-include-each-performer';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-animation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-blend-face-shapes-and-correct-an-elbow-by-its-pose"]),false);
 assert.equal(visible(["workshop-line-up-two-step-recordings-and-add-a-keyframed-flourish"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(accessibleMotionSession).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-plan-a-motion-recording-that-can-include-each-performer";
 const trials=[[[["try","run"],"トワ 通路で車いすを回せない"],[["wide","try","run"],"トワ 車輪の動きが控えに残らない"],[["wheel","staff","try","run"],"残せた演技 3人"]],[[["try","run"],"稽古できる人 2人"],[["rest","try","run"],"稽古できる人 3人"],[["separate","try","run"],"別の芝居に渡せる写し ミナ"]]];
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
