import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {dependableFerryNotice} from '../src/workshop-keep-a-critical-ferry-notice-service-dependable-during-different-failures.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=dependableFerryNotice;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["水のため今の内容を読めない","時点を示せる。最新の運航は別に確認が必要","出航の可否を別の方法で受け取り、紙でも知らせられる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["範囲と権限を受信側で調べ、変更を追えるようにする","別に保管した確認済みの写しと、復旧の試験","正当な当番だけが、今の状態を確認して更新"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-a-critical-ferry-notice-service-dependable-during-different-failures';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-engineering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-accept-ledger-transfers-by-checking-signatures-unspent-records-and-history"]),false);
 assert.equal(visible(["workshop-compare-encryption-time-and-serialized-size-on-the-same-workbench"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(dependableFerryNotice).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-a-critical-ferry-notice-service-dependable-during-different-failures";
 const trials=[[[["run"],"水にぬれたため時刻は読めない"],[["source:copy","run"],"今の出航は確認中"],[["source:local","run"],"出航の可否を別の便で確認できた"]],[[["run"],"最後に確認した10時を残した"],[["source:other","run"],"変更を断った"],[["source:current","run"],"確認済みの11時を掲示した"]]];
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
