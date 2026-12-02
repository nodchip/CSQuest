import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {sharedRecordLifetime} from '../src/workshop-keep-the-scroll-while-someone-is-still-reading-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=sharedRecordLifetime;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.taken.run([trials.taken.answer].flat()).plot.rows.map(r=>r[2]),["値42","値42","値42"]);
 assert.deepEqual(trials.late.run([trials.late.answer].flat()).plot.rows.map(r=>r[1]),["すでに手放した","持っていない","位置の手がかりだけ"]);
 assert.deepEqual(trials.choice.run([trials.choice.answer].flat()).plot.rows.map(r=>r[2]),["参照の取得・解放や循環","回収が遅れる場合"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-scroll-while-someone-is-still-reading-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-estimate-how-many-letters-a-small-counter-can-keep"]),false);
 assert.equal(visible(["workshop-take-both-drawer-keys-in-the-same-order"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(sharedRecordLifetime).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-the-scroll-while-someone-is-still-reading-it";
 const trials=[[[["borrow","remove","read","run"],"読み手の手元では42を読める"],[["return","run"],"最後の読み手が返したので片づけた"]],[[["lookup","run"],"まだ巻物があり、手元で42を読んだ"],[["remove","lookup","run"],"目印だけがあり、借りられる巻物はない"]],[[["count","returnScroll","run"],"巻物を片づけた"],[["grace","returnScroll","run"],"別の調べ物が終わるまで片づけを待つ"],[["returnDesk","run"],"全員が読み終えたので片づけた"]]];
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
