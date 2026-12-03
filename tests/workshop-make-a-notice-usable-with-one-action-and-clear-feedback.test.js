import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {designOneActionNoticeInteraction} from '../src/workshop-make-a-notice-usable-with-one-action-and-clear-feedback.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=designOneActionNoticeInteraction;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["細かい動きや片手で扱えない人がいる","決定キーでも使えるようにする","色だけの変化では状態が伝わらない場合がある"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["引っ張らず同じ場所の案内が得られる","どこを操作するか見え、決定と戻るができる","選択と状態がはっきりしている"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-a-notice-usable-with-one-action-and-clear-feedback';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-what-to-build-and-discard-after-a-notice-prototype"]),false);
 assert.equal(visible(["workshop-repeat-a-route-sign-design-after-observing-its-use"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(designOneActionNoticeInteraction).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-make-a-notice-usable-with-one-action-and-clear-feedback";
 const trials=[[[["run"],"札を開けなかった"],[["control:button","run"],"西門は閉じている。東門へ回る"],[["person:keys","run"],"札を開けなかった"],[["control:key","run"],"道を選んだ回数 1"]],[[["run"],"行き先が書かれていない"],[["out:text","run"],"西門は閉まっている。東門へ回る"],[["next:back","run"],"前に見ていた門へ戻った"]]];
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
