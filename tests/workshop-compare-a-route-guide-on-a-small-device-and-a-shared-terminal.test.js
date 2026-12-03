import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {platformAndDeviceGuideConstraints} from '../src/workshop-compare-a-route-guide-on-a-small-device-and-a-shared-terminal.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=platformAndDeviceGuideConstraints;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["入口に置く掲示・最初から配っておく紙","取得日時を添えた最後の記録","現在の案内と地図"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["閉鎖と迂回先を先に表示し、縦に並べる","地図を横に添える。文字と選択順も同じ","同じ主要情報と操作を別の条件で検査"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-a-route-guide-on-a-small-device-and-a-shared-terminal';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-repeat-a-route-sign-design-after-observing-its-use"]),false);
 assert.equal(visible(["workshop-make-a-notice-usable-with-one-action-and-clear-feedback"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(platformAndDeviceGuideConstraints).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-a-route-guide-on-a-small-device-and-a-shared-terminal";
 const trials=[[[["run"],"まだ案内を受け取っていない"],[["seen:back","run"],"昨日の控えと、確認した時刻"],[["connection:now","run"],"今の閉鎖と回る先"]],[[["run"],"最初に読める情報 道の地図"],[["layout:text","run"],"西門は閉鎖。東門へ。"],[["tool:large","run"],"案内の横に置ける"]]];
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
