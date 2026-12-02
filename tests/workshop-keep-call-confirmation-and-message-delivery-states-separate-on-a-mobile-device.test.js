import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mobileCallAndMessageFlows} from '../src/workshop-keep-call-confirmation-and-message-delivery-states-separate-on-a-mobile-device.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mobileCallAndMessageFlows;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["確認した名前と番号を示す","端末の通話画面で本人が発信を選ぶ","宛先と内容を本人が確認してから送る"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["この端末で保留中","遠隔の受付へ届いた","別の確認を得られる場合にだけ更新"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-call-confirmation-and-message-delivery-states-separate-on-a-mobile-device';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-stop-using-location-permission-accuracy-and-a-ferry-data-api"]),false);
 assert.equal(visible(["workshop-collect-permitted-motion-samples-and-log-each-mobile-batch-once"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(mobileCallAndMessageFlows).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-call-confirmation-and-message-delivery-states-separate-on-a-mobile-device";
 const trials=[[[["open","run"],"呼びかけ 始める前"],[["cancel","run"],"呼びかけ 取りやめた"],[["open","call","run"],"呼びかけ 港の受付を呼んだ"],[["letter","run"],"書状の控え 宛先と文を確認した、まだ送っていない"]],[[["queue","run"],"書状の状態 手元で待っている"],[["accept","run"],"書状の状態 港で受け付けた"],[["retry","run"],"受付の記録 同じ書状が1通"],[["deliver","run"],"書状の状態 相手に届いた、読んだか未確認"],[["read","run"],"書状の状態 相手が読んだと確認した"]]];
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
