import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {doubleDiamondFestivalDesign} from '../src/workshop-widen-and-narrow-the-design-questions-in-a-double-diamond.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=doubleDiamondFestivalDesign;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["初めての人は閉鎖と入口の名前を区別しづらい","最初の分かれ道で通れる門と代わりの道を選べるか","どの状況が門を選ぶ作業を妨げるか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["同じ用件を違う方法で届けられるか","初めての人が東門を選べるか","曇りや暗いときも表示が読めるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-widen-and-narrow-the-design-questions-in-a-double-diamond';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-a-pending-notice-distinct-from-a-synced-route-update"]),false);
 assert.equal(visible(["workshop-let-travelers-co-design-a-notice-and-share-decisions"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(doubleDiamondFestivalDesign).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-widen-and-narrow-the-design-questions-in-a-double-diamond";
 const trials=[[[["run"],"名前、分かれ道、知らせの時刻に関する三つの話"],[["stage:choose","focus:floor","run"],"分かれ道に着いた時、閉鎖の札が見えない"],[["focus:time","run"],"前の日の知らせと今日の変更が紛らわしい"]],[[["run"],"今日の閉鎖に気づいた人 1／3"],[["layout:turn","run"],"今日の閉鎖に気づいた人 3／3"],[["layout:both","run"],"急な変更にも同じ場所で気づけるか"]]];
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
